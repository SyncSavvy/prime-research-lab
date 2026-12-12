import type { RegistryItem, ScientificStatus } from '../../src/lib/registry';
import type { AgentRole } from './types';

export const PRODUCER_ROLES = new Set<AgentRole>(['researcher', 'formalizer', 'experimentalist']);

const VERIFIED_STATUSES = new Set<ScientificStatus>(['VERIFIED_INFORMALLY', 'FORMALLY_VERIFIED']);
const INVALID_DEP_STATUSES = new Set<ScientificStatus>(['REFUTED', 'BLOCKED', 'SUPERSEDED']);

export interface DependencyReadiness {
  ready: boolean;
  verifiedDeps: number;
  formallyVerifiedDeps: number;
  totalDeps: number;
  unverifiedDepIds: string[];
  reason: string;
}

/**
 * Enforces strict separation between scientific production and independent approval.
 * Producers (researcher, formalizer, experimentalist) may NEVER approve their own proofs
 * or promote an item to FORMALLY_VERIFIED; final merge to `main` remains human-authorized.
 */
export function assertRoleSeparation(
  producerRole: AgentRole,
  approverRole: AgentRole
): { ok: true; humanMergeRequired: true } {
  if (producerRole === approverRole) {
    throw new Error(
      `Violação de governança: o papel '${producerRole}' não pode aprovar seu próprio trabalho.`
    );
  }
  if (PRODUCER_ROLES.has(approverRole)) {
    throw new Error(
      `Violação de governança: o papel produtor '${approverRole}' não possui permissão de aprovação independente.`
    );
  }
  if (approverRole !== 'reviewer') {
    throw new Error(
      `Violação de governança: aprovação científica exige papel 'reviewer' independente (recebido: '${approverRole}').`
    );
  }
  return { ok: true, humanMergeRequired: true };
}

/**
 * Evaluates whether all logical proof dependencies of `item` are actually verified
 * to the level required by `targetRole`.
 */
export function evaluateDependencyReadiness(
  item: RegistryItem,
  byId: Map<string, RegistryItem>,
  targetRole: Exclude<AgentRole, 'orchestrator'>
): DependencyReadiness {
  const totalDeps = item.dependencies.length;
  let verifiedDeps = 0;
  let formallyVerifiedDeps = 0;
  const unverifiedDepIds: string[] = [];
  const brokenDepIds: string[] = [];

  for (const depId of item.dependencies) {
    const dep = byId.get(depId);
    if (!dep || INVALID_DEP_STATUSES.has(dep.status)) {
      brokenDepIds.push(depId);
      unverifiedDepIds.push(depId);
      continue;
    }

    if (dep.status === 'FORMALLY_VERIFIED' && dep.formalizationStatus === 'VERIFIED') {
      verifiedDeps++;
      formallyVerifiedDeps++;
    } else if (VERIFIED_STATUSES.has(dep.status)) {
      verifiedDeps++;
    } else if (dep.type === 'definition' && dep.status === 'INVESTIGATING' && targetRole !== 'formalizer') {
      // Exploratory definitions under active investigation may inform experiments/research
      verifiedDeps++;
    } else {
      unverifiedDepIds.push(depId);
    }
  }

  if (brokenDepIds.length > 0) {
    return {
      ready: false,
      verifiedDeps,
      formallyVerifiedDeps,
      totalDeps,
      unverifiedDepIds,
      reason: `Dependência(s) refutada(s)/bloqueada(s)/substituída(s): ${brokenDepIds.join(', ')}`,
    };
  }

  // Formalizer & Reviewer require ALL logical dependencies to be verified (at least informally)
  if ((targetRole === 'formalizer' || targetRole === 'reviewer') && unverifiedDepIds.length > 0) {
    return {
      ready: false,
      verifiedDeps,
      formallyVerifiedDeps,
      totalDeps,
      unverifiedDepIds,
      reason: `Aguardando verificação das dependências lógicas: ${unverifiedDepIds.join(', ')}`,
    };
  }

  return {
    ready: true,
    verifiedDeps,
    formallyVerifiedDeps,
    totalDeps,
    unverifiedDepIds,
    reason:
      totalDeps === 0
        ? 'Sem dependências prévias (item base).'
        : `${verifiedDeps}/${totalDeps} dependências verificadas (${formallyVerifiedDeps} formalmente em Lean).`,
  };
}
