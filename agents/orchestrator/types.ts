export type AgentRole =
  | 'orchestrator'
  | 'researcher'
  | 'experimentalist'
  | 'formalizer'
  | 'reviewer'
  | 'publisher';

export type ProviderMode = 'dry-run' | 'mock' | 'external';

export interface OrchestratorLimits {
  maxTasks: number;
  maxRetries: number;
  timeoutMs: number;
  maxConcurrency: number;
  maxBudgetUsd: number;
}

export interface AgentTask {
  taskId: string;
  itemId: string;
  role: Exclude<AgentRole, 'orchestrator'>;
  priority: number;
  reason: string;
  dependenciesSatisfied: boolean;
}

export interface AgentExecutionResult {
  taskId: string;
  itemId: string;
  role: Exclude<AgentRole, 'orchestrator'>;
  providerMode: ProviderMode;
  simulated: boolean;
  status: 'PLANNED_DRY_RUN' | 'COMPLETED_MOCK' | 'COMPLETED_REAL' | 'BLOCKED' | 'FAILED' | 'CANCELLED';
  summary: string;
  estimatedCostUsd: number;
  durationMs: number;
  selfApprovalBlocked: true;
}

export interface AgentProviderAdapter {
  readonly name: string;
  readonly mode: ProviderMode;
  executeTask(
    task: AgentTask,
    signal: AbortSignal
  ): Promise<{ summary: string; estimatedCostUsd: number }>;
}
