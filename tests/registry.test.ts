import { describe, expect, it } from 'vitest';
import { validateRegistry } from '../scripts/validate-registry.mjs';
import { checkLeanPolicy } from '../scripts/check-lean-policy.mjs';
import {
  computeTopologicalDepths,
  getAllItems,
  getItemById,
  getLabState,
  getObservatorySnapshot,
} from '../src/lib/registry';
import { auditRegistryItem } from '../agents/reviewer/index';

describe('Canonical Scientific Registry & Governance Gates', () => {
  it('validates research/registry.json against schema, paths, DAG acyclicity, and anti-forgery gates', () => {
    const res = validateRegistry();
    expect(res.errors).toEqual([]);
    expect(res.ok).toBe(true);
    expect(res.stats!.total).toBeGreaterThanOrEqual(18);
  });

  it('enforces zero sorry/admit/sorryAx/custom axiom policy across certified Lean files', () => {
    const res = checkLeanPolicy();
    expect(res.violations).toEqual([]);
    expect(res.ok).toBe(true);
    expect(res.filesChecked).toBeGreaterThanOrEqual(4);
  });

  it('keeps logical dependencies acyclic and resolves topological depths', () => {
    const items = getAllItems();
    const depths = computeTopologicalDepths(items);
    expect(depths.get('DEF-0001')).toBe(0);
    expect(depths.get('THM-0001')).toBeGreaterThan(0);
    expect(depths.get('INV-0004')).toBeGreaterThan(depths.get('DEF-0006')!);
  });

  it('never marks unexecuted Lean proofs as FORMALLY_VERIFIED and passes Reviewer audit', () => {
    const items = getAllItems();
    for (const item of items) {
      if (item.formalization && !item.formalization.verifiedCommit) {
        expect(item.status).not.toBe('FORMALLY_VERIFIED');
      }
      const audit = auditRegistryItem(item);
      expect(audit.issues).toEqual([]);
    }
    expect(getItemById('THM-0003')?.counterexamples?.length).toBeGreaterThan(0);
  });

  it('computes truthful live observatory snapshot from canonical registry and STATE.json', () => {
    const snap = getObservatorySnapshot();
    const state = getLabState();
    expect(snap.total).toBe(getAllItems().length);
    expect(snap.investigating.length).toBe(4);
    expect(snap.reviewedInformally.length).toBeGreaterThanOrEqual(10);
    expect(snap.formallyVerified.length).toBe(0);
    expect(snap.leanInProgress.length).toBeGreaterThan(0);
    expect(snap.openAndQuestions.map((q) => q.id)).toEqual(
      expect.arrayContaining(['QST-0001', 'QST-0002', 'OPN-0001', 'OPN-0002'])
    );
    expect(state.repository).toBe('SyncSavvy/prime-research-lab');
  });
});
