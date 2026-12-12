import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { assertRoleSeparation, evaluateDependencyReadiness } from '../agents/orchestrator/governance';
import { buildScientificQueue, runOrchestrator } from '../agents/orchestrator/index';
import {
  DryRunProvider,
  ExternalProviderGuard,
  MockProvider,
  OpenAICompatibleProvider,
} from '../agents/orchestrator/providers';
import { getAllItems, type RegistryItem } from '../src/lib/registry';

describe('Multi-Agent Orchestrator Governance, Dependencies, Budget, Persistence & AI Adapter', () => {
  it('enforces strict role separation (producers cannot self-approve)', () => {
    expect(() => assertRoleSeparation('researcher', 'researcher')).toThrow(/próprio trabalho/i);
    expect(() => assertRoleSeparation('formalizer', 'formalizer')).toThrow(/próprio trabalho/i);
    expect(() => assertRoleSeparation('researcher', 'formalizer')).toThrow(/produtor/i);
    expect(assertRoleSeparation('researcher', 'reviewer')).toEqual({
      ok: true,
      humanMergeRequired: true,
    });
  });

  it('blocks formalizer/reviewer tasks when logical dependencies are unverified', () => {
    const items = getAllItems();
    const byId = new Map(items.map((it) => [it.id, it]));

    // Synthetic item depending on OPEN QST-0001
    const unreadyItem: RegistryItem = {
      ...items[0],
      id: 'THM-9999',
      type: 'theorem',
      status: 'PROOF_PROPOSED',
      formalizationStatus: 'IN_PROGRESS',
      dependencies: ['QST-0001'],
    };
    const depRes = evaluateDependencyReadiness(unreadyItem, byId, 'formalizer');
    expect(depRes.ready).toBe(false);
    expect(depRes.unverifiedDepIds).toContain('QST-0001');
  });

  it('builds dependency-respecting queue, skips SUPERSEDED CON-0001, and runs dry-run at $0', async () => {
    const queue = buildScientificQueue();
    expect(queue.length).toBeGreaterThan(0);
    expect(queue.some((t) => t.itemId === 'CON-0001')).toBe(false);
    expect(queue.some((t) => t.itemId === 'QST-0001')).toBe(true);

    const tmpFile = path.join(os.tmpdir(), `prl-orch-${Date.now()}.json`);
    const report = await runOrchestrator({
      provider: new DryRunProvider(),
      limits: { maxTasks: 3, maxBudgetUsd: 0 },
      persistPath: tmpFile,
    });

    expect(report.mode).toBe('dry-run');
    expect(report.simulated).toBe(true);
    expect(report.executedCount).toBe(3);
    expect(report.budget.spentUsd).toBe(0);
    expect(fs.existsSync(tmpFile)).toBe(true);
    const persisted = JSON.parse(fs.readFileSync(tmpFile, 'utf8'));
    expect(persisted.runId).toBe(report.runId);
    fs.unlinkSync(tmpFile);
  });

  it('blocks tasks BEFORE execution when forecasted cost exceeds maxBudgetUsd', async () => {
    const report = await runOrchestrator({
      provider: new MockProvider({ simulatedCostPerTaskUsd: 0.05 }),
      limits: { maxTasks: 4, maxBudgetUsd: 0.08 },
    });

    // At $0.05/task and $0.08 budget: only 1 task can run, remaining 3 blocked BEFORE execution!
    expect(report.executedCount).toBe(1);
    expect(report.blockedByBudgetCount).toBe(3);
    expect(report.budget.spentUsd).toBeCloseTo(0.05, 6);
    expect(report.results.some((r) => r.status === 'BLOCKED_BUDGET')).toBe(true);
  });

  it('refuses external paid execution without dual-lock authorization', async () => {
    const report = await runOrchestrator({
      provider: new ExternalProviderGuard(),
      limits: { maxTasks: 1, maxRetries: 0, maxBudgetUsd: 1.0 },
    });
    const externalAttempt = report.results.find((r) => r.status === 'FAILED');
    expect(externalAttempt).toBeDefined();
    expect(externalAttempt!.summary).toContain('bloqueada');
  });

  it('executes OpenAICompatibleProvider cleanly with injected offline mock fetch when explicitly authorized', async () => {
    const prevEnv = process.env.AGENT_ALLOW_PAID_RUN;
    process.env.AGENT_ALLOW_PAID_RUN = 'true';
    try {
      const mockFetch = (async () =>
        new Response(
          JSON.stringify({
            choices: [{ message: { content: 'Análise técnica offline simulada.' } }],
            usage: { prompt_tokens: 100, completion_tokens: 50 },
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        )) as unknown as typeof fetch;

      const provider = new OpenAICompatibleProvider({
        apiKey: 'offline-test-token',
        model: 'test-model',
        explicitPaidAuthorization: true,
        estimatedCostPerTaskUsd: 0.01,
        fetchImpl: mockFetch,
      });

      const report = await runOrchestrator({
        provider,
        limits: { maxTasks: 1, maxRetries: 0, maxBudgetUsd: 0.05 },
      });

      const realRes = report.results.find((r) => r.status === 'COMPLETED_REAL');
      expect(realRes).toBeDefined();
      expect(realRes!.selfApprovalBlocked).toBe(true);
      expect(realRes!.humanMergeRequired).toBe(true);
      expect(realRes!.actualCostUsd).toBeGreaterThan(0);
    } finally {
      if (prevEnv === undefined) delete process.env.AGENT_ALLOW_PAID_RUN;
      else process.env.AGENT_ALLOW_PAID_RUN = prevEnv;
    }
  });

  it('respects AbortSignal cancellation immediately', async () => {
    const ac = new AbortController();
    ac.abort();
    const report = await runOrchestrator({
      provider: new MockProvider(),
      limits: { maxTasks: 2 },
      signal: ac.signal,
    });
    expect(report.results.some((r) => r.status === 'CANCELLED')).toBe(true);
  });
});
