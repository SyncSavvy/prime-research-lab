import { useState } from 'react';
import { layerClocks, MAX_COLUMN } from '../../lib/layerClocks';
import '../../styles/layer-clocks.css';

function Dial({ name, degrees }: { name: string; degrees: number }) {
  const angle = Number.isInteger(degrees) ? degrees + '°' : '≈ ' + degrees.toFixed(1).replace('.', ',') + '°';
  return <div className="lc-dial">
    <span>{name}</span>
    <svg viewBox="-36 -36 72 72" aria-hidden="true">
      <circle r="30" fill="none" stroke="currentColor" opacity=".38"/>
      <path d="M-30 0 H30 M0 -30 V30" stroke="currentColor" strokeDasharray="2 3" opacity=".35"/>
      <g transform={'rotate(' + (-degrees) + ')'} fill="currentColor">
        <path d="M0 0 H24 M17 -6 L25 0 L17 6" fill="none" stroke="currentColor"
          strokeLinecap="round" strokeLinejoin="round" strokeWidth="3.5"/>
        <circle r="3.5"/>
      </g>
    </svg>
    <strong>{angle}</strong>
  </div>;
}

export function LayerClocks() {
  const [n, setN] = useState(10);
  const [entry, setEntry] = useState('10');
  const [offset, setOffset] = useState(0);
  const go = (value: number) => {
    setEntry(String(value));
    setN(value);
    setOffset(0);
  };
  const { a, exact, local, moving, arrivals, distance, square, waits } = layerClocks(n);
  const { k, birth, joints, D } = arrivals[offset];
  const first = arrivals.findIndex(x => x.D === 0);
  const pageSize = 8;
  const start = Math.floor(offset / pageSize) * pageSize;
  const description = birth
    ? (D === 1 ? 'As antigas giram juntas e nasce uma seta.' : 'Há giro interno e nasce uma seta.')
    : D === 0 ? 'Giro rígido de 90°. Só a base gira por conta própria.' : 'A cadeia se deforma.';
  return <section className="prl-clocks not-content" aria-label="Previsão dos giros">
    <form onSubmit={event => { event.preventDefault(); go(Number(entry)); }}>
      <label htmlFor="lc-n">Partida</label>
      <button type="button" disabled={n === 1} onClick={() => go(n - 1)} aria-label="Coluna anterior">−</button>
      <input id="lc-n" type="number" inputMode="numeric" required min={1} max={MAX_COLUMN}
        value={entry} onChange={event => setEntry(event.currentTarget.value)} />
      <button type="button" disabled={n === MAX_COLUMN} onClick={() => go(n + 1)} aria-label="Coluna seguinte">+</button>
      <button type="submit">Ir</button>
    </form>
    <div className="lc-examples">
      {[6, 8, 10, 13, 15, 24, 712].map(x =>
        <button key={x} onClick={() => go(x)} aria-pressed={n === x}>{x}</button>)}
    </div>
    <div className="lc-intro"><b>Em {n} · camada {a}</b>
      <span>{distance === 1 ? 'Falta 1 passo' : 'Faltam ' + distance + ' passos'} para {square}</span></div>
    <div className="lc-dials">
      <Dial name="Fase exata" degrees={exact} />
      <Dial name="Seta local" degrees={local} />
      <Dial name="Seta móvel" degrees={moving} />
    </div>
    <details key={n}>
      <summary>Passos até cada giro próprio</summary>
      <div className="lc-waits">{[1, ...waits].map((w, i) =>
        <span key={i}>Camada {i + 1} · <b>{w}</b></span>)}</div>
    </details>
    <div className="lc-intro"><b>Escolha uma chegada</b>
      {first === -1 ? <span>Sem giro rígido até {square}</span>
        : <button onClick={() => setOffset(first)}>Primeiro giro rígido · {n + first + 1}</button>}</div>
    <div className="lc-strip">
      {arrivals.slice(start, start + pageSize).map((x, i) => (
        <button key={x.k} onClick={() => setOffset(start + i)} aria-pressed={offset === start + i}
          className={x.birth ? 'lc-birth' : x.D === 0 ? 'lc-rigid' : ''}>
          <b>{x.k}</b><span>{x.birth ? 'Nasce' : x.D === 0 ? 'Rígido' : 'Deforma'}</span>
        </button>
      ))}
    </div>
    {distance > pageSize && <div className="lc-pages">
      <button disabled={start === 0} onClick={() => setOffset(start - pageSize)}>Anterior</button>
      <span>{1 + start / pageSize} / {Math.ceil(distance / pageSize)}</span>
      <button disabled={start + pageSize >= distance} onClick={() => setOffset(start + pageSize)}>Próxima</button>
    </div>}
    <div className="lc-result" aria-live="polite" aria-atomic="true">
      <b>{k - 1} → {k} · D = {D}</b>
      <span>{description}</span>
      {joints.length > 0 && <span>{joints.length === 1 ? 'Giro próprio na camada ' : 'Giros próprios nas camadas '}{joints.join(', ')} além da base.</span>}
      {birth && <span>A camada {a + 1} começa em 0°.</span>}
      {k <= MAX_COLUMN && <button onClick={() => go(k)}>Partir de {k} →</button>}
    </div>
    <small>Partidas de 1 a 100.000. Os ângulos mostram a última camada na partida. D compara a chegada com a coluna imediatamente anterior.</small>
  </section>;
}
