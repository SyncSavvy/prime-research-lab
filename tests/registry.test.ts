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
    expect(snap.investigating.length).toBe(10);
    expect(snap.investigating.map((inv) => inv.id)).toEqual(
      expect.arrayContaining(['INV-0001', 'INV-0002', 'INV-0003', 'INV-0004', 'INV-0005', 'INV-0006', 'INV-0007', 'INV-0008', 'INV-0009', 'INV-0010'])
    );
    expect(snap.reviewedInformally.length).toBeGreaterThanOrEqual(10);
    expect(snap.formallyVerified.map((item) => item.id).sort()).toEqual(
      getAllItems().filter((item) => item.status === 'FORMALLY_VERIFIED' && item.formalizationStatus === 'VERIFIED').map((item) => item.id).sort(),
    );
    for (const id of ['THM-0001', 'THM-0002']) {
      const item = getItemById(id);
      expect(item?.status).toBe('FORMALLY_VERIFIED');
      expect(item?.formalization?.verifiedCommit).toBe('219e565c3ba9482beec37252c90f24d006c398e9');
      expect(item?.formalization?.semanticMatchVerified).toBe(true);
      expect(item?.formalization?.axioms.slice().sort()).toEqual(['Classical.choice', 'Quot.sound', 'propext']);
    }
    for (const id of ['THM-0030', 'THM-0034', 'THM-0035']) {
      const item = getItemById(id);
      expect(item?.status).toBe('FORMALLY_VERIFIED');
      expect(item?.formalizationStatus).toBe('VERIFIED');
      expect(item?.formalization?.verifiedCommit).toBe('b6b964b3d44af518ef4213164ca9371b85ea4db0');
      expect(item?.formalization?.semanticMatchVerified).toBe(true);
      expect(item?.formalization?.semanticReviewRef).toBe('research/reviews/2026-12-27-REV-0023.md');
      expect(item?.formalization?.axioms.slice().sort()).toEqual(['Classical.choice', 'Quot.sound', 'propext']);
    }
    for (const id of ['THM-0027', 'THM-0029', 'THM-0031', 'THM-0032', 'THM-0033']) {
      const item = getItemById(id);
      expect(item?.status).not.toBe('FORMALLY_VERIFIED');
    }
    expect(snap.leanInProgress.length).toBeGreaterThan(0);
    expect(snap.openAndQuestions.map((q) => q.id)).toEqual(
      expect.arrayContaining(['QST-0001', 'QST-0002', 'QST-0004', 'QST-0005', 'QST-0006', 'OPN-0001', 'OPN-0002'])
    );
    const qst5 = getItemById('QST-0005');
    expect(qst5?.type).toBe('research_question');
    expect(qst5?.status).toBe('OPEN');
    for (const id of ['THM-0010', 'THM-0011', 'THM-0012']) {
      const thm = getItemById(id);
      expect(thm?.status).toBe('PROOF_PROPOSED');
      expect(thm?.reviewStatus).toBe('PENDING');
    }
    expect(state.repository).toBe('SyncSavvy/prime-research-lab');
  });
});
