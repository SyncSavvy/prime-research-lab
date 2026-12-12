import type { RegistryItem } from '../../src/lib/registry';

export function inspectFormalizationReadiness(item: RegistryItem) {
  const hasFile = Boolean(item.formalization?.file);
  const canPromoteToVerified =
    Boolean(item.formalization) &&
    item.formalization!.state === 'VERIFIED' &&
    Boolean(item.formalization!.verifiedCommit) &&
    Boolean(item.formalization!.lastCheckedAt);

  return {
    itemId: item.id,
    hasLeanFile: hasFile,
    currentFormalState: item.formalizationStatus,
    canPromoteToVerified,
  };
}
