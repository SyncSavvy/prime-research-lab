import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { assertRoleSeparation, evaluateDependencyReadiness } from '../agents/orchestrator/governance';
import { buildScientificQueue, runOrchestrator } from '../agents/orchestrator/index';
import {
  calculateTokenCostUsd,
  DEFAULT_MODEL_PRICING,
  parseEnvModelPricing,
  resolveModelPricing,
} from '../agents/orchestrator/pricing';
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

  it('computes per-model token pricing (defaults, snapshot prefixes, custom overrides, env JSON, fallback)', () => {
    const mini = resolveModelPricing('gpt-4o-mini');
    const full = resolveModelPricing('gpt-4o');
    expect(mini.isFallback).toBe(false);
    expect(full.isFallback).toBe(false);
    expect(full.pricing.inputPer1MTokensUsd).toBeGreaterThan(mini.pricing.inputPer1MTokensUsd);

    // Versioned snapshot resolves to base model pricing
    const snap = resolveModelPricing('gpt-4o-mini-2024-07-18');
    expect(snap.isFallback).toBe(false);
    expect(snap.matchedKey).toBe('gpt-4o-mini');

    // Exact cost scales with each model's rates (not a single fixed constant)
    const costMini = calculateTokenCostUsd(10_000, 5_000, mini.pricing);
    const costFull = calculateTokenCostUsd(10_000, 5_000, full.pricing);
    expect(costMini).toBeCloseTo(
      (10_000 / 1_000_000) * DEFAULT_MODEL_PRICING['gpt-4o-mini'].inputPer1MTokensUsd +
        (5_000 / 1_000_000) * DEFAULT_MODEL_PRICING['gpt-4o-mini'].outputPer1MTokensUsd,
      6
    );
    expect(costFull).toBeGreaterThan(costMini * 10);

    // Env JSON parsing & custom model override
    const parsedEnv = parseEnvModelPricing(
      JSON.stringify({
        'custom-math-llm': { inputPer1MTokensUsd: 0.75, outputPer1MTokensUsd: 2.25 },
      })
    );
    const custom = resolveModelPricing('custom-math-llm', undefined, parsedEnv);
    expect(custom.isFallback).toBe(false);
    expect(custom.pricing.inputPer1MTokensUsd).toBe(0.75);
    expect(custom.pricing.outputPer1MTokensUsd).toBe(2.25);

    // Unknown model uses conservative fallback explicitly flagged
    const unknown = resolveModelPricing('unknown-experimental-model');
    expect(unknown.isFallback).toBe(true);
  });

  it('supplies rich mathematical context (statement, dependencies, proofs, Lean code, refs) and per-model cost to external provider', async () => {
    const queue = buildScientificQueue();
    const lem2Task = queue.find((t) => t.itemId === 'LEM-0002');
    expect(lem2Task).toBeDefined();
    expect(lem2Task!.mathContext).toBeDefined();
    expect(lem2Task!.mathContext!.statement).toContain('min(a_p, b_p)');
    expect(lem2Task!.mathContext!.dependencies.map((d) => d.id)).toContain('DEF-0004');
    expect(lem2Task!.mathContext!.formalization?.file).toContain('TransportedAddition.lean');
    expect(lem2Task!.mathContext!.formalCodeExcerpt).toContain('transportedAdd');
    expect(lem2Task!.mathContext!.priorProofExcerpt).toContain('LEM-0002');
    expect(lem2Task!.mathContext!.sourceRefs.length).toBeGreaterThan(0);

    let capturedBody: { model?: string; messages?: Array<{ role: string; content: string }> } | null = null;
    const prevEnv = process.env.AGENT_ALLOW_PAID_RUN;
    process.env.AGENT_ALLOW_PAID_RUN = 'true';
    try {
      const mockFetch = (async (_url: string | URL | Request, init?: RequestInit) => {
        capturedBody = JSON.parse(String(init?.body ?? '{}'));
        return new Response(
          JSON.stringify({
            choices: [{ message: { content: 'Revisão offline com contexto completo.' } }],
            usage: { prompt_tokens: 2000, completion_tokens: 500 },
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        );
      }) as unknown as typeof fetch;

      const provider = new OpenAICompatibleProvider({
        apiKey: 'offline-test-token',
        model: 'gpt-4o',
        explicitPaidAuthorization: true,
        fetchImpl: mockFetch,
      });

      const res = await provider.executeTask(lem2Task!, new AbortController().signal);
      // 2000 * $2.50/1M + 500 * $10.00/1M = $0.005 + $0.005 = $0.01
      expect(res.actualCostUsd).toBeCloseTo(0.01, 6);
      expect(capturedBody).not.toBeNull();
      const sysMsg = capturedBody!.messages!.find((m) => m.role === 'system')?.content ?? '';
      const usrMsg = capturedBody!.messages!.find((m) => m.role === 'user')?.content ?? '';
      expect(sysMsg).toContain('Formalizer');
      expect(usrMsg).toContain('Enunciado Matemático');
      expect(usrMsg).toContain('Dependências Lógicas Diretas');
      expect(usrMsg).toContain('DEF-0004');
      expect(usrMsg).toContain('Referências e Fontes');
      expect(usrMsg).toContain('TransportedAddition.lean');
    } finally {
      if (prevEnv === undefined) delete process.env.AGENT_ALLOW_PAID_RUN;
      else process.env.AGENT_ALLOW_PAID_RUN = prevEnv;
    }
  });
});
