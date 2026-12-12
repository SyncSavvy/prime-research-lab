import type { RegistryItem } from '../../src/lib/registry';

export interface ResearchProposalDraft {
  targetId: string;
  hypotheses: string[];
  proposedNextSteps: string[];
  requiresIndependentReview: true;
}

export function prepareResearchDraft(item: RegistryItem): ResearchProposalDraft {
  return {
    targetId: item.id,
    hypotheses: [...item.assumptions],
    proposedNextSteps: [...item.nextSteps],
    requiresIndependentReview: true,
  };
}
