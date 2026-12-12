import { describe, expect, it } from 'vitest';
import { buildScientificQueue, runOrchestrator } from '../agents/orchestrator/index';
import { DryRunProvider, ExternalProviderGuard, MockProvider } from '../agents/orchestrator/providers';

describe('Multi-Agent Orchestrator Safety, Queueing & Provider Isolation', () => {
  it('builds a dependency-respecting queue and runs cleanly in dry-run mode with zero cost', async () => {
    const queue = buildScientificQueue();
    expect(queue.length).toBeGreaterThan(0);

    const report = await runOrchestrator({
      provider: new DryRunProvider(),
      limits: { maxTasks: 3, maxBudgetUsd: 0 },
    });

    expect(report.mode).toBe('dry-run');
    expect(report.simulated).toBe(true);
    expect(report.executedCount).toBe(3);
    expect(report.budget.spentUsd).toBe(0);
    for (const r of report.results) {
      expect(r.status).toBe('PLANNED_DRY_RUN');
      expect(r.selfApprovalBlocked).toBe(true);
    }
  });

  it('executes deterministic MockProvider clearly flagged as simulated', async () => {
    const report = await runOrchestrator({
      provider: new MockProvider(),
      limits: { maxTasks: 2, maxBudgetUsd: 0 },
    });
    expect(report.simulated).toBe(true);
    expect(report.results.every((r) => r.status === 'COMPLETED_MOCK')).toBe(true);
  });

  it('refuses external paid execution without explicit credentials and authorization', async () => {
    const report = await runOrchestrator({
      provider: new ExternalProviderGuard(),
      limits: { maxTasks: 1, maxRetries: 0 },
    });
    expect(report.results[0].status).toBe('FAILED');
    expect(report.results[0].summary).toContain('bloqueada');
  });

  it('respects AbortSignal cancellation immediately', async () => {
    const ac = new AbortController();
    ac.abort();
    const report = await runOrchestrator({
      provider: new MockProvider(),
      limits: { maxTasks: 2 },
      signal: ac.signal,
    });
    expect(report.results.every((r) => r.status === 'CANCELLED')).toBe(true);
  });
});
