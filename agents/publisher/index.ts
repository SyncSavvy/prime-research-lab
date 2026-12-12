import { getRegistryStats } from '../../src/lib/registry';

export function buildPublicationSnapshot() {
  const stats = getRegistryStats();
  return {
    generatedAt: new Date().toISOString(),
    canonicalTotal: stats.total,
    byStatus: stats.byStatus,
    byFormal: stats.byFormal,
    note: 'Publicação editorial nunca altera o estado de verificação formal.',
  };
}
