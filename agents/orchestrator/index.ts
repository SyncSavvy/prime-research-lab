import fs from 'node:fs';
import path from 'node:path';
import { computeTopologicalDepths, getAllItems, type RegistryItem } from '../../src/lib/registry';
import { buildMathematicalContext } from './context';
import { evaluateDependencyReadiness } from './governance';
import { BudgetTracker, DEFAULT_ORCHESTRATOR_LIMITS, DryRunProvider } from './providers';
import type {
  AgentExecutionResult,
  AgentProviderAdapter,
  AgentTask,
  OrchestratorLimits,
  OrchestratorRunReport,
} from './types';

/**
 * Builds a dependency-aware scientific task queue directly from the canonical registry.
 * Enforces:
 *  - Verified dependency checks (formalizer/reviewer blocked when logical prerequisites are unverified)
 *  - Separation of duties (producers never self-approve; PROOF_PROPOSED/PENDING routed to Reviewer)
 *  - Skips SUPERSEDED items automatically while preserving history
 */
export function buildScientificQueue(items: RegistryItem[] = getAllItems()): AgentTask[] {
  const depths = computeTopologicalDepths(items);
  const byId = new Map(items.map((it) => [it.id, it]));
  const tasks: AgentTask[] = [];
  let seq = 1;

  for (const item of items) {
    if (item.status === 'SUPERSEDED' || item.status === 'REFUTED') continue;
    const depth = depths.get(item.id) ?? 0;

    let chosenRole: Exclude<AgentTask['role'], never> | null = null;
    let priority = 0;
    let reason = '';

    if (item.formalizationStatus === 'IN_PROGRESS') {
      chosenRole = 'formalizer';
      priority = 100 - depth * 5;
      reason = `Executar lake build e audit-lean-axioms para ${item.formalization?.file ?? item.id}`;
    } else if (item.status === 'PROOF_PROPOSED' || item.reviewStatus === 'PENDING') {
      if (item.type === 'lemma' || item.type === 'theorem') {
        chosenRole = 'reviewer';
        priority = 90 - depth * 5;
        reason = `Revisão independente de hipóteses, prova e casos de fronteira de ${item.id}`;
      } else if (item.type === 'conjecture' || item.type === 'research_question') {
        chosenRole = 'experimentalist';
        priority = 80 - depth * 5;
        reason = `Executar experimentos exatos e buscar contraexemplos para ${item.id}`;
      }
    } else if (item.type === 'research_question' && item.status === 'OPEN') {
      chosenRole = 'experimentalist';
      priority = 78 - depth * 5;
      reason = `Explorar evidências exatas para formular hipótese falsificável em ${item.id}`;
    } else if (item.type === 'investigation' && item.status === 'INVESTIGATING') {
      chosenRole = 'researcher';
      priority = 70 - depth * 5;
      reason = `Aprofundar próximos passos registrados de ${item.id}`;
    }

    if (!chosenRole) continue;

    const depCheck = evaluateDependencyReadiness(item, byId, chosenRole);
    const mathContext = buildMathematicalContext(item, byId);
    tasks.push({
      taskId: `TASK-${String(seq++).padStart(3, '0')}`,
      itemId: item.id,
      role: chosenRole,
      priority,
      reason,
      dependenciesSatisfied: depCheck.ready,
      verifiedDeps: depCheck.verifiedDeps,
      formallyVerifiedDeps: depCheck.formallyVerifiedDeps,
      totalDeps: depCheck.totalDeps,
      unverifiedDepIds: depCheck.unverifiedDepIds,
      dependencyNote: depCheck.reason,
      mathContext,
    });
  }

  return tasks.sort((a, b) => b.priority - a.priority || a.itemId.localeCompare(b.itemId));
}

