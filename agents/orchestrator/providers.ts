import type { AgentProviderAdapter, AgentTask, OrchestratorLimits } from './types';

export const DEFAULT_ORCHESTRATOR_LIMITS: OrchestratorLimits = {
  maxTasks: 5,
  maxRetries: 2,
  timeoutMs: 30_000,
  maxConcurrency: 1,
  maxBudgetUsd: 0.0,
};

export class BudgetTracker {
  private spentUsd = 0;
  private tasksRun = 0;

  constructor(private readonly limits: OrchestratorLimits) {}

  public canSpend(estimatedUsd: number): boolean {
    return this.tasksRun < this.limits.maxTasks && this.spentUsd + estimatedUsd <= this.limits.maxBudgetUsd + 1e-9;
  }

  public record(costUsd: number): void {
    this.spentUsd += Math.max(0, costUsd);
    this.tasksRun += 1;
  }

  public snapshot() {
    return {
      spentUsd: Number(this.spentUsd.toFixed(6)),
      remainingUsd: Number(Math.max(0, this.limits.maxBudgetUsd - this.spentUsd).toFixed(6)),
      tasksRun: this.tasksRun,
      maxTasks: this.limits.maxTasks,
    };
  }
}

/** Dry-run adapter: generates deterministic execution plan without external API calls or cost. */
export class DryRunProvider implements AgentProviderAdapter {
  public readonly name = 'dry-run-planner';
  public readonly mode = 'dry-run' as const;

  public async executeTask(task: AgentTask, signal: AbortSignal) {
    if (signal.aborted) throw new Error('Cancelado por AbortSignal.');
    return {
      summary: `[DRY-RUN] Papel '${task.role}' planejado para ${task.itemId}: ${task.reason} (nenhuma chamada externa executada).`,
      estimatedCostUsd: 0,
    };
  }
}

/** Deterministic mock adapter for automated tests (clearly flagged as simulated: true). */
export class MockProvider implements AgentProviderAdapter {
  public readonly name = 'mock-test-provider';
  public readonly mode = 'mock' as const;

  public async executeTask(task: AgentTask, signal: AbortSignal) {
    if (signal.aborted) throw new Error('Cancelado por AbortSignal.');
    return {
      summary: `[MOCK SIMULADO] Papel '${task.role}' analisou ${task.itemId} (${task.reason}). Resultado simulado — não constitui aprovação nem prova formal.`,
      estimatedCostUsd: 0,
    };
  }
}

/**
 * External provider placeholder: explicitly refuses to run unless credentials AND
 * explicit human authorization flag are provided via environment variables.
 */
export class ExternalProviderGuard implements AgentProviderAdapter {
  public readonly name = 'external-provider-guard';
  public readonly mode = 'external' as const;

  public async executeTask(
    task: AgentTask,
    _signal: AbortSignal
  ): Promise<{ summary: string; estimatedCostUsd: number }> {
    const apiKey = process.env.AGENT_API_KEY;
    const authorized = process.env.AGENT_ALLOW_PAID_RUN === 'true';
    if (!apiKey || !authorized) {
      throw new Error(
        `Execução externa bloqueada para ${task.itemId}: requer AGENT_API_KEY e autorização explícita AGENT_ALLOW_PAID_RUN=true.`
      );
    }
    throw new Error(
      'Adaptador HTTP externo ainda não ativado: configure o endpoint específico após revisão humana.'
    );
  }
}
