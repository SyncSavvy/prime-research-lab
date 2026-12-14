/**
 * Prime Research Lab — Antigravity Task Dispatcher Entry Point (Issue #21 / DEC-0020)
 *
 * Orchestrates single-task operational dispatch across modes SCI, ENG, PUB, and AUTO,
 * reading GitHub Issues as operational queue and research/registry.json + STATE.json
 * as canonical scientific truth. Operates in dry-run mode by default.
 */

import fs from 'node:fs';
import { getAllItems, getLabState } from '../../src/lib/registry';
import { classifyGitHubIssue } from './classifier';
import { fetchGitHubOperationalQueue } from './github';
import { assertDispatcherGovernance, selectNextTask } from './selector';
import {
  DEFAULT_DISPATCHER_STATE_PATH,
  loadDispatcherState,
  recoverInterruptedCycle,
  saveDispatcherState,
} from './state';
import type {
  DispatchMode,
  DispatchPlan,
  OpenPrSummary,
  OperationalTask,
  RawGitHubIssue,
  TaskPriority,
  TaskTrack,
} from './types';

export interface RunDispatcherOptions {
  mode: DispatchMode;
  /** Default true: never mutates persisted state unless explicitly requested. */
  dryRun?: boolean;
  source?: 'github' | 'local' | 'file';
  inputFilePath?: string;
  statePath?: string;
  prioritizeIssues?: number[];
  preferTrack?: TaskTrack;
  maxSteps?: number;
  maxMinutes?: number;
  recoverAction?: 'resume' | 'requeue';
  allowPaidApi?: boolean;
  bypassHumanReview?: boolean;
  autoApproveProof?: boolean;
  enableScheduler?: boolean;
  /** Optional injected issues/PRs for deterministic testing */
  injectedIssues?: RawGitHubIssue[];
  injectedOpenPrs?: OpenPrSummary[];
}

export interface RunDispatcherResult {
  plan: DispatchPlan;
  queueSource: string;
  warning?: string;
  recoveredCheckpoint: boolean;
}

function buildLocalFallbackTasks(blockedReasons: Record<string, string>): OperationalTask[] {
  const labState = getLabState();
  return labState.queue
    .filter((q) => q.status === 'READY' || q.status === 'PENDING')
    .map((q) => {
      const priority = (['P0', 'P1', 'P2', 'P3'].includes(q.priority)
        ? q.priority
        : 'P2') as TaskPriority;
      const track: TaskTrack =
        q.role === 'publisher' ? 'PUB' : q.id.startsWith('MAIN-') || q.id.startsWith('PROTOCOL-') ? 'OPS' : 'SCI';
      const id = `LOCAL-${q.id}`;
      const blockedReason = blockedReasons[id];
      return {
        id,
        title: `[${track}][${priority}] ${q.id}: ${q.task}`,
        track,
        priority,
        state: blockedReason ? 'blocked' : q.status === 'READY' ? 'ready' : 'blocked',
        labels: [q.role],
        dependsOnIssues: [],
        dependsOnRegistryIds: [],
        affectedPaths: [],
        linkedPrNumbers: [],
        blockedReason,
        source: 'local-queue',
      };
    });
}

