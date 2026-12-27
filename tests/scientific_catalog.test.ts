import { describe, expect, it } from 'vitest';
import { getAllItems } from '../src/lib/registry';
import {
  buildScientificCatalog,
  EDITORIAL_SUMMARIES,
  filterCatalogEntries,
  validateEditorialSummaries,
} from '../src/lib/scientificCatalog';

describe('Issue #16 / PR #17 — Live Scientific Results Catalog', () => {
  const allItems = getAllItems();
  const snapshot = buildScientificCatalog(allItems);

  it('derives reviewed catalog dynamically from registry.json without duplicates', () => {
    const expectedIds = allItems
      .filter(
        (i) =>
          i.editorialStatus === 'PUBLISHED' &&
          (i.type === 'theorem' || i.type === 'lemma') &&
          i.reviewStatus === 'APPROVED' &&
          (i.status === 'VERIFIED_INFORMALLY' || i.status === 'FORMALLY_VERIFIED')
      )
      .map((i) => i.id)
      .sort();

    const actualIds = snapshot.reviewedResults.map((e) => e.item.id).sort();
    expect(actualIds).toEqual(expectedIds);
    expect(new Set(actualIds).size).toBe(actualIds.length);
    expect(snapshot.counts.totalReviewed).toBe(expectedIds.length);

    // Must include newly integrated SES-0011 lemmas dynamically
    expect(actualIds).toContain('LEM-0010');
    expect(actualIds).toContain('LEM-0011');
  });

  it('validates that every reviewed theorem/lemma has an up-to-date versioned summary with zero orphans', () => {
    const audit = validateEditorialSummaries(allItems, EDITORIAL_SUMMARIES);
    expect(audit.orphanSummaryIds).toEqual([]);
    expect(audit.missingSummaryIds).toEqual([]);
    expect(audit.outdatedSummaryIds).toEqual([]);
    expect(audit.ok).toBe(true);
  });

  it('flags missing or outdated editorial summaries honestly instead of fabricating text', () => {
    const partialSummaries = { ...EDITORIAL_SUMMARIES };
    delete partialSummaries['LEM-0011'];
    partialSummaries['THM-0001'] = {
      ...partialSummaries['THM-0001'],
      revision: 999,
    };

    const degraded = buildScientificCatalog(allItems, partialSummaries);
    const lem11 = degraded.reviewedResults.find((e) => e.item.id === 'LEM-0011');
    const thm01 = degraded.reviewedResults.find((e) => e.item.id === 'THM-0001');

    expect(lem11?.summaryStatus).toBe('missing');
    expect(lem11?.editorialSummary).toBeNull();
    expect(thm01?.summaryStatus).toBe('outdated');
    expect(thm01?.editorialSummary).toBeNull();
    expect(degraded.missingOrOutdatedSummaryIds).toEqual(
      expect.arrayContaining(['LEM-0011', 'THM-0001'])
    );
  });

  it('strictly separates proposals, open questions, experiments, and superseded history from reviewed results', () => {
    const reviewedIds = new Set(snapshot.reviewedResults.map((e) => e.item.id));
    const pendingIds = new Set(snapshot.pendingAndOther.map((i) => i.id));
    const historyIds = new Set(snapshot.refutedAndSuperseded.map((i) => i.id));

    // Proposals, open questions, and experiments MUST NOT appear in reviewedResults
    for (const nonVerified of ['THM-0010', 'THM-0011', 'THM-0012', 'QST-0005', 'EXP-0005', 'EXP-0007']) {
      expect(reviewedIds.has(nonVerified)).toBe(false);
      expect(pendingIds.has(nonVerified)).toBe(true);
    }

    // Superseded history must be preserved transparently
    expect(reviewedIds.has('CON-0001')).toBe(false);
    expect(historyIds.has('CON-0001')).toBe(true);
  });

  it('exposes separate review, formalization, originality, attribution, and dossier links on every entry', () => {
    for (const entry of snapshot.reviewedResults) {
      expect(entry.item.origin.attribution.trim().length).toBeGreaterThan(0);
      expect(entry.reviewLabel.length).toBeGreaterThan(0);
      expect(entry.formalLabel.length).toBeGreaterThan(0);
      expect(entry.originalityLabel.length).toBeGreaterThan(0);
      expect(entry.dossierHref).toMatch(/^\/[a-z0-9-/]+#[A-Z]+-\d{4}$/);
    }

    // Classical results must remain clearly marked as conhecido (never misrepresented as novel)
    const thm01 = snapshot.reviewedResults.find((e) => e.item.id === 'THM-0001');
    expect(thm01?.item.originalityAssessment).toBe('conhecido');
    expect(thm01?.originalityLabel).toMatch(/Conhecido/i);
  });

  it('filters accurately by domain, formalization/verification status, originality, and search query', () => {
    const formalOnly = filterCatalogEntries(snapshot.reviewedResults, {
      domain: 'all',
      status: 'formally_verified',
      originality: 'all',
      query: '',
    });
    expect(formalOnly.map((e) => e.item.id).sort()).toEqual([
      'THM-0001',
      'THM-0002',
      'THM-0030',
      'THM-0034',
      'THM-0035',
    ]);

    const divGeomDerived = filterCatalogEntries(snapshot.reviewedResults, {
      domain: 'divisor-geometry',
      status: 'lean_in_progress',
      originality: 'derivado',
      query: '',
    });
    expect(divGeomDerived.length).toBeGreaterThanOrEqual(4);
    expect(divGeomDerived.every((e) => e.item.domain === 'divisor-geometry')).toBe(true);
    expect(divGeomDerived.every((e) => e.item.formalizationStatus === 'IN_PROGRESS')).toBe(true);

    const searchCong = filterCatalogEntries(snapshot.reviewedResults, {
      domain: 'all',
      status: 'all',
      originality: 'all',
      query: 'mod 32',
    });
    expect(searchCong.map((e) => e.item.id)).toContain('LEM-0010');
  });
});
