import { useState } from 'react';

const fmt = (x: number) => x.toFixed(4).replace('.', ',');

export function DiagonalPhases() {
  const [n, setN] = useState(36);
  const [u, setU] = useState(1);
  const [index, setIndex] = useState(0);
  const pairs: Array<{ a: number; b: number; t: number; w: number; s: number }> = [];
  for (let a = 1; a*a <= n; a++) {
    if (n%a) continue;
    const b = n/a, t = Math.log(b/a);
    pairs.push({ a, b, t, w: a === b ? 0.5 : 1, s: a+b });
  }
  const edges = pairs.flatMap((p,i) => pairs.slice(i+1).map(q => ({
    p, q, h: (p.s+q.s)/2, r: Math.sqrt((p.s**2+q.s**2)/2-2*n),
    signal: p.w*q.w*Math.cos(u*p.t)*Math.cos(u*q.t),
  })));
  const active = edges[index];
  const H = (v: number) => pairs.reduce((sum,p) => sum+2*p.w*Math.cos(v*p.t),0);
  const W = edges.reduce((sum,e) => sum+e.signal,0);
  const e = Number(Number.isInteger(Math.sqrt(n)));
  const extent = Math.max(n,...edges.map(c => c.h+c.r));
  const scale = 280/extent;
  const falsePoint = n === 66;
  return <section aria-label="Circunferências diagonais e fases" style={{border:'1px solid var(--sl-color-gray-5)',borderRadius:12,padding:'1rem'}}>
    <div style={{display:'flex',gap:14,flexWrap:'wrap',alignItems:'baseline'}}>
      <label>Inteiro <select value={n} onChange={ev => {setN(+ev.target.value);setIndex(0);}}>
        {[1,7,10,12,36,66,120].map(k => <option key={k}>{k}</option>)}
      </select></label>
      {active && <label>Círculo <select value={index} onChange={ev=>setIndex(+ev.target.value)}>
        {edges.map(({p,q},i)=><option key={i} value={i}>({p.a}, {p.b}) e ({q.a}, {q.b})</option>)}
      </select></label>}
    </div>
    <svg viewBox="0 0 320 320" role="img" aria-label="Família no primeiro quadrante, com pares complementares e círculo selecionado" style={{display:'block',maxWidth:390,width:'100%',margin:'auto'}}>
      <g transform="translate(18 302) scale(1 -1)">
        <path d="M0 290V0H290 M0 0L280 280" stroke="currentColor" opacity=".45" fill="none"/>
        {edges.map(({h,r},i)=><circle key={i} cx={h*scale} cy={h*scale} r={r*scale} fill="none" stroke="currentColor" opacity=".19"/>)}
        {active && <circle cx={active.h*scale} cy={active.h*scale} r={active.r*scale} fill="none" stroke="var(--sl-color-text-accent)" strokeWidth="2.5"/>}
        {pairs.map(p=><g key={p.a} fill={active && (p===active.p || p===active.q) ? 'var(--sl-color-text-accent)' : 'currentColor'}>
          <title>{`${p.a} × ${p.b}`}</title>
          <circle cx={p.a*scale} cy={p.b*scale} r="3"/>
          {p.a!==p.b && <circle cx={p.b*scale} cy={p.a*scale} r="3"/>}
        </g>)}
        {falsePoint && <path d={`M ${scale} ${26*scale} m-4 -4l8 8m-8 0l8 -8`} stroke="#e87932" strokeWidth="2.5"/>}
      </g>
    </svg>
    <p>{pairs.length} pares sem ordem · {edges.length} circunferências. {pairs.length<3 ? 'A multiplicidade não basta neste caso.' : `Cada ponto fundamental pertence a ${pairs.length-1} círculos.`}</p>
    {falsePoint && <p>O × laranja marca (1, 26). Dois círculos se cruzam ali, mas 1 × 26 ≠ 66.</p>}
    <label>Parâmetro u = {u.toFixed(2).replace('.',',')}
      <input type="range" min="0" max="10" step="0.01" value={u} onChange={ev=>setU(+ev.target.value)} style={{width:'100%'}}/>
    </label>
    {active && <p>Frequências do círculo destacado · {fmt(active.p.t)} e {fmt(active.q.t)}. Contribuição atual · {fmt(active.signal)}.</p>}
    <p>Soma dos círculos W = <strong>{fmt(W)}</strong> · Sinal dos pares Ψ = {fmt((H(u)+e)/2)}</p>
    <small>Erro absoluto da identidade para 8W · {Math.abs(8*W-(H(u)**2-H(0)-H(2*u)+e)).toExponential(1)}</small>
  </section>;
}
