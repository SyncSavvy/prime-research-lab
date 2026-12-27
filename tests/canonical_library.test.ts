import { describe, expect, it } from 'vitest';
import { getAllItems, type RegistryItem } from '../src/lib/registry';
import {
  buildCanonicalLibrary,
  DEFAULT_LIBRARY_FILTERS,
  filterLibraryRecords,
  parseLibraryStateFromParams,
  serializeLibraryStateToParams,
} from '../src/lib/canonicalLibrary';

describe('Issue #30 — Interactive Canonical Scientific Library', () => {
  const allItems = getAllItems();
  const snapshot = buildCanonicalLibrary(allItems);

  it('derives total count and records dynamically from registry.json and updates when a test record is added', () => {
    expect(snapshot.total).toBe(allItems.length);
    expect(snapshot.records.length).toBe(allItems.length);

    // Include ALL categories and statuses (including OPEN and SUPERSEDED)
    expect(snapshot.records.some((r) => r.item.id === 'CON-0001' && r.item.status === 'SUPERSEDED')).toBe(true);
    expect(snapshot.records.some((r) => r.item.id === 'QST-0005' && r.item.status === 'OPEN')).toBe(true);

    // Adding a synthetic record must dynamically increment total without hardcoded counts
    const synthetic: RegistryItem = {
      ...allItems[0],
      id: 'LEM-9999',
      type: 'lemma',
      title: 'Registro sintético de teste para contagem dinâmica',
      status: 'PROOF_PROPOSED',
      proofPath: null,
      formalization: null,
      experiments: [],
    };
    const expanded = buildCanonicalLibrary([...allItems, synthetic]);
    expect(expanded.total).toBe(allItems.length + 1);
    const added = expanded.records.find((r) => r.item.id === 'LEM-9999');
    expect(added?.gaps.missingProof).toBe(true);
    expect(added?.gaps.missingLean).toBe(true);
    expect(added?.gaps.missingExperiments).toBe(true);
  });

  it('finds QST-0005 as OPEN and OPN-0001 by title "Hipótese de Riemann" (and accent-insensitive)', () => {
    const qst = filterLibraryRecords(snapshot.records, {
      ...DEFAULT_LIBRARY_FILTERS,
      query: 'QST-0005',
    });
    expect(qst).toHaveLength(1);
    const exactQst = qst.find((r) => r.item.id === 'QST-0005');
    expect(exactQst).toBeDefined();
    expect(exactQst?.item.status).toBe('OPEN');
    expect(exactQst?.item.type).toBe('research_question');

    const rhAccented = filterLibraryRecords(snapshot.records, {
      ...DEFAULT_LIBRARY_FILTERS,
      query: 'Hipótese de Riemann',
    });
    expect(rhAccented.some((r) => r.item.id === 'OPN-0001')).toBe(true);

    const rhPlain = filterLibraryRecords(snapshot.records, {
      ...DEFAULT_LIBRARY_FILTERS,
      query: 'Hipotese de Riemann',
    });
    expect(rhPlain.some((r) => r.item.id === 'OPN-0001')).toBe(true);
  });

  it('handles zero-result search cleanly and combines category + status + formalization filters', () => {
    const empty = filterLibraryRecords(snapshot.records, {
      ...DEFAULT_LIBRARY_FILTERS,
      query: 'termo-inexistente-xyz-987654',
    });
    expect(empty).toEqual([]);

    const combined = filterLibraryRecords(snapshot.records, {
      query: '',
      category: 'theorem',
      status: 'FORMALLY_VERIFIED',
      formalization: 'VERIFIED',
    });
    expect(combined.map((r) => r.item.id).sort()).toEqual([
      'THM-0001',
      'THM-0002',
      'THM-0030',
      'THM-0034',
      'THM-0035',
    ]);
  });

  it('round-trips URL query parameters preserving search, filters, and selected record', () => {
    const validIds = new Set(snapshot.records.map((r) => r.item.id));
    const filters = {
      query: 'Riemann',
      category: 'open_problem' as const,
      status: 'OPEN' as const,
      formalization: 'NOT_APPLICABLE' as const,
    };
    const qs = serializeLibraryStateToParams(filters, 'OPN-0001');
    const parsed = parseLibraryStateFromParams(qs, validIds);
    expect(parsed.filters).toEqual(filters);
    expect(parsed.selectedId).toBe('OPN-0001');
  });

  it('builds navigable reverse dependents and signals gaps honestly without inventing sources', () => {
    const def01 = snapshot.records.find((r) => r.item.id === 'DEF-0001');
    expect(def01?.dependents.length).toBeGreaterThan(0);

    const opn01 = snapshot.records.find((r) => r.item.id === 'OPN-0001');
    expect(opn01?.gaps.missingProof).toBe(true);
    expect(opn01?.gaps.missingLean).toBe(true);
  });
});
