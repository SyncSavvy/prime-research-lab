import { computeTopologicalDepths, getAllItems, type RegistryItem } from '../../src/lib/registry';
import { BudgetTracker, DEFAULT_ORCHESTRATOR_LIMITS, DryRunProvider } from './providers';
import type {
  AgentExecutionResult,
  AgentProviderAdapter,
  AgentTask,
  OrchestratorLimits,
} from './types';

/**
 * Builds a dependency-aware scientific task queue directly from the canonical registry.
 * Enforces separation of duties: Researcher/Formalizer tasks never self-approve;
 * items with PROOF_PROPOSED or IN_REVIEW are routed to the independent Reviewer role.
 */
export function buildScientificQueue(items: RegistryItem[] = getAllItems()): AgentTask[] {
  const depths = computeTopologicalDepths(items);
  const byId = new Map(items.map((it) => [it.id, it]));
  const tasks: AgentTask[] = [];
  let seq = 1;

  for (const item of items) {
    const depsOk = item.dependencies.every((depId) => {
      const dep = byId.get(depId);
      return dep && dep.status !== 'REFUTED' && dep.status !== 'BLOCKED';
    });
    const depth = depths.get(item.id) ?? 0;

    if (item.formalizationStatus === 'IN_PROGRESS') {
      tasks.push({
        taskId: `TASK-${String(seq++).padStart(3, '0')}`,
        itemId: item.id,
        role: 'formalizer',
        priority: 100 - depth * 5,
        reason: `Executar lake build e #print axioms para ${item.formalization?.file ?? item.id}`,
        dependenciesSatisfied: depsOk,
      });
    } else if (item.status === 'PROOF_PROPOSED' || item.reviewStatus === 'PENDING') {
      if (item.type === 'lemma' || item.type === 'theorem') {
        tasks.push({
          taskId: `TASK-${String(seq++).padStart(3, '0')}`,
          itemId: item.id,
          role: 'reviewer',
          priority: 90 - depth * 5,
          reason: `Revisão independente de hipóteses, prova e casos de fronteira de ${item.id}`,
          dependenciesSatisfied: depsOk,
        });
      } else if (item.type === 'conjecture') {
        tasks.push({
          taskId: `TASK-${String(seq++).padStart(3, '0')}`,
          itemId: item.id,
          role: 'experimentalist',
          priority: 80 - depth * 5,
          reason: `Buscar contraexemplos e padrões quantitativos exatos para ${item.id}`,
          dependenciesSatisfied: depsOk,
        });
      }
    } else if (item.type === 'investigation' && item.status === 'INVESTIGATING') {
      tasks.push({
        taskId: `TASK-${String(seq++).padStart(3, '0')}`,
        itemId: item.id,
        role: 'researcher',
        priority: 70 - depth * 5,
        reason: `Aprofundar próximos passos registrados de ${item.id}`,
        dependenciesSatisfied: depsOk,
      });
    }
  }

  return tasks.sort((a, b) => b.priority - a.priority || a.itemId.localeCompare(b.itemId));
}

export async function runOrchestrator(options?: {
  provider?: AgentProviderAdapter;
  limits?: Partial<OrchestratorLimits>;
  items?: RegistryItem[];
  signal?: AbortSignal;
}) {
  const provider = options?.provider ?? new DryRunProvider();
  const limits: OrchestratorLimits = { ...DEFAULT_ORCHESTRATOR_LIMITS, ...(options?.limits ?? {}) };
  const budget = new BudgetTracker(limits);
  const queue = buildScientificQueue(options?.items);
  const selected = queue.filter((t) => t.dependenciesSatisfied).slice(0, limits.maxTasks);

  const results: AgentExecutionResult[] = [];

  for (const task of selected) {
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
        durationMs: 0,
        selfApprovalBlocked: true,
      });
      continue;
    }

    if (!budget.canSpend(0)) {
      results.push({
        taskId: task.taskId,
        itemId: task.itemId,
        role: task.role,
        providerMode: provider.mode,
        simulated: provider.mode !== 'external',
        status: 'BLOCKED',
        summary: 'Limite de tarefas ou orçamento atingido.',
        estimatedCostUsd: 0,
        durationMs: 0,
        selfApprovalBlocked: true,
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
      attempt++;
      try {
        const res = await provider.executeTask(task, controller.signal);
        budget.record(res.estimatedCostUsd);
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
          estimatedCostUsd: res.estimatedCostUsd,
          durationMs: Date.now() - t0,
          selfApprovalBlocked: true,
        });
        done = true;
      } catch (err) {
        lastErr = err instanceof Error ? err.message : String(err);
      }
    }

    clearTimeout(timer);
    options?.signal?.removeEventListener('abort', onParentAbort);

    if (!done) {
      results.push({
        taskId: task.taskId,
        itemId: task.itemId,
        role: task.role,
        providerMode: provider.mode,
        simulated: provider.mode !== 'external',
        status: 'FAILED',
        summary: `Falhou após ${attempt} tentativa(s): ${lastErr}`,
        estimatedCostUsd: 0,
        durationMs: Date.now() - t0,
        selfApprovalBlocked: true,
      });
    }
  }

  return {
    provider: provider.name,
    mode: provider.mode,
    simulated: provider.mode !== 'external',
    totalQueued: queue.length,
    executedCount: results.length,
    budget: budget.snapshot(),
    results,
  };
}
