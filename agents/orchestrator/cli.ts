import { runOrchestrator } from './index';
import {
  DryRunProvider,
  MockProvider,
  OpenAICompatibleProvider,
} from './providers';

async function main() {
  const args = process.argv.slice(2);
  const useMock = args.includes('--mock');
  const useExternal = args.includes('--external');
  const allowPaidFlag = args.includes('--allow-paid-run');
  const maxArgIdx = args.indexOf('--max-tasks');
  const maxTasks = maxArgIdx !== -1 ? Number(args[maxArgIdx + 1]) || 5 : 5;
  const budgetIdx = args.indexOf('--max-budget');
  const maxBudgetUsd = budgetIdx !== -1 ? Number(args[budgetIdx + 1]) || 0 : 0;
  const persistIdx = args.indexOf('--persist');
  const persistPath =
    persistIdx !== -1 ? args[persistIdx + 1] ?? 'experiments/results/orchestrator-last-run.json' : null;

  const provider = useExternal
    ? new OpenAICompatibleProvider({ explicitPaidAuthorization: allowPaidFlag })
    : useMock
      ? new MockProvider()
      : new DryRunProvider();

  const report = await runOrchestrator({
    provider,
    limits: { maxTasks, maxBudgetUsd },
    persistPath,
  });

  console.log('=== Prime Research Lab — Orchestrator Report ===');
  console.log(`Run: ${report.runId} | Provider: ${report.provider} | Mode: ${report.mode} | Simulated: ${report.simulated}`);
  console.log(
    `Fila total: ${report.totalQueued} | Executadas/Planejadas: ${report.executedCount} | Bloq. Deps: ${report.blockedByDepsCount} | Bloq. Orçamento: ${report.blockedByBudgetCount} | Gasto: $${report.budget.spentUsd}`
  );
  if (report.persistedTo) {
    console.log(`Relatório persistido em: ${report.persistedTo}`);
  }
  for (const r of report.results) {
    console.log(`  - [${r.status}] ${r.taskId} (${r.role} -> ${r.itemId}): ${r.summary}`);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
