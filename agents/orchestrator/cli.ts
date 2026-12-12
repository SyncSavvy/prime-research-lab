import { runOrchestrator } from './index';
import { DryRunProvider, ExternalProviderGuard, MockProvider } from './providers';

async function main() {
  const args = process.argv.slice(2);
  const useMock = args.includes('--mock');
  const useExternal = args.includes('--external');
  const maxArgIdx = args.indexOf('--max-tasks');
  const maxTasks = maxArgIdx !== -1 ? Number(args[maxArgIdx + 1]) || 5 : 5;

  const provider = useExternal
    ? new ExternalProviderGuard()
    : useMock
      ? new MockProvider()
      : new DryRunProvider();

  const report = await runOrchestrator({
    provider,
    limits: { maxTasks },
  });

  console.log('=== Prime Research Lab — Orchestrator Report ===');
  console.log(`Provider: ${report.provider} | Mode: ${report.mode} | Simulated: ${report.simulated}`);
  console.log(`Fila total: ${report.totalQueued} | Selecionadas: ${report.executedCount} | Gasto: $${report.budget.spentUsd}`);
  for (const r of report.results) {
    console.log(`  - [${r.status}] ${r.taskId} (${r.role} -> ${r.itemId}): ${r.summary}`);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
