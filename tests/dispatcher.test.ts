import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  assertDispatcherGovernance,
  classifyGitHubIssue,
  createInitialDispatcherState,
  createStepBudgetGuard,
  deduplicateTasks,
  markTaskBlocked,
  markTaskCompleted,
  recordCycleCheckpoint,
  recoverInterruptedCycle,
  runDispatcher,
  selectNextTask,
  type OpenPrSummary,
  type RawGitHubIssue,
} from '../agents/dispatcher/index';
import { getAllItems } from '../src/lib/registry';

const SAMPLE_ISSUES: RawGitHubIssue[] = [
  {
    number: 21,
    title: '[OPS][P0] Dispatcher de tarefas Antigravity: ciência, engenharia e publicação',
    body: 'Implementar entrada única de despacho nos modos SCI, ENG, PUB e AUTO.',
    state: 'open',
    labels: ['documentation', 'enhancement'],
  },
  {
    number: 15,
    title: '[ChatGPT] QST-0004 → INV-0005 — variância hiperbólica e espectro normalizado dos divisores',
    body: 'Nova frente científica de investigação sobre divisores.',
    state: 'open',
    labels: ['P1'],
  },
  {
    number: 16,
    title: 'feat(publisher): catálogo vivo de resultados científicos para leitores humanos',
    body: 'Criar catálogo amigável de resultados revisados.',
    state: 'open',
    labels: ['P1'],
  },
  {
    number: 18,
    title: '[ENG][P1] Corrigir overflow dos cards de investigação',
    body: 'Etiqueta amarela Lean ultrapassa o card INV-0003 e invade INV-0004.',
    state: 'open',
    labels: ['bug'],
  },
  {
    number: 19,
    title: '[ENG][P1] Grafo de dependências navegável em tamanho ampliado',
    body: 'Aumentar viewport, zoom, pan e enquadrar todos.',
    state: 'open',
    labels: ['enhancement'],
  },
  {
    number: 20,
    title: '[ENG][P1] Expandir exploração interativa A/B dos eixos primos',
    body: 'Priorizar viewport amplo, rotação livre e tabela responsiva.',
    state: 'open',
    labels: ['enhancement'],
  },
];

const SAMPLE_OPEN_PRS: OpenPrSummary[] = [
  {
    number: 17,
    title: 'feat(publisher): catálogo de resultados científicos revisados (#16)',
    headRef: 'feat/scientific-results-catalog',
    state: 'open',
    linkedIssues: [16],
    touchedFiles: ['src/content/docs/results/index.mdx'],
  },
];

