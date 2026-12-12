import type { RegistryItem } from '../../src/lib/registry';

export interface ReviewAudit {
  itemId: string;
  issues: string[];
  approvedForHumanMerge: boolean;
}

/**
 * Independent scientific reviewer checks:
 * ensures domains/assumptions are declared and blocks premature FORMALLY_VERIFIED claims.
 */
export function auditRegistryItem(item: RegistryItem): ReviewAudit {
  const issues: string[] = [];
  if (item.assumptions.length === 0) {
    issues.push('Nenhuma hipótese ou domínio declarado em assumptions.');
  }
  if (item.sourceRefs.length === 0) {
    issues.push('Ausência de referências bibliográficas ou internas em sourceRefs.');
  }
  if (item.status === 'FORMALLY_VERIFIED' && (!item.formalization || !item.formalization.verifiedCommit)) {
    issues.push('Violação de gate: FORMALLY_VERIFIED exige verifiedCommit real após lake build.');
  }
  return {
    itemId: item.id,
    issues,
    approvedForHumanMerge: issues.length === 0 && item.reviewStatus === 'APPROVED',
  };
}
