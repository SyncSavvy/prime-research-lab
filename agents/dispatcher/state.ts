/**
 * Prime Research Lab — Persistent Dispatcher State & Interruption Recovery (Issue #21)
 */

import fs from 'node:fs';
import path from 'node:path';
import type {
  ActiveCheckpoint,
  CycleHistoryEntry,
  DispatcherState,
  TaskTrack,
} from './types';

export const DEFAULT_DISPATCHER_STATE_PATH = path.resolve(
  process.cwd(),
  'research',
  'pending',
  'dispatcher-state.json'
);

export function createInitialDispatcherState(now = new Date()): DispatcherState {
  return {
    schemaVersion: '1.0.0',
    repository: 'SyncSavvy/prime-research-lab',
    updatedAt: now.toISOString(),
    lastExecutedTrack: null,
    completedIssueNumbers: [],
    blockedReasons: {},
    activeCheckpoint: null,
    history: [],
  };
}

export function loadDispatcherState(statePath = DEFAULT_DISPATCHER_STATE_PATH): DispatcherState {
  if (!fs.existsSync(statePath)) {
    return createInitialDispatcherState();
  }
  const raw = fs.readFileSync(statePath, 'utf8');
  return JSON.parse(raw) as DispatcherState;
}

export function saveDispatcherState(
  state: DispatcherState,
  statePath = DEFAULT_DISPATCHER_STATE_PATH
): void {
  fs.mkdirSync(path.dirname(statePath), { recursive: true });
  fs.writeFileSync(statePath, `${JSON.stringify(state, null, 2)}\n`, 'utf8');
}

export function recordCycleCheckpoint(
  state: DispatcherState,
  checkpoint: ActiveCheckpoint,
  now = new Date()
): DispatcherState {
  return {
    ...state,
    updatedAt: now.toISOString(),
    activeCheckpoint: checkpoint,
  };
}

/**
 * Recovers cleanly after an interrupted session:
 * - If activeCheckpoint is `in-progress` or `checkpoint-reached`, returns it for explicit resumption
 *   or resets it safely into history without losing audit trail.
 */
export function recoverInterruptedCycle(
  state: DispatcherState,
  action: 'resume' | 'requeue' = 'resume',
  now = new Date()
): {
  recovered: boolean;
  checkpoint: ActiveCheckpoint | null;
  nextState: DispatcherState;
} {
  const cp = state.activeCheckpoint;
  if (!cp || (cp.status !== 'in-progress' && cp.status !== 'checkpoint-reached')) {
    return { recovered: false, checkpoint: null, nextState: state };
  }

  if (action === 'resume') {
    return { recovered: true, checkpoint: cp, nextState: state };
  }

  const entry: CycleHistoryEntry = {
    runId: cp.runId,
    timestamp: now.toISOString(),
    mode: 'AUTO',
    selectedTaskId: cp.taskId,
    selectedTrack: cp.track,
    outcome: 'CHECKPOINT_REACHED',
    branchName: cp.branchName,
    reason: `Recuperação após interrupção (${cp.stepsUsed}/${cp.maxSteps} passos); tarefa recolocada na fila.`,
  };

  return {
    recovered: true,
    checkpoint: cp,
    nextState: {
      ...state,
      updatedAt: now.toISOString(),
      activeCheckpoint: null,
      history: [entry, ...state.history].slice(0, 50),
    },
  };
}

export function markTaskBlocked(
  state: DispatcherState,
  taskId: string,
  reason: string,
  track: TaskTrack,
  runId: string,
  now = new Date()
): DispatcherState {
  const entry: CycleHistoryEntry = {
    runId,
    timestamp: now.toISOString(),
    mode: 'AUTO',
    selectedTaskId: taskId,
    selectedTrack: track,
    outcome: 'BLOCKED',
    reason,
  };
  return {
    ...state,
    updatedAt: now.toISOString(),
    blockedReasons: { ...state.blockedReasons, [taskId]: reason },
    activeCheckpoint:
      state.activeCheckpoint?.taskId === taskId ? null : state.activeCheckpoint,
    history: [entry, ...state.history].slice(0, 50),
  };
}

export function markTaskCompleted(
  state: DispatcherState,
  params: {
    runId: string;
    mode: CycleHistoryEntry['mode'];
    taskId: string;
    issueNumber?: number;
    track: TaskTrack;
    branchName: string;
    prUrl?: string;
    reason?: string;
  },
  now = new Date()
): DispatcherState {
  const completedSet = new Set(state.completedIssueNumbers);
  if (params.issueNumber !== undefined) {
    completedSet.add(params.issueNumber);
  }
  const nextBlocked = { ...state.blockedReasons };
  delete nextBlocked[params.taskId];

  const entry: CycleHistoryEntry = {
    runId: params.runId,
    timestamp: now.toISOString(),
    mode: params.mode,
    selectedTaskId: params.taskId,
    selectedTrack: params.track,
    outcome: 'EXECUTED_LOCAL',
    branchName: params.branchName,
    prUrl: params.prUrl,
    reason: params.reason,
  };

  return {
    ...state,
    updatedAt: now.toISOString(),
    lastExecutedTrack: params.track,
    completedIssueNumbers: [...completedSet].sort((a, b) => a - b),
    blockedReasons: nextBlocked,
    activeCheckpoint:
      state.activeCheckpoint?.taskId === params.taskId ? null : state.activeCheckpoint,
    history: [entry, ...state.history].slice(0, 50),
  };
}