export async function runDispatcher(options: RunDispatcherOptions): Promise<RunDispatcherResult> {
  assertDispatcherGovernance({
    allowPaidApi: options.allowPaidApi,
    bypassHumanReview: options.bypassHumanReview,
    autoApproveProof: options.autoApproveProof,
    enableScheduler: options.enableScheduler,
  });

  const dryRun = options.dryRun ?? true;
  const statePath = options.statePath ?? DEFAULT_DISPATCHER_STATE_PATH;
  let state = loadDispatcherState(statePath);

  const recovery = recoverInterruptedCycle(state, options.recoverAction ?? 'resume');
  if (recovery.recovered && options.recoverAction === 'requeue') {
    state = recovery.nextState;
    if (!dryRun) saveDispatcherState(state, statePath);
  }

  let rawIssues: RawGitHubIssue[] = [];
  let openPrs: OpenPrSummary[] = [];
  let queueSource: string = options.source ?? 'github';
  let warning: string | undefined;

  if (options.injectedIssues) {
    rawIssues = options.injectedIssues;
    openPrs = options.injectedOpenPrs ?? [];
    queueSource = 'injected';
  } else if (options.source === 'file' && options.inputFilePath) {
    const parsed = JSON.parse(fs.readFileSync(options.inputFilePath, 'utf8')) as {
      issues?: RawGitHubIssue[];
      openPrs?: OpenPrSummary[];
    };
    rawIssues = parsed.issues ?? [];
    openPrs = parsed.openPrs ?? [];
    queueSource = `file:${options.inputFilePath}`;
  } else if (options.source === 'local') {
    queueSource = 'local-state';
  } else {
    const snapshot = await fetchGitHubOperationalQueue();
    rawIssues = snapshot.issues;
    openPrs = snapshot.openPrs;
    queueSource = snapshot.source;
    warning = snapshot.warning;
    if (!dryRun && snapshot.source !== 'github-live') {
      throw new Error(`Execução bloqueada: fila GitHub incompleta. ${warning ?? ''}`);
    }
  }

  const tasks: OperationalTask[] =
    rawIssues.length > 0
      ? rawIssues.map((iss) => classifyGitHubIssue(iss, openPrs, state.blockedReasons))
      : buildLocalFallbackTasks(state.blockedReasons);

  const registryItems = getAllItems();
  const resumedCheckpoint = recovery.recovered && options.recoverAction !== 'requeue'
    ? recovery.checkpoint : null;
  let plan = selectNextTask({
    mode: options.mode,
    tasks: resumedCheckpoint ? tasks.filter((task) => task.id === resumedCheckpoint.taskId) : tasks,
    state,
    registryItems,
    openPrs,
    prioritizeIssues: options.prioritizeIssues,
    preferTrack: options.preferTrack,
    dryRun,
    maxSteps: options.maxSteps ?? 12,
    maxMinutes: options.maxMinutes ?? 30,
  });

  if (resumedCheckpoint) {
    if (!plan.selected || plan.selected.track !== resumedCheckpoint.track) {
      throw new Error(`Checkpoint ativo ${resumedCheckpoint.taskId} não elegível; use --recover=requeue explicitamente.`);
    }
    plan = { ...plan, runId: resumedCheckpoint.runId, suggestedBranch: resumedCheckpoint.branchName };
  }

  // Retomada preserva o checkpoint e o histórico anteriores, sem iniciar outro ciclo.
  if (!dryRun && plan.selected && !resumedCheckpoint) {
    const updatedState = {
      ...state,
      updatedAt: plan.timestamp,
      activeCheckpoint: {
        runId: plan.runId,
        taskId: plan.selected.id,
        issueNumber: plan.selected.issueNumber,
        track: plan.selected.track,
        branchName: plan.suggestedBranch ?? `feat/${plan.selected.id.toLowerCase()}`,
        startedAt: plan.timestamp,
        stepsUsed: 1,
        maxSteps: plan.budget.maxSteps,
        status: 'in-progress' as const,
        note: `Ciclo local iniciado no modo ${plan.mode}.`,
      },
      history: [
        {
          runId: plan.runId,
          timestamp: plan.timestamp,
          mode: plan.mode,
          selectedTaskId: plan.selected.id,
          selectedTrack: plan.selected.track,
          outcome: 'EXECUTED_LOCAL' as const,
          branchName: plan.suggestedBranch ?? undefined,
          reason: `Despachada localmente (1 tarefa/ciclo) a partir de ${queueSource}.`,
        },
        ...state.history,
      ].slice(0, 50),
    };
    saveDispatcherState(updatedState, statePath);
  }

  return {
    plan,
    queueSource,
    warning,
    recoveredCheckpoint: recovery.recovered,
  };
}

export * from './types';
export * from './classifier';
export * from './selector';
export * from './state';
export * from './github';
