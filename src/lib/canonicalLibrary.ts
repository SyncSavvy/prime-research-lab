/**
 * Prime Research Lab — Interactive Canonical Scientific Library Engine (Issue #30)
 *
 * Dynamically derives the full searchable/filterable library of ALL canonical records
 * from `research/registry.json` (every category and status, including OPEN questions
 * and SUPERSEDED/REFUTED history) without hardcoding record counts or mutating
 * scientific states.
 */

import {
  FORMAL_LABELS,
  getAllItems,
  ORIGINALITY_LABELS,
  REVIEW_LABELS,
  STATUS_LABELS,
  TYPE_LABELS,
  type FormalizationStatus,
  type ItemType,
  type RegistryItem,
  type ScientificStatus,
} from './registry';
import { DOMAIN_LABELS } from './scientificCatalog';

export interface CanonicalLibraryRecord {
  item: RegistryItem;
  typeLabel: string;
  domainLabel: string;
  statusLabel: string;
  reviewLabel: string;
  formalLabel: string;
  originalityLabel: string;
  dependents: string[];
  directHref: string;
  dossierHref: string | null;
  graphHref: string;
  proofUrl: string | null;
  leanFileUrl: string | null;
  gaps: {
    missingProof: boolean;
    missingLean: boolean;
    missingExperiments: boolean;
    missingDossier: boolean;
  };
}

export interface CanonicalLibraryFilters {
  query: string;
  category: 'all' | ItemType;
  status: 'all' | ScientificStatus;
  formalization: 'all' | FormalizationStatus;
}

export interface CanonicalLibrarySnapshot {
  total: number;
  records: CanonicalLibraryRecord[];
  categories: Array<{ key: ItemType; label: string; count: number }>;
  statuses: Array<{ key: ScientificStatus; label: string; count: number }>;
  formalizations: Array<{ key: FormalizationStatus; label: string; count: number }>;
}

const GITHUB_BLOB_BASE = 'https://github.com/SyncSavvy/prime-research-lab/blob/main/';

export const DEFAULT_LIBRARY_FILTERS: CanonicalLibraryFilters = {
  query: '',
  category: 'all',
  status: 'all',
  formalization: 'all',
};

export function normalizeSearchText(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

export function buildCanonicalLibrary(
  items: readonly RegistryItem[] = getAllItems()
): CanonicalLibrarySnapshot {
  const dependentsMap = new Map<string, string[]>();
  for (const item of items) {
    dependentsMap.set(item.id, []);
  }
  for (const item of items) {
    for (const depId of item.dependencies) {
      const list = dependentsMap.get(depId);
      if (list) list.push(item.id);
    }
  }

  const records: CanonicalLibraryRecord[] = [...items]
    .sort((a, b) => a.id.localeCompare(b.id))
    .map((item) => {
      const hasLeanFile = Boolean(item.formalization?.file);
      const hasProof = Boolean(item.proofPath);
      const hasExperiments = Boolean(item.experiments && item.experiments.length > 0);
      const hasDossier = Boolean(item.docSlug);

      return {
        item,
        typeLabel: TYPE_LABELS[item.type] ?? item.type,
        domainLabel: DOMAIN_LABELS[item.domain] ?? item.domain,
        statusLabel: STATUS_LABELS[item.status] ?? item.status,
        reviewLabel: REVIEW_LABELS[item.reviewStatus] ?? item.reviewStatus,
        formalLabel: FORMAL_LABELS[item.formalizationStatus] ?? item.formalizationStatus,
        originalityLabel: ORIGINALITY_LABELS[item.originalityAssessment] ?? item.originalityAssessment,
        dependents: (dependentsMap.get(item.id) ?? []).sort(),
        directHref: `${import.meta.env.BASE_URL.replace(/\/$/, "")}/library/?record=${encodeURIComponent(item.id)}`,
        dossierHref: item.docSlug ? `${import.meta.env.BASE_URL.replace(/\/$/, "")}/${item.docSlug}/#${item.id}` : null,
        graphHref: `${import.meta.env.BASE_URL.replace(/\/$/, "")}/investigations/#grafo-navegável-de-dependências-matemáticas`,
        proofUrl: item.proofPath ? `${GITHUB_BLOB_BASE}${item.proofPath}` : null,
        leanFileUrl: item.formalization?.file ? `${GITHUB_BLOB_BASE}${item.formalization.file}` : null,
        gaps: {
          missingProof: !hasProof,
          missingLean: !hasLeanFile,
          missingExperiments: !hasExperiments,
          missingDossier: !hasDossier,
        },
      };
    });

  const catCounts = new Map<ItemType, number>();
  const statusCounts = new Map<ScientificStatus, number>();
  const formalCounts = new Map<FormalizationStatus, number>();

  for (const rec of records) {
    catCounts.set(rec.item.type, (catCounts.get(rec.item.type) ?? 0) + 1);
    statusCounts.set(rec.item.status, (statusCounts.get(rec.item.status) ?? 0) + 1);
    formalCounts.set(
      rec.item.formalizationStatus,
      (formalCounts.get(rec.item.formalizationStatus) ?? 0) + 1
    );
  }

  const categories = Array.from(catCounts.entries())
    .map(([key, count]) => ({ key, label: TYPE_LABELS[key] ?? key, count }))
    .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label));

  const statuses = Array.from(statusCounts.entries())
    .map(([key, count]) => ({ key, label: STATUS_LABELS[key] ?? key, count }))
    .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label));

  const formalizations = Array.from(formalCounts.entries())
    .map(([key, count]) => ({ key, label: FORMAL_LABELS[key] ?? key, count }))
    .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label));

  return {
    total: records.length,
    records,
    categories,
    statuses,
    formalizations,
  };
}

