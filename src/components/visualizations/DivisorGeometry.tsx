import React, { useEffect, useMemo, useState } from 'react';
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
  const [zoom, setZoom] = useState<number>(1);
  const [selectedD, setSelectedD] = useState<number | null>(null);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);

  const safeN = Math.max(1, Math.min(200, Math.floor(nVal) || 1));
  const safeK = Math.max(0, Math.min(6, Math.floor(kVal) || 0));

  useEffect(() => {
    setSelectedD(null);
    setZoom(1);
  }, [safeN]);

  useEffect(() => {
    if (!isFullscreen) return;
    const onKey = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape') setIsFullscreen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isFullscreen]);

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

  // Spacious 1:1 coordinate box inside a 560x500 SVG viewport so circles remain geometrically true
  const svgW = 560;
  const svgH = 500;
  const padL = 54;
  const padR = 36;
  const padT = 26;
  const padB = 46;
  const plotSpan = Math.min(svgW - padL - padR, svgH - padT - padB);
  const originX = padL + Math.round((svgW - padL - padR - plotSpan) / 2);
  const originY = padT + plotSpan;

  const baseMaxCoord = Math.max(safeN + 2, 10);
  const maxCoord = Math.max(Math.sqrt(safeN) * 1.4, baseMaxCoord / zoom);
  const toX = (x: number) => originX + (x / maxCoord) * plotSpan;
  const toY = (y: number) => originY - (y / maxCoord) * plotSpan;
  const toR = (r: number) => (r / maxCoord) * plotSpan;

  const ticks = useMemo(() => {
    const step = Math.max(1, Math.ceil(maxCoord / 5));
    const vals: number[] = [];
    for (let v = step; v <= maxCoord + 1e-6; v += step) {
      vals.push(Math.round(v));
    }
    return vals;
  }, [maxCoord]);

  const hyperbolaPath = useMemo(() => {
    const pts: string[] = [];
    const xMin = Math.max(0.15, safeN / maxCoord);
    const steps = 120;
    for (let i = 0; i <= steps; i++) {
      const x = xMin + ((maxCoord - xMin) * i) / steps;
      const y = safeN / x;
      if (y <= maxCoord) {
        pts.push(`${pts.length === 0 ? 'M' : 'L'} ${toX(x).toFixed(1)} ${toY(y).toFixed(1)}`);
      }
    }
    return pts.join(' ');
  }, [safeN, maxCoord]);

  const activeRow =
    data.rows.find((r) => r.d === selectedD) ?? data.rows[data.rows.length - 1] ?? null;

  const presets = [1, 6, 7, 12, 25, 36, 100];
  const orderButtons = [0, 1, 2, 3, 4, 5, 6];
  const zoomPresets = [1, 1.5, 2.5, 4];

  return (
    <div className={`prl-viz-card not-content ${isFullscreen ? 'prl-viz-stage-fullscreen' : ''}`}>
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
          <span style={{ fontSize: '0.84rem', fontWeight: 700 }}>Ordem k:</span>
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
          gridTemplateColumns: 'repeat(auto-fit, minmax(195px, 1fr))',
          gap: '0.7rem',
          marginBottom: '1rem',
        }}
      >
        <div className="prl-stat-card" style={{ padding: '0.75rem 0.9rem' }}>
          <div className="prl-stat-label">Momento geométrico M_{safeK}({safeN})</div>
          <div className="prl-stat-value" style={{ fontSize: '1.15rem', color: 'var(--prl-def)' }}>
            {formatBigIntReadable(data.total)}
          </div>
          <div style={{ fontSize: '0.74rem', color: 'var(--prl-text-muted)', marginTop: '0.18rem' }}>
            Fórmula THM-0006: {data.formulaExactMatch ? '✓ exata (BigInt)' : '✗ divergência'}
          </div>
        </div>

        <div className="prl-stat-card" style={{ padding: '0.75rem 0.9rem' }}>
          <div className="prl-stat-label">Excesso G_{safeK}({safeN}) = M_{safeK} − (1+n²)^{safeK}</div>
          <div
            className="prl-stat-value"
            style={{
              fontSize: '1.15rem',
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
          <div style={{ fontSize: '0.74rem', color: 'var(--prl-text-muted)', marginTop: '0.18rem' }}>
            {safeN === 1
              ? 'Fronteira n=1: G_k(1)=0 (1 não é primo)'
              : data.prime
                ? 'G_k(n) = 0 ⇔ n primo (THM-0008)'
                : `Composto: G_k ≥ (2n)^k = ${formatBigIntReadable(data.compositeLowerBound)}`}
          </div>
        </div>

        <div className="prl-stat-card" style={{ padding: '0.75rem 0.9rem' }}>
          <div className="prl-stat-label">Circunferências & Contagem</div>
          <div className="prl-stat-value" style={{ fontSize: '1.15rem' }}>
            c({safeN}) = {data.c}
          </div>
          <div style={{ fontSize: '0.74rem', color: 'var(--prl-text-muted)', marginTop: '0.18rem' }}>
            τ({safeN}) = {data.tau} · I_□({safeN}) = {data.sq ? '1 (quadrado)' : '0'} · ⌊1/c⌋ = {data.f}
          </div>
        </div>
      </div>

      {/* Primary full-width spacious geometry viewport */}
      <div
        style={{
          border: '1px solid var(--prl-border)',
          borderRadius: '0.7rem',
          background: 'var(--prl-surface-alt)',
          padding: '0.75rem 0.85rem',
          marginBottom: '1rem',
        }}
      >
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '0.5rem',
            marginBottom: '0.55rem',
          }}
        >
          <div style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--prl-text-soft)' }}>
            Hipérbole xy = {safeN} e {data.c} circunferência(s) concêntrica(s) x² + y² = d² + (n/d)²
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem', alignItems: 'center' }}>
            <span style={{ fontSize: '0.75rem', color: 'var(--prl-text-muted)' }}>Zoom:</span>
            {zoomPresets.map((z) => (
              <button
                key={z}
                type="button"
                className={`prl-btn ${zoom === z ? 'prl-btn-primary' : ''}`}
                style={{ padding: '0.24rem 0.55rem', fontSize: '0.75rem' }}
                onClick={() => setZoom(z)}
              >
                {z}×
              </button>
            ))}
            <button
              type="button"
              className="prl-btn"
              style={{ padding: '0.24rem 0.6rem', fontSize: '0.75rem' }}
              onClick={() => setIsFullscreen((prev) => !prev)}
              aria-pressed={isFullscreen}
            >
              {isFullscreen ? 'Fechar tela cheia' : 'Expandir'}
            </button>
          </div>
        </div>

        <svg
          viewBox={`0 0 ${svgW} ${svgH}`}
          style={{
            width: '100%',
            maxWidth: isFullscreen ? '780px' : '640px',
            height: 'auto',
            display: 'block',
            margin: '0 auto',
          }}
          role="img"
          aria-label={`Hipérbole xy=${safeN} e ${data.c} circunferências concêntricas dos divisores`}
        >
          <defs>
            <clipPath id={`prl-div-clip-${safeN}`}>
              <rect x={originX} y={padT} width={plotSpan} height={plotSpan} />
            </clipPath>
          </defs>

          {/* Subtle coordinate grid */}
          {ticks.map((t) => (
            <g key={`grid-${t}`}>
              <line
                x1={toX(t)}
                y1={padT}
                x2={toX(t)}
                y2={originY}
                stroke="rgba(148,163,184,0.14)"
                strokeDasharray="3 4"
              />
              <line
                x1={originX}
                y1={toY(t)}
                x2={originX + plotSpan}
                y2={toY(t)}
                stroke="rgba(148,163,184,0.14)"
                strokeDasharray="3 4"
              />
              <text
                x={toX(t)}
                y={originY + 16}
                textAnchor="middle"
                fontSize={10}
                fill="var(--prl-text-muted)"
              >
                {t}
              </text>
              <text
                x={originX - 8}
                y={toY(t) + 4}
                textAnchor="end"
                fontSize={10}
                fill="var(--prl-text-muted)"
              >
                {t}
              </text>
            </g>
          ))}

          {/* Axes */}
          <line x1={originX} y1={originY} x2={originX + plotSpan} y2={originY} stroke="#64748b" strokeWidth={1.4} />
          <line x1={originX} y1={originY} x2={originX} y2={padT} stroke="#64748b" strokeWidth={1.4} />

          {/* Axis labels */}
          <text
            x={originX + plotSpan / 2}
            y={svgH - 8}
            textAnchor="middle"
            fontSize={11}
            fill="var(--prl-text-muted)"
          >
            Divisor d (eixo x)
          </text>
          <text
            x={16}
            y={padT + plotSpan / 2}
            textAnchor="middle"
            fontSize={11}
            fill="var(--prl-text-muted)"
            transform={`rotate(-90, 16, ${padT + plotSpan / 2})`}
          >
            Quociente n/d (eixo y)
          </text>

          <g clipPath={`url(#prl-div-clip-${safeN})`}>
            {/* Symmetry line y = x */}
            <line
              x1={toX(0)}
              y1={toY(0)}
              x2={toX(maxCoord)}
              y2={toY(maxCoord)}
              stroke="#475569"
              strokeDasharray="5 5"
              strokeWidth={1.1}
            />

            {/* Concentric divisor quarter-circles x^2 + y^2 = d^2 + (n/d)^2 */}
            {data.rows.map((pair) => {
              const r = Math.sqrt(pair.radiusSq);
              const rPx = toR(r);
              const isSelected = activeRow?.d === pair.d;
              const strokeColor = pair.isTrivial
                ? '#f59e0b'
                : pair.isDiagonal
                  ? '#ec4899'
                  : '#38bdf8';
              return (
                <circle
                  key={`c-${pair.d}`}
                  cx={toX(0)}
                  cy={toY(0)}
                  r={rPx}
                  fill="none"
                  stroke={strokeColor}
                  strokeOpacity={isSelected ? 0.95 : 0.55}
                  strokeWidth={isSelected ? 2.6 : pair.isTrivial ? 1.8 : 1.5}
                />
              );
            })}

            {/* Hyperbola xy = n */}
            <path d={hyperbolaPath} fill="none" stroke="#10b981" strokeWidth={2.4} />

            {/* Integer divisor lattice intersections (d, n/d) and symmetric (n/d, d) */}
            {data.rows.map((pair) => {
              const isSelected = activeRow?.d === pair.d;
              const px = toX(pair.d);
              const py = toY(pair.q);
              const inView = pair.d <= maxCoord && pair.q <= maxCoord;
              if (!inView) return null;
              const color = pair.isTrivial
                ? '#f59e0b'
                : pair.isDiagonal
                  ? '#ec4899'
                  : '#38bdf8';
              return (
                <g
                  key={`pt-${pair.d}`}
                  role="button"
                  tabIndex={0}
                  aria-label={`Selecionar par divisor (${pair.d}, ${pair.q}) com raio quadrado ${pair.radiusSqBig.toString()}`}
                  style={{ cursor: 'pointer' }}
                  onClick={() => setSelectedD(pair.d)}
                  onKeyDown={(ev) => {
                    if (ev.key === 'Enter' || ev.key === ' ') {
                      ev.preventDefault();
                      setSelectedD(pair.d);
                    }
                  }}
                >
                  {!pair.isDiagonal && pair.q <= maxCoord && (
                    <circle
                      cx={toX(pair.q)}
                      cy={toY(pair.d)}
                      r={isSelected ? 5 : 3.8}
                      fill="#94a3b8"
                      fillOpacity={isSelected ? 0.95 : 0.65}
                      stroke="#0f172a"
                      strokeWidth={1}
                    />
                  )}
                  <circle
                    cx={px}
                    cy={py}
                    r={isSelected ? 7.2 : pair.isDiagonal ? 5.6 : 5}
                    fill={color}
                    stroke="#0f172a"
                    strokeWidth={isSelected ? 2 : 1.3}
                  />
                  <text
                    x={Math.min(px + 9, originX + plotSpan - 54)}
                    y={Math.max(py - 7, padT + 14)}
                    fontSize={isSelected ? 11.5 : 10.5}
                    fontWeight={isSelected ? 700 : 500}
                    fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
                    fill="var(--prl-text-soft)"
                  >
                    ({pair.d},{pair.q})
                  </text>
                </g>
              );
            })}
          </g>
        </svg>

        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '0.65rem',
            fontSize: '0.76rem',
            color: 'var(--prl-text-muted)',
            marginTop: '0.5rem',
            paddingTop: '0.45rem',
            borderTop: '1px solid var(--prl-border-subtle)',
          }}
        >
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
            <span><strong style={{ color: '#f59e0b' }}>●</strong> Par trivial (1, n)</span>
            <span><strong style={{ color: '#38bdf8' }}>●</strong> Pares internos (d, n/d)</span>
            <span><strong style={{ color: '#ec4899' }}>●</strong> Diagonal (√n, √n)</span>
            <span><strong style={{ color: '#10b981' }}>━</strong> Hipérbole xy = n</span>
          </div>
          {activeRow && (
            <span>
              Par ativo: <code>({activeRow.d}, {activeRow.q})</code> ·{' '}
              <code>q = {activeRow.radiusSqBig.toString()}</code> ·{' '}
              <code>t = {activeRow.hyperbolicT.toFixed(3)}</code>
            </span>
          )}
        </div>
      </div>

      {/* Full-width scrollable Exact Contributions Table & Moment Sequence */}
      <div style={{ fontSize: '0.84rem', display: 'grid', gap: '0.9rem' }}>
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
              {data.rows.map((row) => {
                const isSelected = activeRow?.d === row.d;
                return (
                  <tr
                    key={row.d}
                    onClick={() => setSelectedD(row.d)}
                    style={{
                      cursor: 'pointer',
                      background: isSelected ? 'rgba(59, 130, 246, 0.12)' : undefined,
                    }}
                  >
                    <td>
                      <code>({row.d}, {row.q})</code>
                      {row.isTrivial && (
                        <span style={{ marginLeft: '0.35rem', fontSize: '0.7rem', color: 'var(--prl-con)' }}>
                          trivial
                        </span>
                      )}
                      {row.isDiagonal && !row.isTrivial && (
                        <span style={{ marginLeft: '0.35rem', fontSize: '0.7rem', color: 'var(--prl-opn)' }}>
                          diag
                        </span>
                      )}
                    </td>
                    <td><code>{row.radiusSqBig.toString()}</code></td>
                    <td><code>{formatBigIntReadable(row.contribution)}</code></td>
                    <td><code>{row.sharePct.toFixed(2)}%</code></td>
                    <td><code>{row.hyperbolicT.toFixed(3)}</code></td>
                    <td><code>({row.k}, {row.h})</code></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div
          style={{
            padding: '0.8rem 0.95rem',
            borderRadius: '0.65rem',
            border: '1px solid var(--prl-border)',
            background: 'var(--prl-surface-alt)',
            display: 'grid',
            gap: '0.55rem',
          }}
        >
          <div
            style={{
              fontSize: '0.76rem',
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: '0.05em',
              color: 'var(--prl-text-muted)',
            }}
          >
            Sequência de Momentos Resultantes M_0({safeN}) … M_{Math.max(safeK, 3)}({safeN})
          </div>
          <div className="prl-chip-list">
            {data.momentSeq.map((m) => (
              <span
                key={m.order}
                className="prl-chip"
                style={
                  m.order === safeK
                    ? { borderColor: 'var(--sl-color-accent)', fontWeight: 700 }
                    : undefined
                }
              >
                M_{m.order} = {formatBigIntReadable(m.value)}
              </span>
            ))}
          </div>

          <div style={{ fontSize: '0.78rem', color: 'var(--prl-text-muted)', marginTop: '0.15rem' }}>
            <strong>Identidades de Newton (LEM-0007):</strong> polinômio mônico de grau c = {data.c} com
            coeficientes elementares{' '}
            <code>e = [{data.newtonE.map((v) => formatBigIntReadable(v)).join(', ')}]</code> cujas raízes são
            exatamente os raios quadrados <code>q</code> (e <code>n = √(q_max − 1)</code>).
          </div>
        </div>
      </div>

      <p style={{ margin: '0.85rem 0 0 0', fontSize: '0.78rem', color: 'var(--prl-text-muted)' }}>
        <strong>Domínio &amp; transparência:</strong> Cálculos exatos em <code>BigInt</code> para 1 ≤ n ≤ 200 e
        0 ≤ k ≤ 6; peso percentual e parâmetro hiperbólico t = ln(b/a) exibidos com arredondamento decimal apenas
        para leitura. Verificação finita não substitui demonstração.
      </p>
    </div>
  );
};
