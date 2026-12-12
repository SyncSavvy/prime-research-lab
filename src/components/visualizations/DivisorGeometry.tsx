import React, { useMemo, useState } from 'react';
import { cFunction, floorInvC, getDivisorPairs, isPrime, tauCount } from '../../lib/math';

export const DivisorGeometry: React.FC<{ initialN?: number }> = ({ initialN = 12 }) => {
  const [nVal, setNVal] = useState<number>(initialN);
  const safeN = Math.max(1, Math.min(200, Math.floor(nVal) || 1));

  const data = useMemo(() => {
    const pairs = getDivisorPairs(safeN);
    const tau = tauCount(safeN);
    const c = cFunction(safeN);
    const f = floorInvC(safeN);
    const prime = isPrime(safeN);
    return { pairs, tau, c, f, prime };
  }, [safeN]);

  const maxCoord = Math.max(safeN + 2, 10);
  const size = 320;
  const pad = 34;
  const span = size - pad * 2;
  const toX = (x: number) => pad + (x / maxCoord) * span;
  const toY = (y: number) => size - pad - (y / maxCoord) * span;

  // Build hyperbola xy = n curve in [n/maxCoord, maxCoord]
  const hyperbolaPath = useMemo(() => {
    const pts: string[] = [];
    const xMin = Math.max(0.15, safeN / maxCoord);
    const steps = 80;
    for (let i = 0; i <= steps; i++) {
      const x = xMin + ((maxCoord - xMin) * i) / steps;
      const y = safeN / x;
      if (y <= maxCoord) {
        pts.push(`${pts.length === 0 ? 'M' : 'L'} ${toX(x).toFixed(1)} ${toY(y).toFixed(1)}`);
      }
    }
    return pts.join(' ');
  }, [safeN, maxCoord]);

  const presets = [1, 7, 12, 16, 24, 36];

  return (
    <div className="prl-viz-card">
      <div className="prl-viz-controls">
        <label style={{ fontSize: '0.85rem', fontWeight: 600 }}>Inteiro positivo n (1–200):</label>
        <input
          type="number"
          min={1}
          max={200}
          className="prl-input"
          style={{ width: '88px' }}
          value={safeN}
          onChange={(e) => setNVal(Number(e.target.value))}
        />
        {presets.map((p) => (
          <button key={p} type="button" className="prl-btn" onClick={() => setNVal(p)}>
            n = {p}
          </button>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1rem', alignItems: 'start' }}>
        <div style={{ border: '1px solid var(--prl-border)', borderRadius: '0.55rem', background: 'var(--prl-surface-alt)', overflow: 'hidden' }}>
          <svg width="100%" viewBox={`0 0 ${size} ${size}`} role="img" aria-label={`Hipérbole xy=${safeN} e circunferências de divisores`}>
            {/* Axes */}
            <line x1={pad} y1={size - pad} x2={size - pad} y2={size - pad} stroke="#64748b" strokeWidth={1.2} />
            <line x1={pad} y1={size - pad} x2={pad} y2={pad} stroke="#64748b" strokeWidth={1.2} />
            {/* Symmetry line y = x */}
            <line x1={toX(0)} y1={toY(0)} x2={toX(maxCoord)} y2={toY(maxCoord)} stroke="#475569" strokeDasharray="4 4" strokeWidth={1} />

            {/* Concentric divisor circles x^2 + y^2 = d^2 + (n/d)^2 */}
            {data.pairs.map((pair, idx) => {
              const r = Math.sqrt(pair.radiusSq);
              const rPx = (r / maxCoord) * span;
              return (
                <circle
                  key={`c-${pair.d}`}
                  cx={toX(0)}
                  cy={toY(0)}
                  r={rPx}
                  fill="none"
                  stroke={idx === 0 ? '#f59e0b' : '#38bdf8'}
                  strokeOpacity={0.55}
                  strokeWidth={1.3}
                />
              );
            })}

            {/* Hyperbola xy = n */}
            <path d={hyperbolaPath} fill="none" stroke="#10b981" strokeWidth={2.2} />

            {/* Integer divisor lattice intersections (d, n/d) and (n/d, d) */}
            {data.pairs.map((pair) => (
              <g key={`pt-${pair.d}`}>
                <circle cx={toX(pair.d)} cy={toY(pair.q)} r={4.5} fill="#f59e0b" stroke="#0f172a" strokeWidth={1.2} />
                <text x={toX(pair.d) + 6} y={toY(pair.q) - 4} fontSize={9.5} fontFamily="monospace" fill="currentColor">
                  ({pair.d},{pair.q})
                </text>
                {pair.d !== pair.q && (
                  <circle cx={toX(pair.q)} cy={toY(pair.d)} r={3.8} fill="#38bdf8" stroke="#0f172a" strokeWidth={1} />
                )}
              </g>
            ))}
          </svg>
        </div>

        <div style={{ fontSize: '0.85rem' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.5rem' }}>
            <span className="prl-pill prl-pill-info">τ({safeN}) = {data.tau}</span>
            <span className="prl-pill prl-pill-ok">c({safeN}) = {data.c}</span>
            <span className={`prl-pill ${safeN === 1 ? 'prl-pill-warn' : data.prime ? 'prl-pill-ok' : ''}`}>
              ⌊1/c({safeN})⌋ = {data.f} {safeN === 1 ? '(n=1 não é primo!)' : data.prime ? '(Primo)' : '(Composto)'}
            </span>
          </div>

          <table className="prl-table">
            <thead>
              <tr>
                <th>Par (d, n/d)</th>
                <th>R² = d²+(n/d)²</th>
                <th>(k, h) com k²−h²=4n</th>
              </tr>
            </thead>
            <tbody>
              {data.pairs.map((p) => (
                <tr key={p.d}>
                  <td><code>({p.d}, {p.q})</code></td>
                  <td><code>{p.radiusSq}</code></td>
                  <td><code>({p.k}, {p.h})</code> · {p.k * p.k - p.h * p.h === 4 * safeN ? '✓' : '✗'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
