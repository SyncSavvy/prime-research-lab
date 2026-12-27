import type { RegistryItem } from './registry';

export const root = import.meta.env.BASE_URL.replace(/\/$/, '');
export const sourceRoot = 'https://github.com/SyncSavvy/prime-research-lab/blob/main/';

export function isProof(item: RegistryItem) {
  return (item.type === 'theorem' || item.type === 'lemma') && Boolean(item.proofPath);
}

export function readingLink(item: RegistryItem): string | null {
  if (!isProof(item)) return null;
  if (item.proofPath?.endsWith('.md')) return root + '/provas/' + item.id.toLowerCase() + '/';
  if (item.proofPath?.endsWith('.mdx')) {
    const slug = item.proofPath.replace(/^src\/content\/docs\//, '').replace(/\.mdx$/, '');
    return root + '/' + slug + '/#' + item.id;
  }
  return null;
}

export function groupOf(item: RegistryItem) {
  return item.origin.kind === 'literature' || item.originalityAssessment === 'conhecido'
    ? 'Clássicos' : 'Contribuições do laboratório';
}

export function reviewsOf(item: RegistryItem) {
  const refs = [...item.sourceRefs, item.formalization?.semanticReviewRef, item.proofPath];
  // REV-0021 complements the earlier semantic review of these eight entries.
  if (/^THM-00(27|29|3[0-5])$/.test(item.id)) refs.push('research/reviews/2026-12-27-REV-0021.md');
  return [...new Set(refs.filter((s): s is string => !!s && /^research\/reviews\/\d{4}-\d\d-\d\d-REV-\d{4}\.md$/.test(s)))]
    .sort().reverse().map(path => ({
      label: path.split('/').pop()!.slice(0,-3).replace(/-(REV-)/, ' · $1'),
      href: sourceRoot + path
    }));
}