export async function runOrchestrator(options?: {
  provider?: AgentProviderAdapter;
  limits?: Partial<OrchestratorLimits>;
  items?: RegistryItem[];
  signal?: AbortSignal;
  /** Optional file path to persist the structured JSON run report. */
  persistPath?: string | null;
}): Promise<OrchestratorRunReport> {
  const startedAt = new Date().toISOString();
  const runId = `RUN-${startedAt.replace(/[-:TZ.]/g, '').slice(0, 14)}`;
  const provider = options?.provider ?? new DryRunProvider();
  const limits: OrchestratorLimits = { ...DEFAULT_ORCHESTRATOR_LIMITS, ...(options?.limits ?? {}) };
  const budget = new BudgetTracker(limits);
  const queue = buildScientificQueue(options?.items);

  const results: AgentExecutionResult[] = [];
  let blockedByDepsCount = 0;
  let blockedByBudgetCount = 0;

  const readyTasks: AgentTask[] = [];
  for (const task of queue) {
    if (!task.dependenciesSatisfied) {
      blockedByDepsCount++;
      results.push({
        taskId: task.taskId,
        itemId: task.itemId,
        role: task.role,
        providerMode: provider.mode,
        simulated: provider.mode !== 'external',
        status: 'BLOCKED_UNVERIFIED_DEPS',
        summary: `Bloqueada: ${task.dependencyNote}`,
        estimatedCostUsd: 0,
        actualCostUsd: 0,
        durationMs: 0,
        selfApprovalBlocked: true,
        humanMergeRequired: true,
      });
    } else {
      readyTasks.push(task);
    }
  }

  const candidateTasks = readyTasks.slice(0, limits.maxTasks);
  const maxConcurrency = Math.max(1, Math.min(limits.maxConcurrency, candidateTasks.length || 1));

  let cursor = 0;
  const worker = async () => {
    while (true) {
      const idx = cursor++;
      if (idx >= candidateTasks.length) return;
      const task = candidateTasks[idx];

      if (options?.signal?.aborted) {
        results.push({
          taskId: task.taskId,
          itemId: task.itemId,
          role: task.role,
          providerMode: provider.mode,
          simulated: provider.mode !== 'external',
          status: 'CANCELLED',
          summary: 'Tarefa cancelada por AbortSignal.',
          estimatedCostUsd: 0,
          actualCostUsd: 0,
          durationMs: 0,
          selfApprovalBlocked: true,
          humanMergeRequired: true,
        });
        continue;
      }

      // Check & reserve forecasted cost BEFORE dispatching task
      const forecastUsd = provider.estimateTaskCostUsd(task);
      if (!budget.reserve(forecastUsd)) {
        blockedByBudgetCount++;
        results.push({
          taskId: task.taskId,
          itemId: task.itemId,
          role: task.role,
          providerMode: provider.mode,
          simulated: provider.mode !== 'external',
          status: 'BLOCKED_BUDGET',
          summary: `Bloqueada antes da execução: custo previsto ($${forecastUsd.toFixed(4)}) excede orçamento restante ($${budget.snapshot().remainingUsd.toFixed(4)}).`,
          estimatedCostUsd: forecastUsd,
          actualCostUsd: 0,
          durationMs: 0,
          selfApprovalBlocked: true,
          humanMergeRequired: true,
        });
        continue;
      }

      const t0 = Date.now();
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), limits.timeoutMs);
      const onParentAbort = () => controller.abort();
      options?.signal?.addEventListener('abort', onParentAbort, { once: true });

      let attempt = 0;
      let done = false;
      let lastErr = '';

      while (attempt <= limits.maxRetries && !done) {
        if (controller.signal.aborted) {
          lastErr = 'Cancelado por timeout ou AbortSignal.';
          break;
        }
        attempt++;
        try {
          const res = await provider.executeTask(task, controller.signal);
          const actualUsd = res.actualCostUsd ?? res.estimatedCostUsd;
          budget.settle(forecastUsd, actualUsd, true);
          results.push({
            taskId: task.taskId,
            itemId: task.itemId,
            role: task.role,
            providerMode: provider.mode,
            simulated: provider.mode !== 'external',
            status:
              provider.mode === 'dry-run'
                ? 'PLANNED_DRY_RUN'
                : provider.mode === 'mock'
                  ? 'COMPLETED_MOCK'
                  : 'COMPLETED_REAL',
            summary: res.summary,
            estimatedCostUsd: forecastUsd,
            actualCostUsd: actualUsd,
            durationMs: Date.now() - t0,
            selfApprovalBlocked: true,
            humanMergeRequired: true,
          });
          done = true;
        } catch (err) {
          lastErr = err instanceof Error ? err.message : String(err);
        }
      }

      clearTimeout(timer);
      options?.signal?.removeEventListener('abort', onParentAbort);

      if (!done) {
        budget.release(forecastUsd);
        results.push({
          taskId: task.taskId,
          itemId: task.itemId,
          role: task.role,
          providerMode: provider.mode,
          simulated: provider.mode !== 'external',
          status: controller.signal.aborted ? 'CANCELLED' : 'FAILED',
          summary: `Falhou após ${attempt} tentativa(s): ${lastErr}`,
          estimatedCostUsd: forecastUsd,
          actualCostUsd: 0,
          durationMs: Date.now() - t0,
          selfApprovalBlocked: true,
          humanMergeRequired: true,
        });
      }
    }
  };

  await Promise.all(Array.from({ length: maxConcurrency }, () => worker()));

  const finishedAt = new Date().toISOString();
  let persistedTo: string | null = null;

  const report: OrchestratorRunReport = {
    runId,
    startedAt,
    finishedAt,
    provider: provider.name,
    mode: provider.mode,
    simulated: provider.mode !== 'external',
    totalQueued: queue.length,
    executedCount: results.filter((r) =>
      ['PLANNED_DRY_RUN', 'COMPLETED_MOCK', 'COMPLETED_REAL'].includes(r.status)
    ).length,
    blockedByDepsCount,
    blockedByBudgetCount,
    persistedTo,
    budget: budget.snapshot(),
    results,
  };

  if (options?.persistPath) {
    const absPath = path.resolve(options.persistPath);
    fs.mkdirSync(path.dirname(absPath), { recursive: true });
    report.persistedTo = path.relative(process.cwd(), absPath).replace(/\\/g, '/');
    fs.writeFileSync(absPath, JSON.stringify(report, null, 2) + '\n', 'utf8');
  }

  return report;
}