describe('Antigravity Task Dispatcher (Issue #21)', () => {
  it('classifies canonical issues accurately: #15 -> SCI, #16 -> PUB, #18-#20 -> ENG, #21 -> OPS', () => {
    const classified = SAMPLE_ISSUES.map((iss) => classifyGitHubIssue(iss, SAMPLE_OPEN_PRS));
    const byNum = new Map(classified.map((t) => [t.issueNumber, t]));

    expect(byNum.get(15)?.track).toBe('SCI');
    expect(byNum.get(16)?.track).toBe('PUB');
    expect(byNum.get(16)?.state).toBe('review'); // linked to open PR #17
    expect(byNum.get(18)?.track).toBe('ENG');
    expect(byNum.get(18)?.priority).toBe('P1');
    expect(byNum.get(19)?.track).toBe('ENG');
    expect(byNum.get(20)?.track).toBe('ENG');
    expect(byNum.get(21)?.track).toBe('OPS');
    expect(byNum.get(21)?.priority).toBe('P0');
  });

  it('selects deterministically by priority P0 > P1 and alternates SCI <-> ENG on AUTO tie', () => {
    const noOps = SAMPLE_ISSUES.filter((i) => i.number !== 21);
    const tasks = noOps.map((iss) => classifyGitHubIssue(iss, SAMPLE_OPEN_PRS));

    // When lastExecutedTrack was SCI, tie at P1 between #15 (SCI) and #18 (ENG) picks ENG (#18)
    const stateAfterSci = { ...createInitialDispatcherState(), lastExecutedTrack: 'SCI' as const };
    const plan1 = selectNextTask({ mode: 'AUTO', tasks, state: stateAfterSci, openPrs: SAMPLE_OPEN_PRS });
    expect(plan1.selected?.issueNumber).toBe(18);
    expect(plan1.selected?.track).toBe('ENG');
    expect(plan1.alternationApplied).toBe(true);
    expect(plan1.budget.maxTasksPerCycle).toBe(1);

    // Next cycle (after ENG executed), tie at P1 between #15 (SCI) and #19 (ENG) alternates to SCI (#15)
    const stateAfterEng = markTaskCompleted(stateAfterSci, {
      runId: plan1.runId,
      mode: 'AUTO',
      taskId: 'ISSUE-18',
      issueNumber: 18,
      track: 'ENG',
      branchName: 'fix/issue-18',
    });
    const remaining = tasks.filter((t) => t.issueNumber !== 18);
    const plan2 = selectNextTask({ mode: 'AUTO', tasks: remaining, state: stateAfterEng, openPrs: SAMPLE_OPEN_PRS });
    expect(plan2.selected?.issueNumber).toBe(15);
    expect(plan2.selected?.track).toBe('SCI');
    expect(plan2.alternationApplied).toBe(true);
  });

  it('respects strict mode filters SCI, ENG, PUB and skips tasks already in review', () => {
    const tasks = SAMPLE_ISSUES.map((iss) => classifyGitHubIssue(iss, SAMPLE_OPEN_PRS));
    const state = createInitialDispatcherState();

    expect(selectNextTask({ mode: 'SCI', tasks, state }).selected?.issueNumber).toBe(15);
    expect(selectNextTask({ mode: 'ENG', tasks, state }).selected?.issueNumber).toBe(18);
    // Issue #16 is in 'review' (PR #17), so PUB has no ready task
    expect(selectNextTask({ mode: 'PUB', tasks, state }).selected).toBeNull();
  });

  it('enforces issue dependencies and canonical registry dependencies before selecting a task', () => {
    const depIssues: RawGitHubIssue[] = [
      {
        number: 30,
        title: '[ENG][P0] Tarefa dependente de #18',
        body: 'Depende de #18 para começar.',
        state: 'open',
      },
      {
        number: 31,
        title: '[SCI][P0] Tarefa dependente de THM-0010 (ainda PROOF_PROPOSED)',
        body: 'Depende de THM-0010 verificada.',
        state: 'open',
      },
      {
        number: 18,
        title: '[ENG][P1] Corrigir overflow dos cards de investigação',
        body: 'Escopo UI.',
        state: 'open',
        labels: ['bug'],
      },
    ];
    const tasks = depIssues.map((i) => classifyGitHubIssue(i));
    const plan = selectNextTask({
      mode: 'AUTO',
      tasks,
      state: createInitialDispatcherState(),
      registryItems: getAllItems(),
    });
    expect(plan.selected?.issueNumber).toBe(18);
    expect(plan.skipped.some((s) => s.taskId === 'ISSUE-30' && s.reason.includes('#18'))).toBe(true);
    expect(plan.skipped.some((s) => s.taskId === 'ISSUE-31' && s.reason.includes('THM-0010'))).toBe(true);
  });

  it('records blocked tasks and selects the next eligible task on the following cycle', () => {
    const tasks0 = SAMPLE_ISSUES.filter((i) => [18, 19, 20].includes(i.number)).map((i) =>
      classifyGitHubIssue(i)
    );
    const state0 = createInitialDispatcherState();
    const stateBlocked = markTaskBlocked(
      state0,
      'ISSUE-18',
      'Aguardando aprovação de design pelo mantenedor',
      'ENG',
      'DSP-TEST-1'
    );
    const tasksAfterBlock = SAMPLE_ISSUES.filter((i) => [18, 19, 20].includes(i.number)).map((i) =>
      classifyGitHubIssue(i, [], stateBlocked.blockedReasons)
    );
    const plan = selectNextTask({ mode: 'ENG', tasks: tasksAfterBlock, state: stateBlocked });
    expect(tasks0[0].issueNumber).toBe(18);
    expect(plan.selected?.issueNumber).toBe(19);
    expect(plan.skipped.some((s) => s.taskId === 'ISSUE-18' && s.reason.includes('Bloqueada'))).toBe(true);
  });

  it('deduplicates duplicate issues/titles and blocks concurrent PR file conflicts', () => {
    const dupIssues: RawGitHubIssue[] = [
      {
        number: 18,
        title: '[ENG][P1] Corrigir overflow dos cards de investigação',
        body: 'Ajustar `src/styles/custom.css`.',
        state: 'open',
      },
      {
        number: 99,
        title: '[ENG][P1] Corrigir overflow dos cards de investigação',
        body: 'Cópia duplicada.',
        state: 'open',
      },
      {
        number: 19,
        title: '[ENG][P1] Grafo de dependências navegável em tamanho ampliado',
        body: 'Ajustar `src/components/research/DependencyGraph.tsx`.',
        state: 'open',
      },
    ];
    const classified = dupIssues.map((i) => classifyGitHubIssue(i));
    const dedup = deduplicateTasks(classified);
    expect(dedup.unique.map((t) => t.issueNumber)).toEqual([18, 19]);
    expect(dedup.duplicatesRemoved).toHaveLength(1);

    // Concurrent open PR already editing src/styles/custom.css -> blocks #18, falls back to #19
    const conflictingPrs: OpenPrSummary[] = [
      {
        number: 42,
        title: 'feat(ui): redesign paralelo',
        headRef: 'feat/redesign',
        state: 'open',
        linkedIssues: [],
        touchedFiles: ['src/styles/custom.css'],
      },
    ];
    const plan = selectNextTask({
      mode: 'ENG',
      tasks: classified,
      state: createInitialDispatcherState(),
      openPrs: conflictingPrs,
    });
    expect(plan.selected?.issueNumber).toBe(19);
    expect(
      plan.skipped.some(
        (s) => s.taskId === 'ISSUE-18' && s.reason.includes('CONCURRENT_PR_FILE_CONFLICT')
      )
    ).toBe(true);
  });

  it('enforces step and time budget limits and recovers cleanly after interruption', () => {
    const t0 = 1_700_000_000_000;
    const guard = createStepBudgetGuard(2, 10, t0);
    expect(guard.consumeStep('step-1', t0 + 1000).allowed).toBe(true);
    expect(guard.consumeStep('step-2', t0 + 2000).allowed).toBe(true);
    const overSteps = guard.consumeStep('step-3', t0 + 3000);
    expect(overSteps.allowed).toBe(false);
    expect(overSteps.reason).toContain('CHECKPOINT_REACHED');

    const timeGuard = createStepBudgetGuard(10, 5, t0);
    const overTime = timeGuard.consumeStep('late-step', t0 + 6 * 60_000);
    expect(overTime.allowed).toBe(false);
    expect(overTime.reason).toContain('limite de tempo');

    // Checkpoint recovery after interruption
    const state = recordCycleCheckpoint(createInitialDispatcherState(), {
      runId: 'DSP-INT-1',
      taskId: 'ISSUE-18',
      issueNumber: 18,
      track: 'ENG',
      branchName: 'fix/issue-18-overflow',
      startedAt: new Date(t0).toISOString(),
      stepsUsed: 2,
      maxSteps: 12,
      status: 'in-progress',
    });
    const resumed = recoverInterruptedCycle(state, 'resume');
    expect(resumed.recovered).toBe(true);
    expect(resumed.checkpoint?.taskId).toBe('ISSUE-18');

    const requeued = recoverInterruptedCycle(state, 'requeue');
    expect(requeued.recovered).toBe(true);
    expect(requeued.nextState.activeCheckpoint).toBeNull();
    expect(requeued.nextState.history[0]?.outcome).toBe('CHECKPOINT_REACHED');
  });

  it('runs in dry-run mode by default, blocks governance violations, and supports explicit local execution', async () => {
    expect(() => assertDispatcherGovernance({ allowPaidApi: true })).toThrow(/GOVERNANÇA BLOQUEADA/);
    expect(() => assertDispatcherGovernance({ bypassHumanReview: true })).toThrow(/GOVERNANÇA BLOQUEADA/);
    expect(() => assertDispatcherGovernance({ autoApproveProof: true })).toThrow(/GOVERNANÇA BLOQUEADA/);
    expect(() => assertDispatcherGovernance({ enableScheduler: true })).toThrow(/GOVERNANÇA BLOQUEADA/);

    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'prl-dispatcher-'));
    const statePath = path.join(tmpDir, 'dispatcher-state.json');
    try {
      const dryRes = await runDispatcher({
        mode: 'AUTO',
        statePath,
        prioritizeIssues: [18, 19, 20],
        injectedIssues: SAMPLE_ISSUES,
        injectedOpenPrs: SAMPLE_OPEN_PRS,
      });
      expect(dryRes.plan.dryRun).toBe(true);
      expect(dryRes.plan.selected?.issueNumber).toBe(18);
      expect(fs.existsSync(statePath)).toBe(false);

      const execRes = await runDispatcher({
        mode: 'AUTO',
        dryRun: false,
        statePath,
        prioritizeIssues: [18, 19, 20],
        injectedIssues: SAMPLE_ISSUES,
        injectedOpenPrs: SAMPLE_OPEN_PRS,
      });
      expect(execRes.plan.dryRun).toBe(false);
      expect(execRes.plan.selected?.issueNumber).toBe(18);
      expect(fs.existsSync(statePath)).toBe(true);
      const saved = JSON.parse(fs.readFileSync(statePath, 'utf8'));
      expect(saved.activeCheckpoint.taskId).toBe('ISSUE-18');
      const beforeResume = fs.readFileSync(statePath, 'utf8');
      const resumed = await runDispatcher({
        mode: 'ENG', dryRun: false, statePath, prioritizeIssues: [20],
        injectedIssues: SAMPLE_ISSUES, injectedOpenPrs: SAMPLE_OPEN_PRS,
      });
      expect(resumed.plan.selected?.issueNumber).toBe(18);
      expect(resumed.plan.runId).toBe(saved.activeCheckpoint.runId);
      expect(fs.readFileSync(statePath, 'utf8')).toBe(beforeResume);
      await expect(runDispatcher({
        mode: 'SCI', dryRun: false, statePath,
        injectedIssues: SAMPLE_ISSUES, injectedOpenPrs: SAMPLE_OPEN_PRS,
      })).rejects.toThrow('Checkpoint ativo');
      expect(fs.readFileSync(statePath, 'utf8')).toBe(beforeResume);
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it('supports exclusive ENG_PUB stabilization mode without selecting SCI or OPS tasks', () => {
    const tasks = SAMPLE_ISSUES.map((i) => classifyGitHubIssue(i, SAMPLE_OPEN_PRS));
    // Even though ISSUE-21 is OPS/P0 and ISSUE-15 is SCI/P1, ENG_PUB must select ONLY ENG or PUB
    const planEng = selectNextTask({
      mode: 'ENG_PUB',
      tasks,
      state: createInitialDispatcherState(),
      openPrs: SAMPLE_OPEN_PRS,
    });
    expect(planEng.selected?.issueNumber).toBe(18);
    expect(['ENG', 'PUB']).toContain(planEng.selected?.track);
    expect(planEng.skipped.some((s) => s.taskId === 'ISSUE-21' && s.reason.includes('ENG_PUB'))).toBe(true);
    expect(planEng.skipped.some((s) => s.taskId === 'ISSUE-15' && s.reason.includes('ENG_PUB'))).toBe(true);

    // When all ENG tasks are completed and a PUB issue is ready (no open PR), ENG_PUB selects PUB
    const stateEngDone = {
      ...createInitialDispatcherState(),
      completedIssueNumbers: [18, 19, 20],
    };
    const tasksNoPr = SAMPLE_ISSUES.map((i) => classifyGitHubIssue(i, []));
    const planPub = selectNextTask({
      mode: 'ENG_PUB',
      tasks: tasksNoPr,
      state: stateEngDone,
      openPrs: [],
    });
    expect(planPub.selected?.issueNumber).toBe(16);
    expect(planPub.selected?.track).toBe('PUB');
  });
});
