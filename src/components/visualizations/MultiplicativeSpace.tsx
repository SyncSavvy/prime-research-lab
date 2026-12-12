import React, { useMemo, useState } from 'react';
import {
  applyPrimeTranslation,
  factorize,
  FIRST_PRIMES,
  formatFactorization,
  reconstructPhiBigInt,
  transportedAddition,
  type ExponentVector,
} from '../../lib/math';

interface StepRecord {
  label: string;
  n: bigint;
  vec: ExponentVector;
}

const AXES_OPTIONS = FIRST_PRIMES.slice(0, 12); // 2..37

export const MultiplicativeSpace: React.FC = () => {
  const [axes, setAxes] = useState<[number, number, number]>([2, 3, 5]);
  const [mode, setMode] = useState<'3d' | '2d'>('3d');
  const [yawDeg, setYawDeg] = useState<number>(36);
  const [trail, setTrail] = useState<StepRecord[]>([
    { label: 'Origem 1 = Φ(0)', n: 1n, vec: {} },
    { label: 'T₂ (×2)', n: 2n, vec: { 2: 1 } },
    { label: 'T₃ (×3) → 6', n: 6n, vec: { 2: 1, 3: 1 } },
    { label: 'T₅ (×5) → 30', n: 30n, vec: { 2: 1, 3: 1, 5: 1 } },
  ]);

  // Transported addition explorer (a ⊕ b)
  const [addA, setAddA] = useState<number>(2);
  const [addB, setAddB] = useState<number>(3);

  const current = trail[trail.length - 1];

  const handleTranslate = (p: number) => {
    const nextVec = applyPrimeTranslation(current.vec, p, 1);
    const nextN = reconstructPhiBigInt(nextVec);
    setTrail((prev) => [
      ...prev.slice(-14),
      { label: `T_${p} (×${p}) → ${nextN.toString()}`, n: nextN, vec: nextVec },
    ]);
  };

  const loadPreset = (kind: '2x2' | '6x5' | '20' | '100' | 'origin') => {
    if (kind === 'origin') {
      setTrail([{ label: 'Origem 1 = Φ(0)', n: 1n, vec: {} }]);
    } else if (kind === '2x2') {
      setTrail([
        { label: 'Origem 1', n: 1n, vec: {} },
        { label: 'T₂ → 2', n: 2n, vec: { 2: 1 } },
        { label: 'T₂² → 4 (2×2)', n: 4n, vec: { 2: 2 } },
      ]);
    } else if (kind === '6x5') {
      setTrail([
        { label: 'Origem 1', n: 1n, vec: {} },
        { label: 'T₂ → 2', n: 2n, vec: { 2: 1 } },
        { label: 'T₃ → 6', n: 6n, vec: { 2: 1, 3: 1 } },
        { label: 'T₅ → 30 (6×5)', n: 30n, vec: { 2: 1, 3: 1, 5: 1 } },
      ]);
    } else if (kind === '20') {
      setTrail([
        { label: 'Origem 1', n: 1n, vec: {} },
        { label: 'T₂ → 2', n: 2n, vec: { 2: 1 } },
        { label: 'T₂ → 4', n: 4n, vec: { 2: 2 } },
        { label: 'T₅ → 20 = 2²·5', n: 20n, vec: { 2: 2, 5: 1 } },
      ]);
    } else if (kind === '100') {
      setTrail([
        { label: 'Origem 1', n: 1n, vec: {} },
        { label: 'T₂² → 4', n: 4n, vec: { 2: 2 } },
        { label: 'T₅ → 20', n: 20n, vec: { 2: 2, 5: 1 } },
        { label: 'T₅ → 100 = 2²·5²', n: 100n, vec: { 2: 2, 5: 2 } },
      ]);
    }
  };

  const updateAxis = (slot: 0 | 1 | 2, val: number) => {
    const next: [number, number, number] = [...axes];
    next[slot] = val;
    setAxes(next);
  };

  // Isometric 3D or 2D projection of (x, y, z)
  const project = (vec: ExponentVector): { sx: number; sy: number; coords: [number, number, number] } => {
    const x = vec[axes[0]] ?? 0;
    const y = vec[axes[1]] ?? 0;
    const z = vec[axes[2]] ?? 0;

    if (mode === '2d') {
      return {
        sx: 85 + x * 62,
        sy: 270 - y * 54,
        coords: [x, y, z],
      };
    }

    const rad = (yawDeg * Math.PI) / 180;
    const cosA = Math.cos(rad);
    const sinA = Math.sin(rad);
    const scale = 46;
    const isoX = (x * cosA - y * sinA) * scale;
    const isoY = (x * sinA + y * cosA) * 0.45 * scale - z * scale * 0.92;
    return {
      sx: 255 + isoX,
      sy: 230 + isoY,
      coords: [x, y, z],
    };
  };

  const hiddenSupport = useMemo(() => {
    const axisSet = new Set(axes);
    return Object.entries(current.vec)
      .map(([p, e]) => [Number(p), e] as const)
      .filter(([p, e]) => e > 0 && !axisSet.has(p))
      .sort((a, b) => a[0] - b[0]);
  }, [current, axes]);

  const allCoords = useMemo(() => {
    const primes = new Set<number>([...axes, ...Object.keys(current.vec).map(Number)]);
    return Array.from(primes)
      .sort((a, b) => a - b)
      .map((p) => ({
        prime: p,
        exp: current.vec[p] ?? 0,
        inProjection: axes.includes(p),
      }));
  }, [current, axes]);

  const additionResult = useMemo(() => {
    const safeA = Math.max(1, Math.min(100000, Math.floor(addA) || 1));
    const safeB = Math.max(1, Math.min(100000, Math.floor(addB) || 1));
    const va = factorize(safeA);
    const vb = factorize(safeB);
    const res = transportedAddition(va, vb);
    return { safeA, safeB, va, vb, ...res };
  }, [addA, addB]);

  const originPt = project({});
  const axisXPt = project({ [axes[0]]: 4 });
  const axisYPt = project({ [axes[1]]: 4 });
  const axisZPt = project({ [axes[2]]: 4 });

  return (
    <div className="prl-viz-card">
      <div style={{ marginBottom: '0.75rem', fontSize: '0.84rem', color: 'var(--prl-text-muted)' }}>
        <strong>Domínio e Limitação:</strong> O monoide comutativo livre <code>ℕ^(ℙ)</code> possui{' '}
        <strong>infinitas dimensões enumeráveis</strong> (um eixo por primo), mas todo inteiro positivo{' '}
        <code>n ∈ ℤ_&gt;0</code> tem <strong>suporte finito</strong>. O gráfico abaixo exibe uma{' '}
        <strong>projeção finita</strong> sobre os eixos escolhidos — nunca o espaço completo.
      </div>

      {/* Presets & Mode */}
      <div className="prl-viz-controls">
        <span style={{ fontSize: '0.82rem', fontWeight: 600 }}>Exemplos:</span>
        <button type="button" className="prl-btn" onClick={() => loadPreset('2x2')}>2 × 2 = 4</button>
        <button type="button" className="prl-btn" onClick={() => loadPreset('6x5')}>6 × 5 = 30</button>
        <button type="button" className="prl-btn" onClick={() => loadPreset('20')}>20 = 2²·5</button>
        <button type="button" className="prl-btn" onClick={() => loadPreset('100')}>100 = 2²·5²</button>
        <button type="button" className="prl-btn" onClick={() => loadPreset('origin')}>Reiniciar em 1</button>

        <span style={{ marginLeft: 'auto', display: 'inline-flex', gap: '0.35rem' }}>
          <button
            type="button"
            className={`prl-btn ${mode === '3d' ? 'prl-btn-primary' : ''}`}
            onClick={() => setMode('3d')}
          >
            Projeção 3D
          </button>
          <button
            type="button"
            className={`prl-btn ${mode === '2d' ? 'prl-btn-primary' : ''}`}
            onClick={() => setMode('2d')}
          >
            Projeção 2D
          </button>
        </span>
      </div>

      {/* Axis Selectors & Prime Translation Operators */}
      <div className="prl-viz-controls">
        <span style={{ fontSize: '0.82rem', fontWeight: 600 }}>Eixos primos:</span>
        {[0, 1, 2].map((slot) => (
          <label key={slot} style={{ fontSize: '0.8rem', display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
            <span>{slot === 0 ? 'e_x' : slot === 1 ? 'e_y' : 'e_z'}:</span>
            <select
              className="prl-input"
              value={axes[slot]}
              onChange={(e) => updateAxis(slot as 0 | 1 | 2, Number(e.target.value))}
            >
              {AXES_OPTIONS.map((p) => (
                <option key={p} value={p}>p = {p}</option>
              ))}
            </select>
          </label>
        ))}

        {mode === '3d' && (
          <label style={{ fontSize: '0.8rem', display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
            <span>Ângulo:</span>
            <input
              type="range"
              min={10}
              max={80}
              value={yawDeg}
              onChange={(e) => setYawDeg(Number(e.target.value))}
            />
          </label>
        )}
      </div>

      {/* Translation Buttons T_p */}
      <div className="prl-viz-controls">
        <span style={{ fontSize: '0.82rem', fontWeight: 600 }}>Aplicar translação T_p(a) = a + e_p:</span>
        {[axes[0], axes[1], axes[2], 7, 11].filter((v, i, arr) => arr.indexOf(v) === i).map((p) => (
          <button key={p} type="button" className="prl-btn" onClick={() => handleTranslate(p)}>
            +e_{p} (×{p})
          </button>
        ))}
      </div>

      {/* SVG Projection */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))', gap: '1rem', alignItems: 'start' }}>
        <div style={{ border: '1px solid var(--prl-border)', borderRadius: '0.55rem', background: 'var(--prl-surface-alt)', overflow: 'hidden' }}>
          <svg width="100%" viewBox="0 0 510 320" role="img" aria-label="Projeção do monoide multiplicativo de expoentes primos">
            <defs>
              <marker id="ms-arrow" markerWidth="8" markerHeight="8" refX="7" refY="3.5" orient="auto">
                <path d="M0,0 L8,3.5 L0,7 Z" fill="#38bdf8" />
              </marker>
            </defs>

            {/* Axes */}
            <line x1={originPt.sx} y1={originPt.sy} x2={axisXPt.sx} y2={axisXPt.sy} stroke="#38bdf8" strokeWidth={1.6} strokeOpacity={0.75} />
            <text x={axisXPt.sx + 6} y={axisXPt.sy + 4} fontSize={11} fontFamily="monospace" fill="#38bdf8">
              e_{axes[0]} (p={axes[0]})
            </text>

            <line x1={originPt.sx} y1={originPt.sy} x2={axisYPt.sx} y2={axisYPt.sy} stroke="#a78bfa" strokeWidth={1.6} strokeOpacity={0.75} />
            <text x={axisYPt.sx - 28} y={axisYPt.sy - 6} fontSize={11} fontFamily="monospace" fill="#a78bfa">
              e_{axes[1]} (p={axes[1]})
            </text>

            {mode === '3d' && (
              <>
                <line x1={originPt.sx} y1={originPt.sy} x2={axisZPt.sx} y2={axisZPt.sy} stroke="#10b981" strokeWidth={1.6} strokeOpacity={0.75} />
                <text x={axisZPt.sx + 6} y={axisZPt.sy + 4} fontSize={11} fontFamily="monospace" fill="#10b981">
                  e_{axes[2]} (p={axes[2]})
                </text>
              </>
            )}

            {/* Origin label */}
            <circle cx={originPt.sx} cy={originPt.sy} r={4.5} fill="#f8fafc" stroke="#64748b" strokeWidth={1.5} />
            <text x={originPt.sx - 18} y={originPt.sy + 18} fontSize={11} fontFamily="monospace" fill="var(--prl-text-muted)">
              1 = (0,0,0)
            </text>

            {/* Translation Trajectory */}
            {trail.map((step, idx) => {
              const pCurr = project(step.vec);
              const isLast = idx === trail.length - 1;
              const prev = idx > 0 ? project(trail[idx - 1].vec) : null;
              return (
                <g key={`${step.n.toString()}-${idx}`}>
                  {prev && (
                    <line
                      x1={prev.sx}
                      y1={prev.sy}
                      x2={pCurr.sx}
                      y2={pCurr.sy}
                      stroke="#38bdf8"
                      strokeWidth={2}
                      markerEnd="url(#ms-arrow)"
                    />
                  )}
                  <circle
                    cx={pCurr.sx}
                    cy={pCurr.sy}
                    r={isLast ? 7 : 4.5}
                    fill={isLast ? '#f59e0b' : '#38bdf8'}
                    stroke="#0f172a"
                    strokeWidth={1.4}
                  />
                  <text
                    x={pCurr.sx + 9}
                    y={pCurr.sy - 6}
                    fontSize={isLast ? 12 : 10}
                    fontWeight={isLast ? 700 : 500}
                    fontFamily="monospace"
                    fill="currentColor"
                  >
                    {step.n.toString()} ({pCurr.coords.join(',')})
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Higher-dimensional Coordinates Table */}
        <div style={{ fontSize: '0.85rem' }}>
          <div>
            <strong>Ponto atual:</strong> <code>n = {current.n.toString()} = {formatFactorization(current.vec)}</code>
          </div>
          {hiddenSupport.length > 0 && (
            <p style={{ color: 'var(--prl-con)', fontSize: '0.8rem', margin: '0.4rem 0' }}>
              Atenção: existem <strong>{hiddenSupport.length}</strong> coordenada(s) não nulas fora dos eixos projetados ({hiddenSupport.map(([p, e]) => `ν_${p}=${e}`).join(', ')}).
            </p>
          )}
          <table className="prl-table">
            <thead>
              <tr>
                <th>Eixo primo p</th>
                <th>Expoente ν_p(n)</th>
                <th>Na projeção?</th>
              </tr>
            </thead>
            <tbody>
              {allCoords.map((row) => (
                <tr key={row.prime}>
                  <td><code>e_{row.prime}</code></td>
                  <td><code>{row.exp}</code></td>
                  <td>{row.inProjection ? 'Sim' : 'Fora da fatia (dimensão extra)'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Transported Addition Explorer (C) */}
      <div style={{ marginTop: '1rem', paddingTop: '0.85rem', borderTop: '1px dashed var(--prl-border)', fontSize: '0.85rem' }}>
        <div className="prl-viz-controls" style={{ marginBottom: '0.45rem' }}>
          <strong>Comparar com Adição Transportada a ⊕ b = v(Φ(a) + Φ(b)):</strong>
          <input
            type="number"
            min={1}
            max={100000}
            className="prl-input"
            style={{ width: '84px' }}
            value={addA}
            onChange={(e) => setAddA(Number(e.target.value))}
          />
          <span>⊕</span>
          <input
            type="number"
            min={1}
            max={100000}
            className="prl-input"
            style={{ width: '84px' }}
            value={addB}
            onChange={(e) => setAddB(Number(e.target.value))}
          />
        </div>
        <div>
          <code>
            v({additionResult.safeA}) ⊕ v({additionResult.safeB}) = v({additionResult.sumInt}) = {formatFactorization(additionResult.vector)}
          </code>
          {' · '}
          <span style={{ color: 'var(--prl-text-muted)' }}>
            Multiplicação usual daria <code>v({additionResult.safeA * additionResult.safeB})</code>.
          </span>
        </div>
        <div style={{ marginTop: '0.3rem', fontSize: '0.8rem' }}>
          Novos primos emergentes fora de supp(a) ∪ supp(b):{' '}
          <strong style={{ color: additionResult.emergentPrimes.length ? 'var(--prl-con)' : 'var(--prl-ok)' }}>
            {additionResult.emergentPrimes.length ? additionResult.emergentPrimes.join(', ') : 'nenhum'}
          </strong>
        </div>
      </div>
    </div>
  );
};
