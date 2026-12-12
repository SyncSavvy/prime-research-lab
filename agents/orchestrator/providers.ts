import { formatMathematicalPrompt, loadRolePrompt } from './context';
import {
  calculateTokenCostUsd,
  estimateTaskCostFromPricing,
  resolveModelPricing,
  type ModelPricing,
  type ResolvedModelPricing,
} from './pricing';
import type { AgentProviderAdapter, AgentTask, OrchestratorLimits } from './types';

export const DEFAULT_ORCHESTRATOR_LIMITS: OrchestratorLimits = {
  maxTasks: 5,
  maxRetries: 2,
  timeoutMs: 30_000,
  maxConcurrency: 1,
  maxBudgetUsd: 0.0,
};

/**
 * Tracks both pre-execution reserved budget and settled actual spend so no task
 * can ever be dispatched when its forecasted cost exceeds `limits.maxBudgetUsd`.
 */
export class BudgetTracker {
  private reservedUsd = 0;
  private actualSpentUsd = 0;
  private tasksRun = 0;

  constructor(private readonly limits: OrchestratorLimits) {}

  public canAfford(estimatedUsd: number): boolean {
    const projected = this.actualSpentUsd + this.reservedUsd + Math.max(0, estimatedUsd);
    return this.tasksRun < this.limits.maxTasks && projected <= this.limits.maxBudgetUsd + 1e-9;
  }

  public reserve(estimatedUsd: number): boolean {
    if (!this.canAfford(estimatedUsd)) return false;
    this.reservedUsd += Math.max(0, estimatedUsd);
    return true;
  }

  public settle(reservedUsd: number, actualUsd: number, countTask = true): void {
    this.reservedUsd = Math.max(0, this.reservedUsd - Math.max(0, reservedUsd));
    this.actualSpentUsd += Math.max(0, actualUsd);
    if (countTask) this.tasksRun += 1;
  }

  public release(reservedUsd: number): void {
    this.reservedUsd = Math.max(0, this.reservedUsd - Math.max(0, reservedUsd));
  }

  public snapshot() {
    const totalCommitted = this.actualSpentUsd + this.reservedUsd;
    return {
      estimatedSpentUsd: Number(totalCommitted.toFixed(6)),
      spentUsd: Number(this.actualSpentUsd.toFixed(6)),
      remainingUsd: Number(Math.max(0, this.limits.maxBudgetUsd - totalCommitted).toFixed(6)),
      tasksRun: this.tasksRun,
      maxTasks: this.limits.maxTasks,
      maxBudgetUsd: this.limits.maxBudgetUsd,
    };
  }
}

/** Dry-run adapter: generates deterministic execution plan without external API calls or cost. */
export class DryRunProvider implements AgentProviderAdapter {
  public readonly name = 'dry-run-planner';
  public readonly mode = 'dry-run' as const;

  public estimateTaskCostUsd(_task: AgentTask): number {
    return 0;
  }

  public async executeTask(
    task: AgentTask,
    signal: AbortSignal
  ): Promise<{ summary: string; estimatedCostUsd: number; actualCostUsd: number }> {
    if (signal.aborted) throw new Error('Cancelado por AbortSignal.');
    return {
      summary: `[DRY-RUN] Papel '${task.role}' planejado para ${task.itemId}: ${task.reason} (${task.dependencyNote}; nenhuma chamada externa executada).`,
      estimatedCostUsd: 0,
      actualCostUsd: 0,
    };
  }
}

/** Deterministic mock adapter for automated tests (clearly flagged as simulated: true). */
export class MockProvider implements AgentProviderAdapter {
  public readonly name = 'mock-test-provider';
  public readonly mode = 'mock' as const;
  private readonly simulatedCostPerTaskUsd: number;

  constructor(options?: { simulatedCostPerTaskUsd?: number }) {
    this.simulatedCostPerTaskUsd = Math.max(0, options?.simulatedCostPerTaskUsd ?? 0);
  }

  public estimateTaskCostUsd(_task: AgentTask): number {
    return this.simulatedCostPerTaskUsd;
  }

  public async executeTask(
    task: AgentTask,
    signal: AbortSignal
  ): Promise<{ summary: string; estimatedCostUsd: number; actualCostUsd: number }> {
    if (signal.aborted) throw new Error('Cancelado por AbortSignal.');
    return {
      summary: `[MOCK SIMULADO] Papel '${task.role}' analisou ${task.itemId} (${task.reason}). Resultado simulado — não constitui aprovação nem prova formal.`,
      estimatedCostUsd: this.simulatedCostPerTaskUsd,
      actualCostUsd: this.simulatedCostPerTaskUsd,
    };
  }
}

export interface OpenAICompatibleOptions {
  baseUrl?: string;
  apiKey?: string;
  model?: string;
  /** Must be explicitly set to true alongside AGENT_ALLOW_PAID_RUN=true to permit real calls. */
  explicitPaidAuthorization?: boolean;
  /** Optional explicit upfront USD estimate override per task (otherwise computed per model). */
  estimatedCostPerTaskUsd?: number;
  /** Optional per-model token pricing map overriding DEFAULT_MODEL_PRICING / AGENT_MODEL_PRICING_JSON. */
  modelPricing?: Record<string, ModelPricing>;
  /** Optional workspace root directory for loading role prompt contracts. */
  rootDir?: string;
  /** Optional custom fetch implementation for deterministic unit tests without network access. */
  fetchImpl?: typeof fetch;
}

