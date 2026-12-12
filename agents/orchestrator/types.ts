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

export interface DependencyContextSummary {
  id: string;
  type: string;
  title: string;
  status: string;
  formalizationStatus: string;
  statement: string;
  formalDeclaration: string | null;
}

export interface ThematicLinkSummary {
  id: string;
  title: string;
  status: string;
}

export interface MathematicalTaskContext {
  itemId: string;
  type: string;
  title: string;
  domain: string;
  status: string;
  formalizationStatus: string;
  reviewStatus: string;
  originalityAssessment: string;
  statement: string;
  assumptions: string[];
  sourceRefs: string[];
  nextSteps: string[];
  counterexamples: Array<{
    summary: string;
    witness: string;
    recordPath: string | null;
  }>;
  dependencies: DependencyContextSummary[];
  thematicLinks: ThematicLinkSummary[];
  proofPath: string | null;
  priorProofExcerpt: string | null;
  formalization: {
    file: string;
    declaration: string;
    state: string;
    axioms: string[];
    notes: string | null;
  } | null;
  formalCodeExcerpt: string | null;
  reviewExcerpt: string | null;
}

export interface AgentTask {
  taskId: string;
  itemId: string;
  role: Exclude<AgentRole, 'orchestrator'>;
  priority: number;
  reason: string;
  dependenciesSatisfied: boolean;
  verifiedDeps: number;
  formallyVerifiedDeps: number;
  totalDeps: number;
  unverifiedDepIds: string[];
  dependencyNote: string;
  mathContext?: MathematicalTaskContext;
}

export interface AgentExecutionResult {
  taskId: string;
  itemId: string;
  role: Exclude<AgentRole, 'orchestrator'>;
  providerMode: ProviderMode;
  simulated: boolean;
  status:
    | 'PLANNED_DRY_RUN'
    | 'COMPLETED_MOCK'
    | 'COMPLETED_REAL'
    | 'BLOCKED_UNVERIFIED_DEPS'
    | 'BLOCKED_BUDGET'
    | 'BLOCKED'
    | 'FAILED'
    | 'CANCELLED';
  summary: string;
  estimatedCostUsd: number;
  actualCostUsd: number;
  durationMs: number;
  selfApprovalBlocked: true;
  humanMergeRequired: true;
}

export interface AgentProviderAdapter {
  readonly name: string;
  readonly mode: ProviderMode;
  /** Upfront cost forecast checked BEFORE executing the task against remaining budget. */
  estimateTaskCostUsd(task: AgentTask): number;
  executeTask(
    task: AgentTask,
    signal: AbortSignal
  ): Promise<{ summary: string; estimatedCostUsd: number; actualCostUsd?: number }>;
}

export interface OrchestratorRunReport {
  runId: string;
  startedAt: string;
  finishedAt: string;
  provider: string;
  mode: ProviderMode;
  simulated: boolean;
  totalQueued: number;
  executedCount: number;
  blockedByDepsCount: number;
  blockedByBudgetCount: number;
  persistedTo: string | null;
  budget: {
    estimatedSpentUsd: number;
    spentUsd: number;
    remainingUsd: number;
    tasksRun: number;
    maxTasks: number;
    maxBudgetUsd: number;
  };
  results: AgentExecutionResult[];
}
