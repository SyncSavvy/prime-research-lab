/**
 * Prime Research Lab — Deterministic Task Selector, Alternation & Budget Guard (Issue #21)
 *
 * Enforces:
 *  - Modes: SCI, ENG, PUB, AUTO (plus OPS eligibility under AUTO when P0 governance ready)
 *  - Deterministic priority ordering: P0 > P1 > P2 > P3
 *  - Tie alternation in AUTO mode: alternates SCI <-> ENG when both are tied at top priority
 *  - Explicit human priority override via `preferTrack` or `prioritizeIssues`
 *  - Strict single-task-per-cycle limit (maxTasksPerCycle = 1)
 *  - Dependency verification against completed issues and canonical research/registry.json
 *  - File-overlap blocking against concurrent open PRs
 *  - Step & time budget guard producing clean checkpoints without infinite loops
 */

import type { RegistryItem } from '../../src/lib/registry';
import { deduplicateTasks, detectConcurrentFileConflicts } from './classifier';
import type {
  DispatchBudget,
  DispatchMode,
  DispatchPlan,
  DispatcherState,
  OpenPrSummary,
  OperationalTask,
  SkippedTaskDiagnostic,
  TaskPriority,
  TaskTrack,
} from './types';

export const PRIORITY_RANK: Record<TaskPriority, number> = {
  P0: 0,
  P1: 1,
  P2: 2,
  P3: 3,
};

export interface SelectTaskOptions {
  mode: DispatchMode;
  tasks: OperationalTask[];
  state: DispatcherState;
  registryItems?: RegistryItem[];
  openPrs?: OpenPrSummary[];
  /** Explicit human prioritization (e.g. prioritize ENG issues #18, #19, #20 in an AUTO cycle). */
  prioritizeIssues?: number[];
  /** Optional tie-break track preference when explicitly requested by Mateus. */
  preferTrack?: TaskTrack;
  /** Dry-run by default for safety. */
  dryRun?: boolean;
  /** Configurable step/time budget (always maxTasksPerCycle = 1). */
  maxSteps?: number;
  maxMinutes?: number;
  /** Current timestamp override for deterministic tests. */
  now?: Date;
}

export interface StepBudgetGuard {
  maxSteps: number;
  maxMinutes: number;
  stepsUsed: number;
  startedAtMs: number;
  consumeStep: (label: string, nowMs?: number) => {
    allowed: boolean;
    reason?: string;
    stepsUsed: number;
    elapsedMinutes: number;
  };
}

export function createStepBudgetGuard(
  maxSteps = 12,
  maxMinutes = 30,
  startedAtMs = Date.now()
): StepBudgetGuard {
  if (!Number.isInteger(maxSteps) || maxSteps < 1) {
    throw new RangeError(`maxSteps deve ser inteiro >= 1 (recebido: ${maxSteps})`);
  }
  if (!Number.isFinite(maxMinutes) || maxMinutes <= 0) {
    throw new RangeError(`maxMinutes deve ser positivo (recebido: ${maxMinutes})`);
  }
  const guard: StepBudgetGuard = {
    maxSteps,
    maxMinutes,
    stepsUsed: 0,
    startedAtMs,
    consumeStep(_label: string, nowMs = Date.now()) {
      const elapsedMinutes = Math.max(0, (nowMs - guard.startedAtMs) / 60000);
      if (elapsedMinutes >= guard.maxMinutes) {
        return {
          allowed: false,
          reason: `CHECKPOINT_REACHED: limite de tempo atingido (${elapsedMinutes.toFixed(1)}/${guard.maxMinutes} min).`,
          stepsUsed: guard.stepsUsed,
          elapsedMinutes,
        };
      }
      if (guard.stepsUsed >= guard.maxSteps) {
        return {
          allowed: false,
          reason: `CHECKPOINT_REACHED: limite de passos atingido (${guard.stepsUsed}/${guard.maxSteps}).`,
          stepsUsed: guard.stepsUsed,
          elapsedMinutes,
        };
      }
      guard.stepsUsed += 1;
      return {
        allowed: true,
        stepsUsed: guard.stepsUsed,
        elapsedMinutes,
      };
    },
  };
  return guard;
}

function matchesMode(task: OperationalTask, mode: DispatchMode): boolean {
  if (mode === 'AUTO') return true;
  if (mode === 'ENG_PUB') return task.track === 'ENG' || task.track === 'PUB';
  return task.track === mode;
}

function slugifyTitle(title: string): string {
  return title
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\[[^\]]+\]/g, ' ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40);
}

export function suggestBranchName(task: OperationalTask): string {
  const slug = slugifyTitle(task.title) || task.id.toLowerCase();
  const suffix = task.issueNumber ? `issue-${task.issueNumber}-${slug}` : slug;
  switch (task.track) {
    case 'SCI':
      return `research/${suffix}`;
    case 'ENG':
      return task.labels.includes('bug') ? `fix/${suffix}` : `feat/${suffix}`;
    case 'PUB':
      return `feat/pub-${suffix}`;
    case 'OPS':
      return `feat/ops-${suffix}`;
  }
}

