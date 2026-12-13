import React, { useMemo, useState } from 'react';
import {
  cFunction,
  divisorMomentBigInt,
  divisorMomentContributions,
  divisorMomentFormulaBigInt,
  floorInvC,
  isPerfectSquare,
  isPrime,
  newtonElementarySymmetricBigInt,
  tauCount,
} from '../../lib/math';

function formatBigIntReadable(v: bigint): string {
  const s = v.toString();
  if (s.length <= 15) {
    return s.replace(/\B(?=(\d{3})+(?!\d))/g, '\u202F');
  }
  return `${s.slice(0, 6)}…${s.slice(-4)} (${s.length} dígitos)`;
}

export const DivisorGeometry: React.FC<{
  initialN?: number;
  initialK?: number;
}> = ({ initialN = 12, initialK = 2 }) => {
  const [nVal, setNVal] = useState<number>(initialN);
  const [kVal, setKVal] = useState<number>(initialK);

  const safeN = Math.max(1, Math.min(200, Math.floor(nVal) || 1));
  const safeK = Math.max(0, Math.min(6, Math.floor(kVal) || 0));

  const data = useMemo(() => {
    const momentData = divisorMomentContributions(safeN, safeK);
    const formulaCheck = divisorMomentFormulaBigInt(safeN, safeK);
    const tau = tauCount(safeN);
    const c = cFunction(safeN);
    const f = floorInvC(safeN);
    const prime = isPrime(safeN);
    const sq = isPerfectSquare(safeN);
    const seqMax = Math.max(safeK, 3);
    const momentSeq = Array.from({ length: seqMax + 1 }, (_, order) => ({
      order,
      value: divisorMomentBigInt(safeN, order),
    }));
    const moments1ToC = Array.from({ length: c }, (_, idx) =>
      divisorMomentBigInt(safeN, idx + 1)
    );
    const newtonE = newtonElementarySymmetricBigInt(moments1ToC);
    return {
      ...momentData,
      formulaCheck,
      formulaExactMatch: formulaCheck === momentData.total,
      tau,
      c,
      f,
      prime,
      sq,
      momentSeq,
      newtonE,
    };
  }, [safeN, safeK]);

  const maxCoord = Math.max(safeN + 2, 10);
  const size = 340;
  const pad = 34;
  const span = size - pad * 2;
  const toX = (x: number) => pad + (x / maxCoord) * span;
  const toY = (y: number) => size - pad - (y / maxCoord) * span;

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

  const presets = [1, 6, 7, 12, 25, 36, 100];
  const orderButtons = [0, 1, 2, 3, 4, 5, 6];

  return (
    <div className="prl-viz-card not-content">
      <div className="prl-viz-controls" style={{ justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem', alignItems: 'center' }}>
          <label htmlFor="prl-div-n" style={{ fontSize: '0.84rem', fontWeight: 700 }}>
            Inteiro n (1–200):
          </label>
          <input
            id="prl-div-n"
            type="number"
            min={1}
            max={200}
            className="prl-input"
            style={{ width: '82px' }}
            value={safeN}
            onChange={(e) => setNVal(Number(e.target.value))}
          />
          {presets.map((p) => (
            <button
              key={p}
              type="button"
              className={`prl-btn ${safeN === p ? 'prl-btn-primary' : ''}`}
              onClick={() => setNVal(p)}
            >
              n={p}
            </button>
          ))}
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', alignItems: 'center' }}>
          <span style={{ fontSize: '0.84rem', fontWeight: 700 }}>Ordem do momento k:</span>
          {orderButtons.map((ord) => (
            <button
              key={ord}
              type="button"
              className={`prl-btn ${safeK === ord ? 'prl-btn-primary' : ''}`}
              onClick={() => setKVal(ord)}
            >
              k={ord}
            </button>
          ))}
        </div>
      </div>

      {/* Live exact summary ribbon */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(175px, 1fr))',
          gap: '0.65rem',
          marginBottom: '1rem',
        }}
      >
        <div className="prl-stat-card" style={{ padding: '0.7rem 0.85rem' }}>
          <div className="prl-stat-label">Momento geométrico M_{safeK}({safeN})</div>
          <div className="prl-stat-value" style={{ fontSize: '1.12rem', color: 'var(--prl-def)' }}>
            {formatBigIntReadable(data.total)}
          </div>
          <div style={{ fontSize: '0.73rem', color: 'var(--prl-text-muted)', marginTop: '0.15rem' }}>
            Fórmula THM-0006: {data.formulaExactMatch ? '✓ exata (BigInt)' : '✗ divergência'}
          </div>
        </div>

        <div className="prl-stat-card" style={{ padding: '0.7rem 0.85rem' }}>
          <div className="prl-stat-label">Excesso G_{safeK}({safeN}) = M_{safeK} − (1+n²)^{safeK}</div>
          <div
            className="prl-stat-value"
            style={{
              fontSize: '1.12rem',
              color:
                safeN === 1
                  ? 'var(--prl-con)'
                  : data.excess === 0n
                    ? 'var(--prl-ok)'
                    : 'var(--prl-qst)',
            }}
          >
            {formatBigIntReadable(data.excess)}
          </div>
          <div style={{ fontSize: '0.73rem', color: 'var(--prl-text-muted)', marginTop: '0.15rem' }}>
            {safeN === 1
              ? 'Fronteira n=1: G_k(1)=0 (1 não é primo)'
              : data.prime
                ? 'G_k(n) = 0 ⇔ n primo (THM-0008)'
                : `Composto: G_k ≥ (2n)^k = ${formatBigIntReadable(data.compositeLowerBound)}`}
          </div>
        </div>

        <div className="prl-stat-card" style={{ padding: '0.7rem 0.85rem' }}>
          <div className="prl-stat-label">Circunferências & Contagem</div>
          <div className="prl-stat-value" style={{ fontSize: '1.12rem' }}>
            c({safeN}) = {data.c}
          </div>
          <div style={{ fontSize: '0.73rem', color: 'var(--prl-text-muted)', marginTop: '0.15rem' }}>
            τ({safeN}) = {data.tau} · I_□({safeN}) = {data.sq ? '1 (quadrado)' : '0'} · ⌊1/c⌋ = {data.f}
          </div>
        </div>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))',
          gap: '1rem',
          alignItems: 'start',
        }}
      >
        {/* SVG Hyperbola + Concentric Circles */}
        <div
          style={{
            border: '1px solid var(--prl-border)',
            borderRadius: '0.6rem',
            background: 'var(--prl-surface-alt)',
            overflow: 'hidden',
            padding: '0.4rem',
          }}
        >
          <svg
            width="100%"
            viewBox={`0 0 ${size} ${size}`}
            role="img"
            aria-label={`Hipérbole xy=${safeN} e ${data.c} circunferências concêntricas dos divisores`}
          >
            {/* Axes */}
            <line x1={pad} y1={size - pad} x2={size - pad} y2={size - pad} stroke="#64748b" strokeWidth={1.2} />
            <line x1={pad} y1={size - pad} x2={pad} y2={pad} stroke="#64748b" strokeWidth={1.2} />
            {/* Symmetry line y = x */}
            <line
              x1={toX(0)}
              y1={toY(0)}
              x2={toX(maxCoord)}
              y2={toY(maxCoord)}
              stroke="#475569"
              strokeDasharray="4 4"
              strokeWidth={1}
            />

            {/* Concentric divisor circles x^2 + y^2 = d^2 + (n/d)^2 */}
            {data.rows.map((pair) => {
              const r = Math.sqrt(pair.radiusSq);
              const rPx = (r / maxCoord) * span;
              const strokeColor = pair.isTrivial
                ? '#f59e0b'
                : pair.isDiagonal
                  ? '#ec4899'
                  : '#38bdf8';
              const strokeWidth = pair.isTrivial ? 1.8 : 1.5;
              return (
                <circle
                  key={`c-${pair.d}`}
                  cx={toX(0)}
                  cy={toY(0)}
                  r={rPx}
                  fill="none"
                  stroke={strokeColor}
                  strokeOpacity={0.62}
                  strokeWidth={strokeWidth}
                />
              );
            })}

            {/* Hyperbola xy = n */}
            <path d={hyperbolaPath} fill="none" stroke="#10b981" strokeWidth={2.2} />

            {/* Integer divisor lattice intersections (d, n/d) and symmetric (n/d, d) */}
            {data.rows.map((pair) => (
              <g key={`pt-${pair.d}`}>
                <circle
                  cx={toX(pair.d)}
                  cy={toY(pair.q)}
                  r={pair.isDiagonal ? 5.2 : 4.5}
                  fill={pair.isTrivial ? '#f59e0b' : pair.isDiagonal ? '#ec4899' : '#38bdf8'}
                  stroke="#0f172a"
                  strokeWidth={1.2}
                />
                <text
                  x={toX(pair.d) + 6}
                  y={toY(pair.q) - 4}
                  fontSize={9.5}
                  fontFamily="monospace"
                  fill="currentColor"
                >
                  ({pair.d},{pair.q})
                </text>
                {!pair.isDiagonal && (
                  <circle
                    cx={toX(pair.q)}
                    cy={toY(pair.d)}
                    r={3.5}
                    fill="#94a3b8"
                    stroke="#0f172a"
                    strokeWidth={0.9}
                  />
                )}
              </g>
            ))}
          </svg>
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: '0.65rem',
              fontSize: '0.73rem',
              color: 'var(--prl-text-muted)',
              padding: '0.25rem 0.5rem 0.35rem',
            }}
          >
            <span><strong style={{ color: '#f59e0b' }}>●</strong> Par trivial (1, n)</span>
            <span><strong style={{ color: '#38bdf8' }}>●</strong> Pares internos (d, n/d)</span>
            <span><strong style={{ color: '#ec4899' }}>●</strong> Diagonal (√n, √n)</span>
            <span><strong style={{ color: '#10b981' }}>━</strong> Hipérbole xy = n</span>
          </div>
        </div>

        {/* Exact Contributions Table & Moment Sequence */}
        <div style={{ fontSize: '0.84rem', display: 'grid', gap: '0.85rem' }}>
          <div style={{ overflowX: 'auto' }}>
            <table className="prl-table" style={{ marginTop: 0 }}>
              <thead>
                <tr>
                  <th>Par (d, n/d)</th>
                  <th>q = R²</th>
                  <th>Contribuição q^{safeK}</th>
                  <th>Peso %</th>
                  <th>t = ln(b/a)</th>
                  <th>(k, h)</th>
                </tr>
              </thead>
              <tbody>
                {data.rows.map((row) => (
                  <tr key={row.d}>
                    <td>
                      <code>({row.d}, {row.q})</code>
                      {row.isTrivial && <span style={{ marginLeft: '0.3rem', fontSize: '0.7rem', color: 'var(--prl-con)' }}>trivial</span>}
                      {row.isDiagonal && !row.isTrivial && <span style={{ marginLeft: '0.3rem', fontSize: '0.7rem', color: 'var(--prl-opn)' }}>diag</span>}
                    </td>
                    <td><code>{row.radiusSqBig.toString()}</code></td>
                    <td><code>{formatBigIntReadable(row.contribution)}</code></td>
                    <td><code>{row.sharePct.toFixed(2)}%</code></td>
                    <td><code>{row.hyperbolicT.toFixed(3)}</code></td>
                    <td><code>({row.k}, {row.h})</code></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div
            style={{
              padding: '0.75rem 0.9rem',
              borderRadius: '0.6rem',
              border: '1px solid var(--prl-border)',
              background: 'var(--prl-surface-alt)',
              display: 'grid',
              gap: '0.5rem',
            }}
          >
            <div style={{ fontSize: '0.76rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--prl-text-muted)' }}>
              Sequência de Momentos Resultantes M_0({safeN}) … M_{Math.max(safeK, 3)}({safeN})
            </div>
            <div className="prl-chip-list">
              {data.momentSeq.map((m) => (
                <span
                  key={m.order}
                  className="prl-chip"
                  style={m.order === safeK ? { borderColor: 'var(--sl-color-accent)', fontWeight: 700 } : undefined}
                >
                  M_{m.order} = {formatBigIntReadable(m.value)}
                </span>
              ))}
            </div>

            <div style={{ fontSize: '0.76rem', color: 'var(--prl-text-muted)', marginTop: '0.2rem' }}>
              <strong>Identidades de Newton (LEM-0007):</strong> polinômio mônico de grau c = {data.c} com coeficientes elementares{' '}
              <code>
                e = [{data.newtonE.map((v) => formatBigIntReadable(v)).join(', ')}]
              </code>{' '}
              cujas raízes são exatamente os raios quadrados <code>q</code> (e <code>n = √(q_max − 1)</code>).
            </div>
          </div>
        </div>
      </div>

      <p style={{ margin: '0.85rem 0 0 0', fontSize: '0.77rem', color: 'var(--prl-text-muted)' }}>
        <strong>Domínio & transparência:</strong> Cálculos exatos em <code>BigInt</code> para 1 ≤ n ≤ 200 e 0 ≤ k ≤ 6; peso percentual e parâmetro hiperbólico t = ln(b/a) exibidos com arredondamento decimal apenas para leitura. Verificação finita não substitui demonstração.
      </p>
    </div>
  );
};
