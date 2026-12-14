/**
 * Prime Research Lab — Antigravity Task Dispatcher Types (Issue #21 / DEC-0020)
 *
 * Separates operational work queues (GitHub Issues: SCI, ENG, PUB, OPS) from
 * canonical scientific truth (research/registry.json & STATE.json).
 */

export type TaskTrack = 'SCI' | 'ENG' | 'PUB' | 'OPS';
export type DispatchMode = 'SCI' | 'ENG' | 'PUB' | 'ENG_PUB' | 'AUTO';
export type TaskPriority = 'P0' | 'P1' | 'P2' | 'P3';
export type OperationalState = 'ready' | 'in-progress' | 'blocked' | 'review' | 'done';

export interface RawGitHubIssue {
  number: number;
  title: string;
  body?: string | null;
  state: 'open' | 'closed';
  labels?: Array<string | { name: string }>;
  html_url?: string;
  pull_request?: unknown;
  created_at?: string;
  updated_at?: string;
}

export interface OpenPrSummary {
  number: number;
  title: string;
  headRef: string;
  state: 'open' | 'closed';
  linkedIssues?: number[];
  touchedFiles?: string[];
}

export interface OperationalTask {
  id: string;
  issueNumber?: number;
  title: string;
  track: TaskTrack;
  priority: TaskPriority;
  state: OperationalState;
  url?: string;
  labels: string[];
  dependsOnIssues: number[];
  dependsOnRegistryIds: string[];
  affectedPaths: string[];
  linkedPrNumbers: number[];
  blockedReason?: string;
  source: 'github-issue' | 'local-queue';
}

export interface DispatchBudget {
  maxTasksPerCycle: 1;
  maxSteps: number;
  maxMinutes: number;
}

export interface ActiveCheckpoint {
  runId: string;
  taskId: string;
  issueNumber?: number;
  track: TaskTrack;
  branchName: string;
  startedAt: string;
  stepsUsed: number;
  maxSteps: number;
  status: 'in-progress' | 'checkpoint-reached' | 'blocked' | 'completed';
  note?: string;
}

export interface CycleHistoryEntry {
  runId: string;
  timestamp: string;
  mode: DispatchMode;
  selectedTaskId: string | null;
  selectedTrack: TaskTrack | null;
  outcome: 'DRY_RUN_PLANNED' | 'EXECUTED_LOCAL' | 'BLOCKED' | 'NO_ELIGIBLE_TASK' | 'CHECKPOINT_REACHED';
  branchName?: string;
  prUrl?: string;
  reason?: string;
}

export interface DispatcherState {
  schemaVersion: string;
  repository: string;
  updatedAt: string;
  lastExecutedTrack: TaskTrack | null;
  completedIssueNumbers: number[];
  blockedReasons: Record<string, string>;
  activeCheckpoint: ActiveCheckpoint | null;
  history: CycleHistoryEntry[];
}

export interface SkippedTaskDiagnostic {
  taskId: string;
  title: string;
  track: TaskTrack;
  priority: TaskPriority;
  reason: string;
}

export interface DispatchPlan {
  runId: string;
  timestamp: string;
  mode: DispatchMode;
  dryRun: boolean;
  budget: DispatchBudget;
  selected: OperationalTask | null;
  suggestedBranch: string | null;
  alternationApplied: boolean;
  lastExecutedTrackBefore: TaskTrack | null;
  nextLastExecutedTrack: TaskTrack | null;
  skipped: SkippedTaskDiagnostic[];
  stepsChecklist: string[];
  acceptanceCriteria: string[];
  governanceGuarantees: string[];
}