export function assertDispatcherGovernance(opts: {
  allowPaidApi?: boolean;
  bypassHumanReview?: boolean;
  autoApproveProof?: boolean;
  enableScheduler?: boolean;
}): void {
  if (opts.allowPaidApi) {
    throw new Error('GOVERNANÇA BLOQUEADA: API paga não pode ser habilitada pelo dispatcher sem autorização dedicada.');
  }
  if (opts.bypassHumanReview) {
    throw new Error('GOVERNANÇA BLOQUEADA: Revisão humana obrigatória de Mateus Nunes não pode ser contornada.');
  }
  if (opts.autoApproveProof) {
    throw new Error('GOVERNANÇA BLOQUEADA: Autoaprovação de demonstrações matemáticas é estritamente proibida.');
  }
  if (opts.enableScheduler) {
    throw new Error('GOVERNANÇA BLOQUEADA: Agendamento autônomo contínuo exige autorização explícita separada.');
  }
}

/**
 * Deterministically selects AT MOST ONE ready task according to Issue #21 rules.
 */
export function selectNextTask(options: SelectTaskOptions): DispatchPlan {
  const {
    mode,
    tasks,
    state,
    registryItems = [],
    openPrs = [],
    prioritizeIssues = [],
    preferTrack,
    dryRun = true,
    maxSteps = 12,
    maxMinutes = 30,
    now = new Date(),
  } = options;

  const { unique, duplicatesRemoved } = deduplicateTasks(tasks);
  const skipped: SkippedTaskDiagnostic[] = [];

  for (const dup of duplicatesRemoved) {
    skipped.push({
      taskId: dup.droppedId,
      title: dup.droppedId,
      track: 'OPS',
      priority: 'P3',
      reason: `Deduplicada: ${dup.reason}`,
    });
  }

  const completedIssues = new Set<number>(state.completedIssueNumbers);
  for (const t of unique) {
    if (t.state === 'done' && t.issueNumber !== undefined) {
      completedIssues.add(t.issueNumber);
    }
  }

  const registryById = new Map(registryItems.map((it) => [it.id, it]));
  const eligible: OperationalTask[] = [];

  for (const task of unique) {
    if (!matchesMode(task, mode)) {
      skipped.push({
        taskId: task.id,
        title: task.title,
        track: task.track,
        priority: task.priority,
        reason: `Fora do modo selecionado (${mode}); faixa da tarefa é ${task.track}.`,
      });
      continue;
    }

    if (task.issueNumber !== undefined && completedIssues.has(task.issueNumber)) {
      skipped.push({
        taskId: task.id,
        title: task.title,
        track: task.track,
        priority: task.priority,
        reason: `Já concluída/integrada (issue #${task.issueNumber} registrada em completedIssueNumbers).`,
      });
      continue;
    }

    if (task.state !== 'ready') {
      skipped.push({
        taskId: task.id,
        title: task.title,
        track: task.track,
        priority: task.priority,
        reason:
          task.state === 'blocked' && task.blockedReason
            ? `Bloqueada: ${task.blockedReason}`
            : task.state === 'review' && task.linkedPrNumbers.length > 0
              ? `Em revisão no(s) PR(s): ${task.linkedPrNumbers.map((n) => `#${n}`).join(', ')}`
              : `Estado operacional '${task.state}' não elegível (requer 'ready').`,
      });
      continue;
    }

    // Check issue dependencies
    const missingIssueDeps = task.dependsOnIssues.filter((dep) => !completedIssues.has(dep));
    if (missingIssueDeps.length > 0) {
      skipped.push({
        taskId: task.id,
        title: task.title,
        track: task.track,
        priority: task.priority,
        reason: `Dependências de issue pendentes: ${missingIssueDeps.map((d) => `#${d}`).join(', ')}.`,
      });
      continue;
    }

    // Check canonical scientific registry dependencies
    const unverifiedRegDeps = task.dependsOnRegistryIds.filter((depId) => {
      const rec = registryById.get(depId);
      if (!rec) return true;
      return rec.status !== 'VERIFIED_INFORMALLY' && rec.status !== 'FORMALLY_VERIFIED';
    });
    if (unverifiedRegDeps.length > 0) {
      skipped.push({
        taskId: task.id,
        title: task.title,
        track: task.track,
        priority: task.priority,
        reason: `Dependências científicas não verificadas no registro: ${unverifiedRegDeps.join(', ')}.`,
      });
      continue;
    }

    // Check concurrent PR file-overlap guard
    const conflict = detectConcurrentFileConflicts(task, openPrs);
    if (conflict.conflict) {
      skipped.push({
        taskId: task.id,
        title: task.title,
        track: task.track,
        priority: task.priority,
        reason: `CONCURRENT_PR_FILE_CONFLICT: conflito de arquivo (${conflict.conflictingFiles.join(', ')}) com PR(s) aberto(s) ${conflict.conflictingPrs.map((n) => `#${n}`).join(', ')}.`,
      });
      continue;
    }

    eligible.push(task);
  }

  // Deterministic ranking:
  // 1. Explicit human prioritizeIssues list (if any eligible task is in it, prioritize it first)
  // 2. Priority P0 < P1 < P2 < P3
  // 3. In AUTO mode on priority tie: alternate SCI <-> ENG based on state.lastExecutedTrack
  // 4. Optional preferTrack if explicitly passed
  // 5. Lowest issueNumber (or lexicographical task.id) for total determinism
  const prioritySet = new Set(prioritizeIssues);
  let alternationApplied = false;

  const desiredAltTrack: TaskTrack | null =
    mode === 'AUTO'
      ? state.lastExecutedTrack === 'SCI'
        ? 'ENG'
        : state.lastExecutedTrack === 'ENG'
          ? 'SCI'
          : null
      : null;

  eligible.sort((a, b) => {
    const aHumanPrio = a.issueNumber !== undefined && prioritySet.has(a.issueNumber) ? 0 : 1;
    const bHumanPrio = b.issueNumber !== undefined && prioritySet.has(b.issueNumber) ? 0 : 1;
    if (aHumanPrio !== bHumanPrio) return aHumanPrio - bHumanPrio;

    const pDiff = PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority];
    if (pDiff !== 0) return pDiff;

    // On tie at same priority in AUTO mode, alternate SCI/ENG when both tracks are tied
    if (mode === 'AUTO' && desiredAltTrack && a.track !== b.track) {
      const isSciEngPair =
        (a.track === 'SCI' || a.track === 'ENG') && (b.track === 'SCI' || b.track === 'ENG');
      if (isSciEngPair) {
        if (a.track === desiredAltTrack) return -1;
        if (b.track === desiredAltTrack) return 1;
      }
    }

    if (preferTrack && a.track !== b.track) {
      if (a.track === preferTrack) return -1;
      if (b.track === preferTrack) return 1;
    }

    // Deterministic tie-breaker: track order OPS < SCI < ENG < PUB, then lowest issue number
    const trackOrder: Record<TaskTrack, number> = { OPS: 0, SCI: 1, ENG: 2, PUB: 3 };
    if (a.track !== b.track) return trackOrder[a.track] - trackOrder[b.track];

    const aNum = a.issueNumber ?? Number.MAX_SAFE_INTEGER;
    const bNum = b.issueNumber ?? Number.MAX_SAFE_INTEGER;
    if (aNum !== bNum) return aNum - bNum;
    return a.id.localeCompare(b.id);
  });

  const selected = eligible.length > 0 ? eligible[0] : null;
  if (selected && mode === 'AUTO' && desiredAltTrack && selected.track === desiredAltTrack) {
    const selHumanPrio =
      selected.issueNumber !== undefined && prioritySet.has(selected.issueNumber) ? 0 : 1;
    const otherTrack: TaskTrack = desiredAltTrack === 'SCI' ? 'ENG' : 'SCI';
    const hasTiedOpposite = eligible.some(
      (t) =>
        t.track === otherTrack &&
        t.priority === selected.priority &&
        (t.issueNumber !== undefined && prioritySet.has(t.issueNumber) ? 0 : 1) === selHumanPrio
    );
    alternationApplied = hasTiedOpposite;
  }
  const runId = `DSP-${now.toISOString().replace(/[-:TZ.]/g, '').slice(0, 14)}`;
  const budget: DispatchBudget = {
    maxTasksPerCycle: 1,
    maxSteps,
    maxMinutes,
  };

  return {
    runId,
    timestamp: now.toISOString(),
    mode,
    dryRun,
    budget,
    selected,
    suggestedBranch: selected ? suggestBranchName(selected) : null,
    alternationApplied,
    lastExecutedTrackBefore: state.lastExecutedTrack,
    nextLastExecutedTrack: selected ? selected.track : state.lastExecutedTrack,
    skipped,
    stepsChecklist: selected
      ? [
          '1. Sincronizar origin/main e ler prompt.txt, AGENTS.md, CONTEXT.md, STATE.json e registry.json.',
          `2. Criar branch/worktree dedicada: ${suggestBranchName(selected)}.`,
          `3. Executar exclusivamente 1 unidade de trabalho: ${selected.id} (${selected.track}/${selected.priority}) — ${selected.title}.`,
          '4. Rodar gates obrigatórios (validate:registry, check:lean-policy, npm test, npm run check, npm run build).',
          '5. Registrar resultado/bloqueios reais, abrir PR independente (sem merge na main) e encerrar o ciclo.',
        ]
      : ['Nenhuma tarefa elegível no estado ready para o modo selecionado; encerrar ciclo sem iniciar investigação extra.'],
    acceptanceCriteria: [
      'Apenas 1 tarefa executada neste ciclo (sem loop ilimitado e sem investigação adicional não solicitada).',
      'Integridade científica preservada: nenhuma autoaprovação de prova, nenhuma alteração indevida no registro canônico.',
      'Zero API paga, zero scheduler externo ativado, revisão humana obrigatória antes de merge na main.',
    ],
    governanceGuarantees: [
      'dryRun padrão para orquestração autônoma',
      '1 tarefa por ciclo (maxTasksPerCycle = 1)',
      'Proibida autoaprovação de demonstrações e bypass de revisão humana',
      'Orçamento de passos/tempo com checkpoint determinístico',
    ],
  };
}
