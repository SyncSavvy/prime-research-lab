import { useMemo, useState } from 'react';
import {
  computeTruncatedSpectralTraces,
  decomposeCanonicalGcd,
  getSpectralLevel,
  type SpectralLevelSummary,
} from '../../lib/spectral';

type SectorView = 'sym' | 'primitive' | 'full';

export interface SpectralExplorerProps {
  initialN?: number;
  initialMaxN?: number;
  initialK?: number;
}

export function SpectralExplorer({
  initialN = 12,
  initialMaxN = 24,
  initialK = 1,
}: SpectralExplorerProps) {
  const [nMax, setNMax] = useState<number>(Math.min(48, Math.max(8, initialMaxN)));
  const [selectedN, setSelectedN] = useState<number>(Math.min(initialMaxN, Math.max(1, initialN)));
  const [orderK, setOrderK] = useState<number>(Math.min(3, Math.max(0, initialK)));
  const [sector, setSector] = useState<SectorView>('sym');
  const [sParam, setSParam] = useState<number>(Math.max(3.5, 2 * initialK + 2));

  const effectiveN = Math.min(nMax, Math.max(1, selectedN));
  const minS = 2 * orderK + 1.5;
  const effectiveS = Math.max(minS, sParam);

  const levels: SpectralLevelSummary[] = useMemo(() => {
    const out: SpectralLevelSummary[] = [];
    for (let n = 1; n <= nMax; n++) {
      out.push(getSpectralLevel(n, orderK));
    }
    return out;
  }, [nMax, orderK]);

  const current = levels[effectiveN - 1] ?? getSpectralLevel(effectiveN, orderK);

  const decomp = useMemo(
    () => decomposeCanonicalGcd(effectiveN, orderK),
    [effectiveN, orderK]
  );

  const traces = useMemo(
    () => computeTruncatedSpectralTraces(nMax, effectiveS, orderK),
    [nMax, effectiveS, orderK]
  );

  // SVG 1: Energy spectrum E_n = ln(n) with multiplicities
  const specW = 460;
  const specH = 290;
  const padL = 42;
  const padR = 16;
  const padT = 22;
  const padB = 38;
  const maxEnergy = Math.max(Math.log(nMax), 1);
  const maxMult = useMemo(() => {
    let m = 1;
    for (const lvl of levels) {
      const val = sector === 'full' ? lvl.tau : sector === 'primitive' ? lvl.cStar : lvl.c;
      if (val > m) m = val;
    }
    return m;
  }, [levels, sector]);

  const mapXSpec = (energy: number) =>
    padL + (energy / maxEnergy) * (specW - padL - padR);
  const mapYSpec = (mult: number) =>
    specH - padB - (mult / Math.max(maxMult, 1)) * (specH - padT - padB);

  // SVG 2: Hyperbola xy = n and R-eigenvalue circles a^2 + b^2 for selectedN
  const geoSize = 290;
  const geoPad = 28;
  const maxCoord = Math.max(effectiveN + 0.8, 3.2);
  const scaleGeo = (v: number) => geoPad + (v / maxCoord) * (geoSize - 2 * geoPad);
  const scaleGeoY = (v: number) => geoSize - geoPad - (v / maxCoord) * (geoSize - 2 * geoPad);
  const scaleGeoR = (r: number) => (r / maxCoord) * (geoSize - 2 * geoPad);

  const hyperbolaPath = useMemo(() => {
    const pts: string[] = [];
    const steps = 90;
    const xStart = Math.max(effectiveN / maxCoord, 0.2);
    const xEnd = maxCoord;
    for (let i = 0; i <= steps; i++) {
      const x = xStart + (i / steps) * (xEnd - xStart);
      const y = effectiveN / x;
      if (y <= maxCoord) {
        pts.push(`${pts.length === 0 ? 'M' : 'L'}${scaleGeo(x).toFixed(1)},${scaleGeoY(y).toFixed(1)}`);
      }
    }
    return pts.join(' ');
  }, [effectiveN, maxCoord]);

  const handleOrderChange = (newK: number) => {
    setOrderK(newK);
    if (sParam < 2 * newK + 1.5) {
      setSParam(2 * newK + 2);
    }
  };

  return (
    <div className="prl-viz-card not-content">
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '0.6rem',
          marginBottom: '0.85rem',
        }}
      >
        <div>
          <span className="prl-id-badge">INV-0005 · Espectro Aritmético</span>
          <strong style={{ marginLeft: '0.55rem', fontSize: '0.98rem' }}>
            Níveis de Energia Eₙ = ln(n), Multiplicidades e Circunferências de R
          </strong>
        </div>
        <span className="prl-pill prl-pill-warn">
          <span className="prl-pill-dot" aria-hidden="true" />
          Espectro {'{ln n}'} ≠ Hilbert–Pólya
        </span>
      </div>

      <div className="prl-viz-controls">
        <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.82rem' }}>
          <span>Corte N:</span>
          <input
            type="range"
            min={8}
            max={48}
            value={nMax}
            onChange={(e) => {
              const v = Number(e.target.value);
              setNMax(v);
              if (selectedN > v) setSelectedN(v);
            }}
            aria-label="Corte espectral N"
          />
          <code style={{ minWidth: '1.8rem' }}>{nMax}</code>
        </label>

        <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.82rem' }}>
          <span>Nível n:</span>
          <input
            className="prl-input"
            type="number"
            min={1}
            max={nMax}
            value={effectiveN}
            onChange={(e) => {
              const v = Number(e.target.value);
              if (Number.isInteger(v) && v >= 1 && v <= nMax) setSelectedN(v);
            }}
            style={{ width: '4.2rem' }}
            aria-label="Nível de energia n"
          />
        </label>

        <div style={{ display: 'inline-flex', gap: '0.3rem', flexWrap: 'wrap' }}>
          {[1, 4, 6, 12, 16, 24, 36].filter((v) => v <= nMax).map((preset) => (
            <button
              key={preset}
              type="button"
              className={`prl-btn ${effectiveN === preset ? 'prl-btn-primary' : ''}`}
              onClick={() => setSelectedN(preset)}
            >
              n={preset}
            </button>
          ))}
        </div>

        <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.82rem' }}>
          <span>Setor:</span>
          <select
            className="prl-input"
            value={sector}
            onChange={(e) => setSector(e.target.value as SectorView)}
            aria-label="Setor espectral"
          >
            <option value="sym">Simétrico K_sim: c(n)</option>
            <option value="primitive">Primitivo K_sim*: c*(n)</option>
            <option value="full">Tensorial K: τ(n)</option>
          </select>
        </label>

        <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.82rem' }}>
          <span>Ordem k de Rᵏ:</span>
          <select
            className="prl-input"
            value={orderK}
            onChange={(e) => handleOrderChange(Number(e.target.value))}
            aria-label="Ordem k do operador geométrico R"
          >
            {[0, 1, 2, 3].map((k) => (
              <option key={k} value={k}>
                k = {k}
              </option>
            ))}
          </select>
        </label>

        <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.82rem' }}>
          <span>s (&gt; {2 * orderK + 1}):</span>
          <input
            type="range"
            min={minS}
            max={2 * orderK + 5}
            step={0.5}
            value={effectiveS}
            onChange={(e) => setSParam(Number(e.target.value))}
            aria-label="Parâmetro espectral real s"
          />
          <code>{effectiveS.toFixed(1)}</code>
        </label>
      </div>

      {/* Dual synchronized SVG panels */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
          gap: '1rem',
          alignItems: 'start',
          marginBottom: '1rem',
        }}
      >
        {/* Panel 1: Energy spectrum */}
        <div
          style={{
            border: '1px solid var(--prl-border)',
            borderRadius: '0.65rem',
            padding: '0.75rem',
            background: 'var(--prl-surface-alt)',
          }}
        >
          <div style={{ fontSize: '0.78rem', fontWeight: 700, marginBottom: '0.4rem', color: 'var(--prl-text-soft)' }}>
            Espectro Eₙ = ln(n) (clique em qualquer linha para inspecionar)
          </div>
          <svg
            viewBox={`0 0 ${specW} ${specH}`}
            style={{ width: '100%', height: 'auto', display: 'block' }}
            role="img"
            aria-label={`Espectro aritmético de níveis ln(n) para n de 1 até ${nMax}`}
          >
            {/* Grid horizontal lines */}
            {Array.from({ length: maxMult + 1 }, (_, m) => (
              <g key={m}>
                <line
                  x1={padL}
                  y1={mapYSpec(m)}
                  x2={specW - padR}
                  y2={mapYSpec(m)}
                  stroke="rgba(148,163,184,0.18)"
                  strokeDasharray={m === 0 ? undefined : '3,3'}
                />
                <text
                  x={padL - 8}
                  y={mapYSpec(m) + 4}
                  textAnchor="end"
                  fontSize="10"
                  fill="var(--prl-text-muted)"
                >
                  {m}
                </text>
              </g>
            ))}

            {/* Axes */}
            <line x1={padL} y1={padT} x2={padL} y2={specH - padB} stroke="var(--prl-border)" />
            <line x1={padL} y1={specH - padB} x2={specW - padR} y2={specH - padB} stroke="var(--prl-border)" />

            {/* Energy level stems */}
            {levels.map((lvl) => {
              const x = mapXSpec(lvl.energyLnN);
              const totalVal =
                sector === 'full' ? lvl.tau : sector === 'primitive' ? lvl.cStar : lvl.c;
              const primVal = sector === 'full' ? lvl.tauStar : lvl.cStar;
              const yZero = mapYSpec(0);
              const yTotal = mapYSpec(totalVal);
              const yPrim = mapYSpec(Math.min(primVal, totalVal));
              const isSelected = lvl.n === effectiveN;

              return (
                <g
                  key={lvl.n}
                  onClick={() => setSelectedN(lvl.n)}
                  style={{ cursor: 'pointer' }}
                >
                  {/* Invisible wider hit target */}
                  <rect
                    x={x - 5}
                    y={padT}
                    width={10}
                    height={specH - padT - padB}
                    fill="transparent"
                  />
                  {/* Non-primitive (gcd > 1) upper segment */}
                  {totalVal > primVal && (
                    <line
                      x1={x}
                      y1={yPrim}
                      x2={x}
                      y2={yTotal}
                      stroke={isSelected ? '#f59e0b' : '#818cf8'}
                      strokeWidth={isSelected ? 5 : 3}
                      strokeLinecap="round"
                    />
                  )}
                  {/* Primitive (gcd = 1) base segment */}
                  <line
                    x1={x}
                    y1={yZero}
                    x2={x}
                    y2={yPrim}
                    stroke={isSelected ? '#38bdf8' : '#14b8a6'}
                    strokeWidth={isSelected ? 5 : 3}
                    strokeLinecap="round"
                  />
                  <circle
                    cx={x}
                    cy={yTotal}
                    r={isSelected ? 4.5 : 2.6}
                    fill={isSelected ? '#f59e0b' : '#38bdf8'}
                  />
                  {(isSelected || lvl.n === 1 || lvl.n === 2 || lvl.n === 6 || lvl.n === nMax) && (
                    <text
                      x={x}
                      y={specH - padB + 14}
                      textAnchor="middle"
                      fontSize="9.5"
                      fontWeight={isSelected ? 700 : 400}
                      fill={isSelected ? '#38bdf8' : 'var(--prl-text-muted)'}
                    >
                      {lvl.n}
                    </text>
                  )}
                </g>
              );
            })}

            <text
              x={(padL + specW - padR) / 2}
              y={specH - 6}
              textAnchor="middle"
              fontSize="10.5"
              fill="var(--prl-text-muted)"
            >
              Energia Eₙ = ln(n) (adensamento logarítmico ΔE ≈ 1/n)
            </text>
          </svg>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', fontSize: '0.74rem', color: 'var(--prl-text-muted)', marginTop: '0.3rem' }}>
            <span>
              <strong style={{ color: '#14b8a6' }}>■</strong> Primitivo (gcd = 1, em ℋ_sim*)
            </span>
            <span>
              <strong style={{ color: '#818cf8' }}>■</strong> Escalado por g = gcd(a, b) &gt; 1
            </span>
          </div>
        </div>

        {/* Panel 2: Geometric eigenspace V_n^sim */}
        <div
          style={{
            border: '1px solid var(--prl-border)',
            borderRadius: '0.65rem',
            padding: '0.75rem',
            background: 'var(--prl-surface-alt)',
          }}
        >
          <div style={{ fontSize: '0.78rem', fontWeight: 700, marginBottom: '0.4rem', color: 'var(--prl-text-soft)' }}>
            Autoespaço V_{effectiveN}^sim: Hipérbole xy = {effectiveN} e Circunferências de R
          </div>
          <svg
            viewBox={`0 0 ${geoSize} ${geoSize}`}
            style={{ width: '100%', maxWidth: '320px', height: 'auto', display: 'block', margin: '0 auto' }}
            role="img"
            aria-label={`Circunferências dos autovalores de R sobre a hipérbole xy = ${effectiveN}`}
          >
            {/* Axes */}
            <line x1={geoPad} y1={geoPad} x2={geoPad} y2={geoSize - geoPad} stroke="var(--prl-border)" />
            <line x1={geoPad} y1={geoSize - geoPad} x2={geoSize - geoPad} y2={geoSize - geoPad} stroke="var(--prl-border)" />
            {/* Diagonal a = b (fixed by flip Sigma) */}
            <line
              x1={scaleGeo(0)}
              y1={scaleGeoY(0)}
              x2={scaleGeo(maxCoord)}
              y2={scaleGeoY(maxCoord)}
              stroke="rgba(148,163,184,0.22)"
              strokeDasharray="4,4"
            />
            {/* Hyperbola xy = n */}
            <path d={hyperbolaPath} fill="none" stroke="rgba(99,102,241,0.75)" strokeWidth="1.8" />

            {/* Concentric quarter-circles for R eigenvalues a^2 + b^2 */}
            {current.states.map((st) => {
              const rPx = scaleGeoR(st.radiusApprox);
              const cx = scaleGeo(0);
              const cy = scaleGeoY(0);
              const color = st.isPrimitive ? '#10b981' : '#f59e0b';
              return (
                <g key={`${st.a}-${st.b}`}>
                  <path
                    d={`M ${cx} ${cy - rPx} A ${rPx} ${rPx} 0 0 1 ${cx + rPx} ${cy}`}
                    fill="none"
                    stroke={color}
                    strokeWidth={st.isPrimitive ? 1.8 : 1.4}
                    strokeDasharray={st.isPrimitive ? undefined : '4,3'}
                    opacity={0.85}
                  />
                  <circle cx={scaleGeo(st.a)} cy={scaleGeoY(st.b)} r={4.2} fill={color} />
                  {!st.isDiagonal && (
                    <circle cx={scaleGeo(st.b)} cy={scaleGeoY(st.a)} r={3.2} fill={color} opacity={0.45} />
                  )}
                  <text
                    x={scaleGeo(st.a) + 6}
                    y={scaleGeoY(st.b) - 4}
                    fontSize="9.5"
                    fill="var(--prl-text-soft)"
                  >
                    ({st.a},{st.b})
                  </text>
                </g>
              );
            })}
          </svg>
          <div style={{ fontSize: '0.74rem', color: 'var(--prl-text-muted)', marginTop: '0.3rem', textAlign: 'center' }}>
            Verde sólido: primitivo (gcd = 1) · Âmbar tracejado: escalado por g &gt; 1 · Diagonal pontilhada: a = b
          </div>
        </div>
      </div>

      {/* Live metric tiles derived strictly from exact arithmetic */}
      <div className="prl-grid-cards" style={{ marginBottom: '0.9rem' }}>
        <div className="prl-stat-card">
          <div className="prl-stat-label">Energia E_{effectiveN} = ln({effectiveN})</div>
          <div className="prl-stat-value" style={{ fontSize: '1.18rem' }}>
            {current.energyLnN.toFixed(5)}
          </div>
        </div>
        <div className="prl-stat-card">
          <div className="prl-stat-label">Multiplicidades (τ · c · c*)</div>
          <div className="prl-stat-value" style={{ fontSize: '1.18rem', color: 'var(--prl-inv)' }}>
            {current.tau} · {current.c} · {current.cStar}
          </div>
        </div>
        <div className="prl-stat-card">
          <div className="prl-stat-label">Tr(R^{orderK}) em V_{effectiveN}^sim = M_{orderK}({effectiveN})</div>
          <div className="prl-stat-value" style={{ fontSize: '1.12rem', wordBreak: 'break-all' }}>
            {current.momentBig.toString()}
          </div>
        </div>
        <div className="prl-stat-card">
          <div className="prl-stat-label">Tr((R*)^{orderK}) primitivo = M_{orderK}*({effectiveN})</div>
          <div className="prl-stat-value" style={{ fontSize: '1.12rem', color: 'var(--prl-ok)', wordBreak: 'break-all' }}>
            {current.primMomentBig.toString()}
          </div>
        </div>
      </div>

      {/* Basis states table for V_n^sim */}
      <div style={{ overflowX: 'auto' }}>
        <table className="prl-table">
          <thead>
            <tr>
              <th>Estado ortonormal e_{'{a,b}'}</th>
              <th>Par (a, b)</th>
              <th>g = mdc(a, b)</th>
              <th>Fatoração primitiva</th>
              <th>Autovalor R = a² + b²</th>
              <th>Contribuição R^{orderK}</th>
            </tr>
          </thead>
          <tbody>
            {current.states.map((st) => (
              <tr key={`${st.a}-${st.b}`}>
                <td>
                  <code>{st.ketLabel}</code>
                </td>
                <td>
                  <code>({st.a}, {st.b})</code>
                </td>
                <td>
                  <code>{st.gcd}</code>
                </td>
                <td>
                  {st.isPrimitive ? (
                    <span className="prl-pill prl-pill-ok">Primitivo ∈ ℋ_sim*</span>
                  ) : (
                    <span className="prl-pill prl-pill-warn">
                      {st.gcd} · ({st.primitiveA}, {st.primitiveB})
                    </span>
                  )}
                </td>
                <td>
                  <code>{st.radiusSqBig.toString()}</code>
                </td>
                <td>
                  <code>{st.momentContribBig.toString()}</code>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Exact canonical gcd decomposition & truncated traces */}
      <div
        className="prl-obs-integrity"
        style={{ marginTop: '0.9rem', flexDirection: 'column', alignItems: 'flex-start', gap: '0.45rem' }}
      >
        <div>
          <strong>Decomposição canônica coprima (exata em BigInt):</strong>{' '}
          <code>
            c({effectiveN}) = {current.c} ={' '}
            {decomp.terms.map((t) => `c*(${t.m})[${t.cStarM}]`).join(' + ')} = {decomp.sumCStar}
          </code>{' '}
          ·{' '}
          <code>
            M_{orderK}({effectiveN}) = {current.momentBig.toString()} ={' '}
            {decomp.terms.map((t) => `${t.g}^${2 * orderK}·M_${orderK}*(${t.m})`).join(' + ')} ={' '}
            {decomp.sumWeightedMomentBig.toString()}
          </code>
        </div>
        <div style={{ fontSize: '0.78rem', color: 'var(--prl-text-muted)' }}>
          <strong>Traços truncados (N = {nMax}, s = {effectiveS.toFixed(1)}, aproximação finita):</strong>{' '}
          Tr_N(e^{'{-sH}'}) ≈ <code>{traces.trExpMinusSH.toFixed(6)}</code> · Tr_N(e^{'{-sK_sim}'}) ≈{' '}
          <code>{traces.trExpMinusSKSim.toFixed(6)}</code> · Tr_N(e^{'{-sK_sim*}'}) ≈{' '}
          <code>{traces.trExpMinusSKStar.toFixed(6)}</code> · Tr_N(R^{orderK} e^{'{-sK_sim}'}) ≈{' '}
          <code>{traces.trRkExpMinusSKSim.toFixed(4)}</code>
        </div>
      </div>
    </div>
  );
}
