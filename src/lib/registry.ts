import rawRegistry from '../../research/registry.json';
import rawState from '../../STATE.json';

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
  IN_PROGRESS: 'Em progresso (verificação ou correspondência pendente)',
  VERIFIED: 'Verificada (Lean 4)',
  FAILED: 'Falhou na compilação',
  NOT_APPLICABLE: 'Não aplicável',
};

export const REVIEW_LABELS: Record<ReviewStatus, string> = {
  PENDING: 'Pendente',
  IN_REVIEW: 'Em revisão',
  APPROVED: 'Aprovada',
  CHANGES_REQUESTED: 'Ajustes solicitados',
  NOT_REQUIRED: 'Não aplicável',
};

export const ORIGINALITY_LABELS: Record<RegistryItem['originalityAssessment'], string> = {
  conhecido: 'Fato clássico conhecido',
  derivado: 'Resultado derivado',
  reformulacao: 'Reformulação estrutural',
  potencialmente_novo: 'Potencialmente novo',
  nao_avaliado: 'Em avaliação',
};

export const TYPE_LABELS: Record<ItemType, string> = {
  definition: 'Definição',
  theorem: 'Teorema',
  lemma: 'Lema',
  conjecture: 'Conjectura',
  research_question: 'Questão de Investigação',
  open_problem: 'Problema em Aberto',
  investigation: 'Investigação',
  experiment: 'Experimento',
};

export interface LabQueueItem {
  priority: string;
  id: string;
  role: string;
  task: string;
  status: string;
}

export interface LabBlocker {
  id: string;
  area: string;
  description: string;
}

export interface LabState {
  schemaVersion: string;
  repository: string;
  updatedAt: string;
  lastSessionId: string;
  activeBranch: string;
  mainHeadCommit?: string;
  activeIds: string[];
  queue: LabQueueItem[];
  blockers: LabBlocker[];
  nextSteps: string[];
}

const LAB_STATE = rawState as LabState;

export function getLabState(): LabState {
  return LAB_STATE;
}

export interface ObservatorySnapshot {
  total: number;
  updatedAt: string;
  lastSessionId: string;
  investigating: RegistryItem[];
  reviewedInformally: RegistryItem[];
  formallyVerified: RegistryItem[];
  leanInProgress: RegistryItem[];
  openAndQuestions: RegistryItem[];
  supersededOrRefuted: RegistryItem[];
  experiments: RegistryItem[];
  formalizableTotal: number;
}

/**
 * Computes live, human-scannable scientific buckets directly from the canonical
 * `research/registry.json` and `STATE.json` — never fabricating verification counts.
 */
export function getObservatorySnapshot(): ObservatorySnapshot {
  const items = REGISTRY.items;
  const investigating = items.filter((it) => it.type === 'investigation' && it.status === 'INVESTIGATING');
  const reviewedInformally = items.filter(
    (it) =>
      (it.type === 'definition' || it.type === 'theorem' || it.type === 'lemma') &&
      it.status === 'VERIFIED_INFORMALLY' &&
      it.reviewStatus === 'APPROVED'
  );
  const formallyVerified = items.filter(
    (it) => it.status === 'FORMALLY_VERIFIED' && it.formalizationStatus === 'VERIFIED'
  );
  const leanInProgress = items.filter((it) => it.formalizationStatus === 'IN_PROGRESS');
  const openAndQuestions = items.filter(
    (it) =>
      (it.type === 'research_question' || it.type === 'open_problem' || it.type === 'conjecture') &&
      (it.status === 'OPEN' || it.status === 'CONJECTURED')
  );
  const supersededOrRefuted = items.filter((it) => it.status === 'SUPERSEDED' || it.status === 'REFUTED');
  const experiments = items.filter((it) => it.type === 'experiment');
  const formalizableTotal = items.filter((it) => it.formalizationStatus !== 'NOT_APPLICABLE').length;

  return {
    total: items.length,
    updatedAt: REGISTRY.updatedAt,
    lastSessionId: LAB_STATE.lastSessionId,
    investigating,
    reviewedInformally,
    formallyVerified,
    leanInProgress,
    openAndQuestions,
    supersededOrRefuted,
    experiments,
    formalizableTotal,
  };
}