export function filterLibraryRecords(
  records: readonly CanonicalLibraryRecord[],
  filters: CanonicalLibraryFilters
): CanonicalLibraryRecord[] {
  const normQuery = normalizeSearchText(filters.query);

  return records.filter((rec) => {
    if (filters.category !== 'all' && rec.item.type !== filters.category) return false;
    if (filters.status !== 'all' && rec.item.status !== filters.status) return false;
    if (
      filters.formalization !== 'all' &&
      rec.item.formalizationStatus !== filters.formalization
    ) {
      return false;
    }

    if (normQuery) {
      const id = normalizeSearchText(rec.item.id);
      if (/^[a-z]{3}-[0-9]{4}$/i.test(normQuery)) return id === normQuery;
      const hay = id + ' ' + normalizeSearchText(rec.item.title);
      if (!hay.includes(normQuery)) return false;
    }

    return true;
  });
}

export function serializeLibraryStateToParams(
  filters: CanonicalLibraryFilters,
  selectedId: string | null
): string {
  const params = new URLSearchParams();
  if (filters.query.trim()) params.set('q', filters.query.trim());
  if (filters.category !== 'all') params.set('cat', filters.category);
  if (filters.status !== 'all') params.set('status', filters.status);
  if (filters.formalization !== 'all') params.set('lean', filters.formalization);
  if (selectedId) params.set('record', selectedId);
  const str = params.toString();
  return str ? `?${str}` : '';
}

export function parseLibraryStateFromParams(
  search: string,
  validIds: ReadonlySet<string>
): { filters: CanonicalLibraryFilters; selectedId: string | null } {
  const params = new URLSearchParams(search);
  const query = params.get('q') ?? '';
  const catRaw = params.get('cat') ?? 'all';
  const statusRaw = params.get('status') ?? 'all';
  const leanRaw = params.get('lean') ?? 'all';
  const recRaw = params.get('record');

  const category = (
    catRaw in TYPE_LABELS ? catRaw : 'all'
  ) as CanonicalLibraryFilters['category'];
  const status = (
    statusRaw in STATUS_LABELS ? statusRaw : 'all'
  ) as CanonicalLibraryFilters['status'];
  const formalization = (
    leanRaw in FORMAL_LABELS ? leanRaw : 'all'
  ) as CanonicalLibraryFilters['formalization'];

  const selectedId = recRaw && validIds.has(recRaw) ? recRaw : null;

  return {
    filters: { query, category, status, formalization },
    selectedId,
  };
}
