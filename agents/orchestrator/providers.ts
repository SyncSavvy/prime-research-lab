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
  /** Conservative pre-call USD estimate per task for budget enforcement. */
  estimatedCostPerTaskUsd?: number;
  /** Optional custom fetch implementation for deterministic unit tests without network access. */
  fetchImpl?: typeof fetch;
}

/**
 * Production-ready OpenAI-compatible AI provider adapter with strict dual-lock safety gate:
 *  - Paid/external execution stays DISABLED by default.
 *  - Requires BOTH env `AGENT_ALLOW_PAID_RUN=true` AND constructor `explicitPaidAuthorization: true`
 *    AND a non-empty API key (never hardcoded in source).
 */
export class OpenAICompatibleProvider implements AgentProviderAdapter {
  public readonly name: string;
  public readonly mode = 'external' as const;
  private readonly baseUrl: string;
  private readonly apiKey: string;
  private readonly model: string;
  private readonly explicitPaidAuthorization: boolean;
  private readonly estimatedCostPerTaskUsd: number;
  private readonly fetchImpl: typeof fetch;

  constructor(options: OpenAICompatibleOptions = {}) {
    this.baseUrl = (options.baseUrl ?? process.env.AGENT_API_BASE_URL ?? 'https://api.openai.com/v1').replace(/\/+$/, '');
    this.apiKey = options.apiKey ?? process.env.AGENT_API_KEY ?? '';
    this.model = options.model ?? process.env.AGENT_MODEL ?? 'gpt-4o-mini';
    this.explicitPaidAuthorization = options.explicitPaidAuthorization === true;
    this.estimatedCostPerTaskUsd = Math.max(0.001, options.estimatedCostPerTaskUsd ?? 0.02);
    this.fetchImpl = options.fetchImpl ?? fetch;
    this.name = `openai-compatible:${this.model}`;
  }

  public estimateTaskCostUsd(_task: AgentTask): number {
    return this.estimatedCostPerTaskUsd;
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

    const systemPrompt = [
      `Você atua exclusivamente no papel '${task.role}' do Prime Research Lab.`,
      'Declare domínio, quantificadores, hipóteses e casos de fronteira.',
      'Você NUNCA pode aprovar suas próprias provas nem promover itens a FORMALLY_VERIFIED.',
      'Responda de forma concisa em português técnico.',
    ].join(' ');

    const userPrompt = `Tarefa ${task.taskId} | Item ${task.itemId} | Objetivo: ${task.reason} | Dependências: ${task.dependencyNote}`;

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
        max_tokens: 600,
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

    const promptTokens = payload.usage?.prompt_tokens ?? 300;
    const completionTokens = payload.usage?.completion_tokens ?? 250;
    // Conservative cost accounting (USD)
    const actualCostUsd = Number(((promptTokens * 0.000001 + completionTokens * 0.000003)).toFixed(6));

    return {
      summary: content,
      estimatedCostUsd: this.estimatedCostPerTaskUsd,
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
