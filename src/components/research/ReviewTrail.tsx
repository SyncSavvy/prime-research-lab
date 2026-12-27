import type { RegistryItem } from '../../lib/registry';
import { reviewsOf } from '../../lib/proofLibrary';

export function ReviewTrail({item}: {item: RegistryItem}) {
  const refs = reviewsOf(item);
  return refs.length ? <ul style={{paddingInlineStart: '1.25rem'}}>
    {refs.map(r => <li key={r.href}><a href={r.href}>{r.label} ↗</a></li>)}
  </ul> : <p>Sem parecer individual vinculado a esta ficha.</p>;
}