/**
 * Production-ready OpenAI-compatible AI provider adapter with strict dual-lock safety gate:
 *  - Paid/external execution stays DISABLED by default.
 *  - Requires BOTH env `AGENT_ALLOW_PAID_RUN=true` AND constructor `explicitPaidAuthorization: true`
 *    AND a non-empty API key (never hardcoded in source).
 *  - Uses explicit per-model token pricing (input/output USD per 1M tokens) and rich
 *    mathematical task context (statement, prior proofs, dependencies, Lean code, references).
 */
export class OpenAICompatibleProvider implements AgentProviderAdapter {
  public readonly name: string;
  public readonly mode = 'external' as const;
  private readonly baseUrl: string;
  private readonly apiKey: string;
  private readonly model: string;
  private readonly explicitPaidAuthorization: boolean;
  private readonly explicitEstimatedCostOverride?: number;
  private readonly resolvedPricing: ResolvedModelPricing;
  private readonly rootDir: string;
  private readonly fetchImpl: typeof fetch;

  constructor(options: OpenAICompatibleOptions = {}) {
    this.baseUrl = (options.baseUrl ?? process.env.AGENT_API_BASE_URL ?? 'https://api.openai.com/v1').replace(/\/+$/, '');
    this.apiKey = options.apiKey ?? process.env.AGENT_API_KEY ?? '';
    this.model = options.model ?? process.env.AGENT_MODEL ?? 'gpt-4o-mini';
    this.explicitPaidAuthorization = options.explicitPaidAuthorization === true;
    this.explicitEstimatedCostOverride =
      options.estimatedCostPerTaskUsd !== undefined
        ? Math.max(0, options.estimatedCostPerTaskUsd)
        : undefined;
    this.resolvedPricing = resolveModelPricing(this.model, options.modelPricing);
    this.rootDir = options.rootDir ?? process.cwd();
    this.fetchImpl = options.fetchImpl ?? fetch;
    this.name = `openai-compatible:${this.model}`;
  }

  public getModelPricingInfo(): ResolvedModelPricing {
    return this.resolvedPricing;
  }

  public buildPrompts(task: AgentTask): { systemPrompt: string; userPrompt: string } {
    const roleContract = loadRolePrompt(task.role, this.rootDir);
    const systemPrompt = [
      roleContract,
      '',
      'Regras inegociáveis do protocolo:',
      '- Declare domínio, quantificadores, hipóteses, casos de fronteira e limitações.',
      '- Nunca aprove suas próprias provas nem promova itens a FORMALLY_VERIFIED sem lake build + revisão independente.',
      '- Distinga fatos conhecidos, reformulações, evidências finitas e provas formais.',
      '- Responda em português técnico preciso.',
    ].join('\n');

    const userPrompt = formatMathematicalPrompt(
      task.taskId,
      task.role,
      task.reason,
      task.dependencyNote,
      task.mathContext
    );

    return { systemPrompt, userPrompt };
  }

  public estimateTaskCostUsd(task: AgentTask): number {
    if (this.explicitEstimatedCostOverride !== undefined) {
      return this.explicitEstimatedCostOverride;
    }
    const { systemPrompt, userPrompt } = this.buildPrompts(task);
    return estimateTaskCostFromPricing(
      this.resolvedPricing.pricing,
      systemPrompt.length + userPrompt.length
    );
  }

  public async executeTask(
    task: AgentTask,
    signal: AbortSignal
  ): Promise<{ summary: string; estimatedCostUsd: number; actualCostUsd: number }> {
    const envAuthorized = process.env.AGENT_ALLOW_PAID_RUN === 'true';
    if (!this.explicitPaidAuthorization || !envAuthorized || !this.apiKey) {
      throw new Error(
        `Execução externa bloqueada para ${task.itemId}: requer AGENT_API_KEY, AGENT_ALLOW_PAID_RUN=true e explicitPaidAuthorization=true.`
      );
    }
    if (signal.aborted) {
      throw new Error('Cancelado por AbortSignal antes da chamada externa.');
    }

    const { systemPrompt, userPrompt } = this.buildPrompts(task);
    const estimatedCostUsd = this.estimateTaskCostUsd(task);

    const resp = await this.fetchImpl(`${this.baseUrl}/chat/completions`, {
      method: 'POST',
      signal,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${this.apiKey}`,
      },
      body: JSON.stringify({
        model: this.model,
        temperature: 0.1,
        max_tokens: 900,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt },
        ],
      }),
    });

    if (!resp.ok) {
      throw new Error(`Erro HTTP ${resp.status} do provedor externo (${this.name}).`);
    }

    const payload = (await resp.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
      usage?: { prompt_tokens?: number; completion_tokens?: number };
    };
    const content = payload.choices?.[0]?.message?.content?.trim();
    if (!content) {
      throw new Error('Resposta vazia recebida do provedor externo.');
    }

    const fallbackPromptTokens = Math.ceil((systemPrompt.length + userPrompt.length) / 4);
    const fallbackCompletionTokens = Math.ceil(content.length / 4);
    const promptTokens = payload.usage?.prompt_tokens ?? fallbackPromptTokens;
    const completionTokens = payload.usage?.completion_tokens ?? fallbackCompletionTokens;
    const actualCostUsd = calculateTokenCostUsd(
      promptTokens,
      completionTokens,
      this.resolvedPricing.pricing
    );

    return {
      summary: content,
      estimatedCostUsd,
      actualCostUsd,
    };
  }
}

/** Backward-compatible guard with paid execution strictly disabled. */
export class ExternalProviderGuard extends OpenAICompatibleProvider {
  constructor() {
    super({ explicitPaidAuthorization: false });
  }
}
