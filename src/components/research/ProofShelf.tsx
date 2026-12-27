import { useState } from 'react';
import type { CanonicalLibraryRecord } from '../../lib/canonicalLibrary';
import { groupOf, readingLink, root } from '../../lib/proofLibrary';
import { ReviewTrail } from './ReviewTrail';

const stages = [
  ['all','Todas'],['FORMALLY_VERIFIED','Formais em Lean'],
  ['VERIFIED_INFORMALLY','Revisadas em texto'],['PROOF_PROPOSED','Propostas']
];
const normalize = (s:string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
export function ProofShelf({records}:{records:CanonicalLibraryRecord[]}) {
  const [stage,setStage]=useState('all');
  const [group,setGroup]=useState('');
  const [kind,setKind]=useState('theorem');
  const [query,setQuery]=useState('');
  const pool=records.filter(({item:i})=>(!kind||i.type===kind)&&(!group||groupOf(i)===group)
    && normalize([i.id,i.title,i.statement].join(' ')).includes(normalize(query)));
  const results=pool.filter(r=>stage==='all'||stage===r.item.status);
  function reset(){setQuery('');setKind('');setGroup('');setStage('all')}
  return <section className="proof-shelf" aria-label="Catálogo de demonstrações">
    <div className="proof-search">
      <label>Buscar<input type="search" value={query} placeholder="Ex. THM-0030 ou rigidez" onChange={e=>setQuery(e.target.value)} /></label>
      <label>Tipo<select value={kind} onChange={e=>setKind(e.target.value)}>
        <option value="theorem">Teoremas</option><option value="lemma">Lemas</option><option value="">Teoremas e lemas</option>
      </select></label>
      <label>Origem<select value={group} onChange={e=>setGroup(e.target.value)}>
        <option value="">Todas as origens</option><option>Clássicos</option><option>Contribuições do laboratório</option>
      </select></label>
    </div>
    <div className="proof-stages" role="group" aria-label="Etapa de verificação">
      {stages.map(([key,title])=><button key={key} type="button" aria-pressed={stage===key} onClick={()=>setStage(key)}>
        {title} <b>{pool.filter(r=>key==='all'||r.item.status===key).length}</b></button>)}
    </div>
    <div className="proof-count"><span role="status">{results.length} {results.length===1?'resultado':'resultados'}</span>
      <button onClick={reset} type="button">Limpar filtros</button></div>
    {!results.length && <p>Nenhuma demonstração encontrada. Tente outro termo ou limpe os filtros.</p>}
    {results.map(({item:i,statusLabel,reviewLabel,originalityLabel})=>
      <article key={i.id} id={i.id} className="proof-entry">
        <div className="proof-meta"><code>{i.id}</code> <strong data-state={i.status}>{statusLabel}</strong> · {groupOf(i)}</div>
        <h2>{i.title}</h2>
        <div className="proof-links"><a className="prl-btn prl-btn-primary" href={readingLink(i)!}>Ler demonstração →</a>
          <a href={root+'/library/?record='+i.id}>Ficha canônica</a>
        </div>
        <details><summary>Histórico de revisões · {reviewLabel}</summary>
          <p>Originalidade registrada · {originalityLabel}</p><ReviewTrail item={i} />
        </details>
      </article>)}
  </section>
}
