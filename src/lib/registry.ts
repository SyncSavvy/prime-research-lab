import rawRegistry from '../../research/registry.json';

export type ScientificStatus =
  | 'OPEN'
  | 'INVESTIGATING'
  | 'CONJECTURED'
  | 'PROOF_PROPOSED'
  | 'UNDER_REVIEW'
  | 'VERIFIED_INFORMALLY'
  | 'FORMALLY_VERIFIED'
  | 'REFUTED'
  | 'BLOCKED'
  | 'SUPERSEDED';

export type EditorialStatus = 'DRAFT' | 'PUBLISHED';
export type FormalizationStatus = 'NOT_STARTED' | 'IN_PROGRESS' | 'VERIFIED' | 'FAILED' | 'NOT_APPLICABLE';
export type ReviewStatus = 'PENDING' | 'IN_REVIEW' | 'APPROVED' | 'CHANGES_REQUESTED' | 'NOT_REQUIRED';
export type ItemType =
  | 'definition'
  | 'theorem'
  | 'lemma'
  | 'conjecture'
  | 'research_question'
  | 'open_problem'
  | 'investigation'
  | 'experiment';

export interface FormalizationInfo {
  file: string;
  declaration: string;
  state: FormalizationStatus;
  axioms: string[];
  lastCheckedAt: string | null;
  verifiedCommit: string | null;
  semanticMatchVerified?: boolean;
  semanticReviewRef?: string | null;
  notes?: string;
}

export interface CounterexampleEntry {
  summary: string;
  witness: string;
  recordPath?: string | null;
}

export interface RegistryItem {
  id: string;
  type: ItemType;
  title: string;
  domain: string;
  researchLine?: number;
  statement: string;
  assumptions: string[];
  status: ScientificStatus;
  editorialStatus: EditorialStatus;
  formalizationStatus: FormalizationStatus;
  dependencies: string[];
  thematicLinks?: string[];
  sourceRefs: string[];
  origin: {
    kind: 'literature' | 'human' | 'chatgpt_via_mateus' | 'agent' | 'hybrid';
    attribution: string;
    inboxPath?: string | null;
  };
  originalityAssessment: 'conhecido' | 'derivado' | 'reformulacao' | 'potencialmente_novo' | 'nao_avaliado';
  docPath?: string | null;
  docSlug?: string | null;
  proofPath?: string | null;
  formalization?: FormalizationInfo | null;
  experiments?: string[];
  counterexamples?: CounterexampleEntry[];
  supersedes?: string | null;
  supersededBy?: string | null;
  createdAt: string;
  updatedAt: string;
  revision: number;
  reviewStatus: ReviewStatus;
  relatedIssues?: string[];
  relatedPRs?: string[];
  nextSteps: string[];
}

export interface CanonicalRegistry {
  schemaVersion: string;
  repository: string;
  updatedAt: string;
  items: RegistryItem[];
}

const REGISTRY = rawRegistry as CanonicalRegistry;

export function getRegistry(): CanonicalRegistry {
  return REGISTRY;
}

export function getAllItems(): RegistryItem[] {
  return REGISTRY.items;
}

export function getItemById(id: string): RegistryItem | undefined {
  return REGISTRY.items.find((item) => item.id === id);
}

export function getItemsByType(type: ItemType): RegistryItem[] {
  return REGISTRY.items.filter((item) => item.type === type);
}

export function getDependentsOf(id: string): RegistryItem[] {
  return REGISTRY.items.filter((item) => item.dependencies.includes(id));
}

export function getRegistryStats() {
  const items = REGISTRY.items;
  const byType: Record<string, number> = {};
  const byStatus: Record<string, number> = {};
  const byFormal: Record<string, number> = {};

  for (const it of items) {
    byType[it.type] = (byType[it.type] ?? 0) + 1;
    byStatus[it.status] = (byStatus[it.status] ?? 0) + 1;
    byFormal[it.formalizationStatus] = (byFormal[it.formalizationStatus] ?? 0) + 1;
  }

  return {
    total: items.length,
    updatedAt: REGISTRY.updatedAt,
    byType,
    byStatus,
    byFormal,
  };
}

export function computeTopologicalDepths(items: RegistryItem[] = REGISTRY.items): Map<string, number> {
  const byId = new Map(items.map((it) => [it.id, it]));
  const memo = new Map<string, number>();

  const depthOf = (id: string, visiting = new Set<string>()): number => {
    if (memo.has(id)) return memo.get(id)!;
    if (visiting.has(id)) return 0;
    visiting.add(id);
    const node = byId.get(id);
    let maxParent = -1;
    for (const dep of node?.dependencies ?? []) {
      if (byId.has(dep)) {
        maxParent = Math.max(maxParent, depthOf(dep, visiting));
      }
    }
    visiting.delete(id);
    const d = maxParent + 1;
    memo.set(id, d);
    return d;
  };

  for (const it of items) depthOf(it.id);
  return memo;
}

export const STATUS_LABELS: Record<ScientificStatus, string> = {
  OPEN: 'Aberto',
  INVESTIGATING: 'Em Investigação',
  CONJECTURED: 'Conjecturado',
  PROOF_PROPOSED: 'Prova Proposta',
  UNDER_REVIEW: 'Em Revisão',
  VERIFIED_INFORMALLY: 'Verificado Informalmente',
  FORMALLY_VERIFIED: 'Formalmente Verificado (Lean)',
  REFUTED: 'Refutado',
  BLOCKED: 'Bloqueado',
  SUPERSEDED: 'Substituído',
};

export const FORMAL_LABELS: Record<FormalizationStatus, string> = {
  NOT_STARTED: 'Não iniciada',
  IN_PROGRESS: 'Em progresso (aguardando lake build)',
  VERIFIED: 'Verificada (Lean 4)',
  FAILED: 'Falhou na compilação',
  NOT_APPLICABLE: 'Não aplicável',
};
