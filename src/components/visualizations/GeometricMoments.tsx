import { useState } from 'react';

export function GeometricMoments() {
  const [n, setN] = useState(12);
  const [k, setK] = useState(1);
  const pairs = [];
  for (let a = 1; a * a <= n; a++) {
    if (n % a === 0) {
      const b = n / a;
      const q = a * a + b * b;
      pairs.push({ a, b, q, value: BigInt(q) ** BigInt(k) });
    }
  }
  const total = pairs.reduce((s, p) => s + p.value, 0n);
  const scale = 118 / Math.hypot(1, n);
  const colors = ['#0d9488', '#6366f1', '#d97706', '#db2777', '#2563eb', '#65a30d'];
  return (
    <section className="not-content" style={{ border: '1px solid var(--sl-color-gray-5)', borderRadius: '0.75rem', padding: '1rem', margin: '1rem 0' }}>
      <h3>Laboratório dos momentos</h3>
      <label>Inteiro n: <input type="number" min="1" max="10000" value={n} onChange={e => setN(Math.min(10000, Math.max(1, Math.trunc(Number(e.target.value) || 1))))} /></label>
      <label style={{ marginInlineStart: '1rem' }}>Ordem k: <select value={k} onChange={e => setK(Number(e.target.value))}>{[0,1,2,3,4,5,6].map(v => <option key={v} value={v}>{v}</option>)}</select></label>
      <svg viewBox="0 0 280 280" role="img" aria-label="Circunferências centradas na origem, pontos dos pares de divisores e eixos" style={{ width: '100%', maxHeight: '330px' }}>
        <path d="M10 140H270 M140 10V270" stroke="currentColor" opacity=".4" fill="none" />
        {pairs.map(({a,b,q},i) => <g key={a} stroke={colors[i % colors.length]} fill="none">
          <circle cx="140" cy="140" r={Math.sqrt(q)*scale} />
          <circle cx={140+a*scale} cy={140-b*scale} r="2.8" fill={colors[i % colors.length]} />
          <circle cx={140+b*scale} cy={140-a*scale} r="2.8" fill={colors[i % colors.length]} />
        </g>)}
      </svg>
      <p>Escala normalizada pelo raio máximo. Cálculo dos momentos em inteiros exatos.</p>
      <div style={{ overflowX: 'auto' }}><table style={{ width: '100%', textAlign: 'left' }}>
        <thead><tr><th>Par</th><th>r²</th><th>Contribuição</th></tr></thead>
        <tbody>{pairs.map(p => <tr key={p.a}><td>({p.a}, {p.b})</td><td>{p.q}</td><td>{p.value.toString()}</td></tr>)}</tbody>
      </table></div>
      <p aria-live="polite"><strong>M<sub>{k}</sub>({n}) = {total.toString()}</strong></p>
      <p>Momento não trivial: {(total - BigInt(1+n*n)**BigInt(k)).toString()}.</p>
    </section>
  );
}
