import React, { useEffect, useMemo, useState } from 'react';
import {
  GAUSS_RMSE_SUMMARY,
  GAUSS_TAIL_POINTS,
  HANKEL_COUNTEREXAMPLES,
  HANKEL_TRUE_XI,
  LI_COEFFICIENTS_NO_ZEROS,
  PRONY_HANKEL_COND,
  PRONY_ZEROS,
  RECOVERY_RUNS,
  S_CRIT_ISOMETRIC_REVOLUTION,
  SURFACE_CURVE,
} from '../../lib/intrinsicGeometryData';

type ObservatoryTab = 'surface' | 'recovery' | 'gauss' | 'hankel';
type MetricChannel = 'K' | 'V' | 'H';
type RecoveryFilter = 'all' | 'curvature' | 'rational' | 'failures';

export const IntrinsicGeometryObservatory: React.FC = () => {
  const [tab, setTab] = useState<ObservatoryTab>('surface');
  const [channel, setChannel] = useState<MetricChannel>('K');
  const [showNo3Subset, setShowNo3Subset] = useState<boolean>(true);
  const [selectedIdx, setSelectedIdx] = useState<number>(14); // s ~ 2.3
  const [yawDeg, setYawDeg] = useState<number>(28);
  const [zoom, setZoom] = useState<number>(1);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);

  const [recoveryFilter, setRecoveryFilter] = useState<RecoveryFilter>('all');
  const [showLocal5, setShowLocal5] = useState<boolean>(true);
  const [showZ300, setShowZ300] = useState<boolean>(true);

  const [hankelMode, setHankelMode] = useState<'true' | 'ce0' | 'ce1' | 'ce2'>('true');

  useEffect(() => {
    if (!isFullscreen) return;
    const onKey = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape') setIsFullscreen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isFullscreen]);

  const activeSample = SURFACE_CURVE[selectedIdx] ?? SURFACE_CURVE[0];

  // 3D wireframe projection of surface of revolution (r(s) cos t, r(s) sin t, z(s))
  // Distinguishes strictly between s >= s_crit (locally isometric in R^3) and s < s_crit (illustrative only!)
  const surfaceWireframe = useMemo(() => {
    const yaw = (yawDeg * Math.PI) / 180;
    const pitch = (22 * Math.PI) / 180;
    const rings = SURFACE_CURVE.filter((_, i) => i % 2 === 0);
    const thetaSteps = 20;

    // Build height coordinate: true isometric z_iso for s >= s_crit, illustrative smooth extension below s_crit
    const project = (x: number, y: number, z: number) => {
      const xr = x * Math.cos(yaw) - y * Math.sin(yaw);
      const yr = x * Math.sin(yaw) + y * Math.cos(yaw);
      const zp = z * Math.cos(pitch) - yr * Math.sin(pitch);
      const scale = 120 * zoom;
      return {
        px: 230 + xr * scale,
        py: 295 - zp * scale,
      };
    };

    const ringPaths = rings.map((pt) => {
      const rVis = Math.min(pt.radius, 1.35);
      const zVis = pt.embeddable && pt.z_iso !== null ? 1.15 + pt.z_iso * 1.9 : 0.15 + (pt.s - 1.08) * 0.34;
      const coords: string[] = [];
      for (let j = 0; j <= thetaSteps; j++) {
        const th = (2 * Math.PI * j) / thetaSteps;
        const { px, py } = project(rVis * Math.cos(th), rVis * Math.sin(th), zVis);
        coords.push(`${j === 0 ? 'M' : 'L'} ${px.toFixed(1)} ${py.toFixed(1)}`);
      }
      return {
        s: pt.s,
        embeddable: pt.embeddable,
        d: coords.join(' '),
        isActive: Math.abs(pt.s - activeSample.s) < 0.16,
      };
    });

    const meridians = [0, 3, 6, 9, 12, 15, 18].map((j) => {
      const th = (2 * Math.PI * j) / thetaSteps;
      const isoPts: string[] = [];
      const illPts: string[] = [];
      for (const pt of rings) {
        const rVis = Math.min(pt.radius, 1.35);
        const zVis = pt.embeddable && pt.z_iso !== null ? 1.15 + pt.z_iso * 1.9 : 0.15 + (pt.s - 1.08) * 0.34;
        const { px, py } = project(rVis * Math.cos(th), rVis * Math.sin(th), zVis);
        const cmd = `${px.toFixed(1)} ${py.toFixed(1)}`;
        if (pt.embeddable) {
          isoPts.push(`${isoPts.length === 0 ? 'M' : 'L'} ${cmd}`);
        } else {
          illPts.push(`${illPts.length === 0 ? 'M' : 'L'} ${cmd}`);
        }
      }
      return { j, isoD: isoPts.join(' '), illD: illPts.join(' ') };
    });

    return { ringPaths, meridians };
  }, [yawDeg, zoom, activeSample.s]);

  // 2D chart paths for K(s), V(s), H(s)
  const metricPlot = useMemo(() => {
    const w = 660;
    const h = 300;
    const padL = 58;
    const padR = 24;
    const padT = 24;
    const padB = 40;
    const sMin = SURFACE_CURVE[0].s;
    const sMax = SURFACE_CURVE[SURFACE_CURVE.length - 1].s;

    const getVal = (p: (typeof SURFACE_CURVE)[number]) =>
      channel === 'K' ? p.K : channel === 'V' ? Math.log10(p.V) : Math.log10(p.H);

    const vals = SURFACE_CURVE.map(getVal);
    const yMin = channel === 'K' ? Math.min(-18, Math.min(...vals)) : Math.min(...vals) - 0.15;
    const yMax = channel === 'K' ? -2.5 : Math.max(...vals) + 0.15;

    const toX = (s: number) => padL + ((s - sMin) / (sMax - sMin)) * (w - padL - padR);
    const toY = (v: number) => h - padB - ((v - yMin) / (yMax - yMin)) * (h - padT - padB);

    const mainPath = SURFACE_CURVE.map(
      (p, i) => `${i === 0 ? 'M' : 'L'} ${toX(p.s).toFixed(1)} ${toY(getVal(p)).toFixed(1)}`
    ).join(' ');

    const no3Path =
      channel === 'K'
        ? SURFACE_CURVE.map(
            (p, i) => `${i === 0 ? 'M' : 'L'} ${toX(p.s).toFixed(1)} ${toY(p.K_no3).toFixed(1)}`
          ).join(' ')
        : '';

    return { w, h, padL, padR, padT, padB, yMin, yMax, toX, toY, mainPath, no3Path, getVal };
  }, [channel]);

  const filteredRecovery = useMemo(() => {
    if (recoveryFilter === 'curvature') return RECOVERY_RUNS.filter((r) => r.method === 'curvature');
    if (recoveryFilter === 'rational') return RECOVERY_RUNS.filter((r) => r.method === 'rational');
    if (recoveryFilter === 'failures') return RECOVERY_RUNS.filter((r) => r.matched < r.target);
    return RECOVERY_RUNS;
  }, [recoveryFilter]);

  // Gauss oscillations SVG
  const gaussPlot = useMemo(() => {
    const w = 760;
    const h = 320;
    const padL = 52;
    const padR = 20;
    const padT = 22;
    const padB = 42;
    const nMin = GAUSS_TAIL_POINTS[0][0];
    const nMax = GAUSS_TAIL_POINTS[GAUSS_TAIL_POINTS.length - 1][0];
    const yMin = -32;
    const yMax = 32;
    const toX = (n: number) => padL + ((n - nMin) / (nMax - nMin)) * (w - padL - padR);
    const toY = (v: number) => h - padB - ((v - yMin) / (yMax - yMin)) * (h - padT - padB);

    const buildPath = (col: 1 | 2 | 3) =>
      GAUSS_TAIL_POINTS.map(
        (row, i) => `${i === 0 ? 'M' : 'L'} ${toX(row[0]).toFixed(1)} ${toY(row[col]).toFixed(1)}`
      ).join(' ');

    return {
      w,
      h,
      padL,
      padR,
      padT,
      padB,
      toX,
      toY,
      realPath: buildPath(1),
      local5Path: buildPath(2),
      z300Path: buildPath(3),
    };
  }, []);

  const activeHankelRows = useMemo(() => {
    if (hankelMode === 'true') return HANKEL_TRUE_XI;
    const idx = hankelMode === 'ce0' ? 0 : hankelMode === 'ce1' ? 1 : 2;
    return HANKEL_COUNTEREXAMPLES[idx]?.hankel_rows ?? HANKEL_TRUE_XI;
  }, [hankelMode]);

  const activeCounterexample =
    hankelMode === 'true'
      ? null
      : HANKEL_COUNTEREXAMPLES[hankelMode === 'ce0' ? 0 : hankelMode === 'ce1' ? 1 : 2];

  return (
    <div className={`prl-viz-card not-content ${isFullscreen ? 'prl-viz-stage-fullscreen' : ''}`}>
      {/* Header + Epistemic Badges */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '0.65rem',
          marginBottom: '0.9rem',
          paddingBottom: '0.75rem',
          borderBottom: '1px solid var(--prl-border-subtle)',
        }}
      >
        <div>
          <span className="prl-id-badge">INV-0008 · Observatório Geométrico</span>
          <strong style={{ marginLeft: '0.55rem', fontSize: '1.02rem' }}>
            Superfície de Fubini–Study, Problema Inverso, Erro de Gauss e Matrizes de Hankel
          </strong>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', alignItems: 'center' }}>
          <span className="prl-pill prl-pill-ok">Dados reais EXP-0008</span>
          <span className="prl-pill prl-pill-warn">RH permanece aberta (QST-0007)</span>
          <button
            type="button"
            className="prl-btn"
            style={{ padding: '0.26rem 0.65rem', fontSize: '0.76rem' }}
            onClick={() => setIsFullscreen((v) => !v)}
            aria-pressed={isFullscreen}
          >
            {isFullscreen ? 'Fechar tela cheia' : 'Expandir'}
          </button>
        </div>
      </div>

      {/* Accessible Observatory Navigation Tabs */}
      <div
        role="tablist"
        aria-label="Módulos do Observatório Geométrico"
        className="prl-viz-controls"
        style={{ marginBottom: '1rem' }}
      >
        {(
          [
            ['surface', '1–4. Superfície, K(s), V(s) & H(s)'],
            ['recovery', '5. Recuperação de Primos (25–100)'],
            ['gauss', '6–7. Prony & Erro de Gauss'],
            ['hankel', '8. Hankel H_r, H\'_r & Linha Crítica'],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={tab === id}
            className={`prl-btn ${tab === id ? 'prl-btn-primary' : ''}`}
            onClick={() => setTab(id)}
          >
            {label}
          </button>
        ))}
      </div>

      {/* TAB 1: SURFACE + K(s), V(s), H(s) */}
      {tab === 'surface' && (
        <div style={{ display: 'grid', gap: '1rem' }}>
          <div className="prl-viz-controls" style={{ justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem', alignItems: 'center' }}>
              <span style={{ fontSize: '0.82rem', fontWeight: 700 }}>Curva 2D:</span>
              {(
                [
                  ['K', 'Curvatura K(s)'],
                  ['V', 'Métrica log₁₀ V(s)'],
                  ['H', 'Entropia log₁₀ H(s)'],
                ] as const
              ).map(([ch, lbl]) => (
                <button
                  key={ch}
                  type="button"
                  className={`prl-btn ${channel === ch ? 'prl-btn-primary' : ''}`}
                  onClick={() => setChannel(ch)}
                >
                  {lbl}
                </button>
              ))}
              {channel === 'K' && (
                <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.8rem' }}>
                  <input
                    type="checkbox"
                    checked={showNo3Subset}
                    onChange={(e) => setShowNo3Subset(e.target.checked)}
                  />
                  Comparar subconjunto sem 3 (→ −4⁻)
                </label>
              )}
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', alignItems: 'center' }}>
              <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.8rem' }}>
                <span>Inspecionar s:</span>
                <input
                  type="range"
                  min={0}
                  max={SURFACE_CURVE.length - 1}
                  value={selectedIdx}
                  onChange={(e) => setSelectedIdx(Number(e.target.value))}
                  aria-label="Selecionar coordenada s"
                />
                <code>{activeSample.s.toFixed(2)}</code>
              </label>
              <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.8rem' }}>
                <span>Rotação 3D:</span>
                <input
                  type="range"
                  min={0}
                  max={360}
                  value={yawDeg}
                  onChange={(e) => setYawDeg(Number(e.target.value))}
                  aria-label="Ângulo de rotação da projeção 3D"
                />
              </label>
              <div style={{ display: 'inline-flex', gap: '0.25rem' }}>
                {[1, 1.35, 1.75].map((z) => (
                  <button
                    key={z}
                    type="button"
                    className={`prl-btn ${zoom === z ? 'prl-btn-primary' : ''}`}
                    style={{ padding: '0.2rem 0.45rem', fontSize: '0.74rem' }}
                    onClick={() => setZoom(z)}
                  >
                    {z}×
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Live exact metric readout */}
          <div className="prl-grid-cards" style={{ margin: 0 }}>
            <div className="prl-stat-card" style={{ padding: '0.7rem 0.85rem' }}>
              <div className="prl-stat-label">Métrica V({activeSample.s.toFixed(2)}) = (ln ζ)′′</div>
              <div className="prl-stat-value" style={{ fontSize: '1.15rem', color: 'var(--prl-def)' }}>
                {activeSample.V.toFixed(5)}
              </div>
              <div style={{ fontSize: '0.73rem', color: 'var(--prl-text-muted)' }}>
                κ_g = {activeSample.kappa_g.toFixed(4)} (→ −2 em s→1⁺)
              </div>
            </div>
            <div className="prl-stat-card" style={{ padding: '0.7rem 0.85rem' }}>
              <div className="prl-stat-label">Curvatura Gaussiana K({activeSample.s.toFixed(2)})</div>
              <div className="prl-stat-value" style={{ fontSize: '1.15rem', color: 'var(--prl-thm)' }}>
                {activeSample.K.toFixed(5)}
              </div>
              <div style={{ fontSize: '0.73rem', color: 'var(--prl-text-muted)' }}>
                K(1) = −4 (singularidade removível, R_K ≈ 2,30)
              </div>
            </div>
            <div className="prl-stat-card" style={{ padding: '0.7rem 0.85rem' }}>
              <div className="prl-stat-label">Entropia H({activeSample.s.toFixed(2)}) · H′ = −sV</div>
              <div className="prl-stat-value" style={{ fontSize: '1.15rem', color: 'var(--prl-inv)' }}>
                {activeSample.H.toFixed(5)}
              </div>
              <div style={{ fontSize: '0.73rem', color: 'var(--prl-text-muted)' }}>
                H = ln ζ − s(ln ζ)′ (gás de Riemann)
              </div>
            </div>
            <div className="prl-stat-card" style={{ padding: '0.7rem 0.85rem' }}>
              <div className="prl-stat-label">Imersão de Revolução em ℝ³</div>
              <div
                className="prl-stat-value"
                style={{
                  fontSize: '1.05rem',
                  color: activeSample.embeddable ? 'var(--prl-ok)' : 'var(--prl-con)',
                }}
              >
                {activeSample.embeddable ? 'Isométrica local' : 'Apenas ilustrativa'}
              </div>
              <div style={{ fontSize: '0.73rem', color: 'var(--prl-text-muted)' }}>
                Limiar exato: s_crit ≈ {S_CRIT_ISOMETRIC_REVOLUTION.toFixed(4)} (|V′| ≤ V)
              </div>
            </div>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(310px, 1fr))',
              gap: '1rem',
              alignItems: 'start',
            }}
          >
            {/* 3D Surface Projection Panel */}
            <div
              style={{
                border: '1px solid var(--prl-border)',
                borderRadius: '0.7rem',
                padding: '0.8rem',
                background: 'var(--prl-surface-alt)',
              }}
            >
              <div style={{ fontSize: '0.8rem', fontWeight: 700, marginBottom: '0.35rem', color: 'var(--prl-text-soft)' }}>
                1. Projeção 3D da Superfície de Revolução dℓ² = V(s)(ds²/4 + dt²)
              </div>
              <svg
                viewBox="0 0 460 360"
                style={{ width: '100%', height: 'auto', display: 'block' }}
                role="img"
                aria-label="Projeção 3D da superfície aritmética distinguindo faixa isométrica e faixa ilustrativa"
              >
                {surfaceWireframe.meridians.map((m) => (
                  <g key={`mer-${m.j}`}>
                    {m.illD && (
                      <path
                        d={m.illD}
                        fill="none"
                        stroke="#f59e0b"
                        strokeOpacity={0.42}
                        strokeDasharray="3 3"
                        strokeWidth={1.1}
                      />
                    )}
                    {m.isoD && (
                      <path d={m.isoD} fill="none" stroke="#10b981" strokeOpacity={0.62} strokeWidth={1.3} />
                    )}
                  </g>
                ))}
                {surfaceWireframe.ringPaths.map((ring) => (
                  <path
                    key={`ring-${ring.s}`}
                    d={ring.d}
                    fill="none"
                    stroke={ring.isActive ? '#38bdf8' : ring.embeddable ? '#10b981' : '#f59e0b'}
                    strokeWidth={ring.isActive ? 2.6 : 1.15}
                    strokeDasharray={ring.embeddable || ring.isActive ? undefined : '4 3'}
                    strokeOpacity={ring.isActive ? 1 : 0.7}
                  />
                ))}
              </svg>
              <div style={{ fontSize: '0.74rem', color: 'var(--prl-text-muted)', marginTop: '0.4rem' }}>
                <strong style={{ color: '#10b981' }}>━ Verde sólido (s ≥ 4,0094):</strong> imersão isométrica local em ℝ³.{' '}
                <strong style={{ color: '#f59e0b' }}>┄ Âmbar tracejado (1 &lt; s &lt; 4,0094):</strong> projeção puramente
                ilustrativa (obstrução |V′| &gt; V, provada em Lean 4: <code>rev_embed_cond</code>).
              </div>
            </div>

            {/* 2D Multi-Channel Curve Panel */}
            <div
              style={{
                border: '1px solid var(--prl-border)',
                borderRadius: '0.7rem',
                padding: '0.8rem',
                background: 'var(--prl-surface-alt)',
              }}
            >
              <div style={{ fontSize: '0.8rem', fontWeight: 700, marginBottom: '0.35rem', color: 'var(--prl-text-soft)' }}>
                2–4. Perfil {channel === 'K' ? 'da Curvatura K(s)' : channel === 'V' ? 'da Métrica log₁₀ V(s)' : 'da Entropia log₁₀ H(s)'} (40 dps)
              </div>
              <svg
                viewBox={`0 0 ${metricPlot.w} ${metricPlot.h}`}
                style={{ width: '100%', height: 'auto', display: 'block' }}
                role="img"
                aria-label={`Gráfico de ${channel} em função de s`}
              >
                {/* Threshold s_crit vertical guide */}
                <line
                  x1={metricPlot.toX(S_CRIT_ISOMETRIC_REVOLUTION)}
                  y1={metricPlot.padT}
                  x2={metricPlot.toX(S_CRIT_ISOMETRIC_REVOLUTION)}
                  y2={metricPlot.h - metricPlot.padB}
                  stroke="#10b981"
                  strokeDasharray="4 4"
                  strokeWidth={1.2}
                />
                <text
                  x={metricPlot.toX(S_CRIT_ISOMETRIC_REVOLUTION) + 5}
                  y={metricPlot.padT + 12}
                  fontSize="10"
                  fill="#10b981"
                >
                  s_crit ≈ 4,01
                </text>

                {channel === 'K' && (
                  <>
                    <line
                      x1={metricPlot.padL}
                      y1={metricPlot.toY(-4)}
                      x2={metricPlot.w - metricPlot.padR}
                      y2={metricPlot.toY(-4)}
                      stroke="#94a3b8"
                      strokeDasharray="5 4"
                      strokeWidth={1.1}
                    />
                    <text x={metricPlot.padL + 6} y={metricPlot.toY(-4) - 5} fontSize="10" fill="var(--prl-text-muted)">
                      Fator único K ≡ −4 (e limite K(1) = −4)
                    </text>
                  </>
                )}

                {/* Axes */}
                <line
                  x1={metricPlot.padL}
                  y1={metricPlot.padT}
                  x2={metricPlot.padL}
                  y2={metricPlot.h - metricPlot.padB}
                  stroke="var(--prl-border)"
                />
                <line
                  x1={metricPlot.padL}
                  y1={metricPlot.h - metricPlot.padB}
                  x2={metricPlot.w - metricPlot.padR}
                  y2={metricPlot.h - metricPlot.padB}
                  stroke="var(--prl-border)"
                />

                {channel === 'K' && showNo3Subset && (
                  <path d={metricPlot.no3Path} fill="none" stroke="#f59e0b" strokeWidth={2} strokeDasharray="5 3" />
                )}
                <path d={metricPlot.mainPath} fill="none" stroke="#38bdf8" strokeWidth={2.5} />

                {/* Active cursor point */}
                <circle
                  cx={metricPlot.toX(activeSample.s)}
                  cy={metricPlot.toY(metricPlot.getVal(activeSample))}
                  r={5.5}
                  fill="#ec4899"
                  stroke="#0f172a"
                  strokeWidth={1.5}
                />
                <text
                  x={(metricPlot.padL + metricPlot.w - metricPlot.padR) / 2}
                  y={metricPlot.h - 10}
                  textAnchor="middle"
                  fontSize="11"
                  fill="var(--prl-text-muted)"
                >
                  Parâmetro real s ∈ [1,08 ; 7,55]
                </text>
              </svg>
              <div style={{ fontSize: '0.74rem', color: 'var(--prl-text-muted)', marginTop: '0.35rem' }}>
                <strong style={{ color: '#38bdf8' }}>━ Azul:</strong> naturais completos ζ(s).{' '}
                {channel === 'K' && (
                  <>
                    <strong style={{ color: '#f59e0b' }}>┄ Âmbar:</strong> subconjunto P = {'{2,5,7,11,13}'} (sem o primo 3:
                    2a−b = ln(4/5) &lt; 0 ⇒ K → −4⁻).
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: PROGRESSIVE PRIME RECOVERY */}
      {tab === 'recovery' && (
        <div style={{ display: 'grid', gap: '0.95rem' }}>
          <div className="prl-viz-controls">
            <span style={{ fontSize: '0.82rem', fontWeight: 700 }}>Filtro:</span>
            {(
              [
                ['all', 'Todos os experimentos (9)'],
                ['curvature', 'Inversão por curvatura K(s)'],
                ['rational', 'Inversão racional Bernoulli (ℚ)'],
                ['failures', 'Falsos positivos / falhas'],
              ] as const
            ).map(([f, lbl]) => (
              <button
                key={f}
                type="button"
                className={`prl-btn ${recoveryFilter === f ? 'prl-btn-primary' : ''}`}
                onClick={() => setRecoveryFilter(f)}
              >
                {lbl}
              </button>
            ))}
          </div>

          <div style={{ display: 'grid', gap: '0.6rem' }}>
            {filteredRecovery.map((run) => {
              const pct = Math.round((run.matched / run.target) * 100);
              const ok = run.matched === run.target;
              return (
                <div
                  key={run.label}
                  style={{
                    padding: '0.75rem 0.9rem',
                    borderRadius: '0.6rem',
                    border: '1px solid var(--prl-border)',
                    background: 'var(--prl-surface-alt)',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      justifyContent: 'space-between',
                      gap: '0.5rem',
                      marginBottom: '0.4rem',
                      fontSize: '0.85rem',
                    }}
                  >
                    <strong>{run.label}</strong>
                    <span className={`prl-pill ${ok ? 'prl-pill-ok' : 'prl-pill-warn'}`}>
                      {run.matched}/{run.target} primos · {run.status}
                    </span>
                  </div>
                  <div
                    style={{
                      height: '0.55rem',
                      borderRadius: '999px',
                      background: 'rgba(148,163,184,0.18)',
                      overflow: 'hidden',
                    }}
                  >
                    <div
                      style={{
                        width: `${pct}%`,
                        height: '100%',
                        background: ok
                          ? run.method === 'rational'
                            ? '#14b8a6'
                            : '#10b981'
                          : '#f59e0b',
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <p style={{ margin: 0, fontSize: '0.78rem', color: 'var(--prl-text-muted)' }}>
            <strong>Lei empírica de separação de primos gêmeos (REV-0010):</strong> para distinguir gêmeos (q, q+2) via K(s)
            sem falsos positivos compostos (como 150 em s=80 e 192 em s=120), exige-se <code>s ≳ (q/2) ln(2q)</code> e{' '}
            <code>dígitos ≳ s log₁₀(q/3)</code>. Nenhum zero ou lista de primos entra como semente no estimador.
          </p>
        </div>
      )}

      {/* TAB 3: PRONY FREQUENCIES & GAUSS OSCILLATIONS */}
      {tab === 'gauss' && (
        <div style={{ display: 'grid', gap: '1rem' }}>
          <div className="prl-viz-controls" style={{ justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.8rem', fontSize: '0.82rem' }}>
              <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                <input type="checkbox" checked={showLocal5} onChange={(e) => setShowLocal5(e.target.checked)} />
                <span style={{ color: '#f59e0b', fontWeight: 700 }}>━ 5 pares locais (Prony de K)</span>
              </label>
              <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                <input type="checkbox" checked={showZ300} onChange={(e) => setShowZ300(e.target.checked)} />
                <span style={{ color: '#14b8a6', fontWeight: 700 }}>━ 300 pares de referência</span>
              </label>
            </div>
            <span className="prl-pill">κ(A_Prony) ≈ {PRONY_HANKEL_COND.toExponential(2)}</span>
          </div>

          {/* Wide Gauss Oscillation Chart */}
          <div
            style={{
              border: '1px solid var(--prl-border)',
              borderRadius: '0.7rem',
              padding: '0.8rem',
              background: 'var(--prl-surface-alt)',
            }}
          >
            <div style={{ fontSize: '0.82rem', fontWeight: 700, marginBottom: '0.4rem', color: 'var(--prl-text-soft)' }}>
              7. Oscilações do Erro de Gauss após a Base Explícita (N ∈ [316k ; 1.000k], dados reais de gauss_601.csv)
            </div>
            <svg
              viewBox={`0 0 ${gaussPlot.w} ${gaussPlot.h}`}
              style={{ width: '100%', height: 'auto', display: 'block' }}
              role="img"
              aria-label="Oscilações reais de pi(N) menos base explícita comparadas a 5 pares locais e 300 pares de referência"
            >
              {[-20, 0, 20].map((yv) => (
                <g key={yv}>
                  <line
                    x1={gaussPlot.padL}
                    y1={gaussPlot.toY(yv)}
                    x2={gaussPlot.w - gaussPlot.padR}
                    y2={gaussPlot.toY(yv)}
                    stroke={yv === 0 ? 'var(--prl-border)' : 'rgba(148,163,184,0.16)'}
                    strokeDasharray={yv === 0 ? undefined : '3 3'}
                  />
                  <text
                    x={gaussPlot.padL - 8}
                    y={gaussPlot.toY(yv) + 4}
                    textAnchor="end"
                    fontSize="10"
                    fill="var(--prl-text-muted)"
                  >
                    {yv}
                  </text>
                </g>
              ))}
              {showZ300 && <path d={gaussPlot.z300Path} fill="none" stroke="#14b8a6" strokeWidth={1.6} opacity={0.85} />}
              <path d={gaussPlot.realPath} fill="none" stroke="#38bdf8" strokeWidth={2.1} />
              {showLocal5 && <path d={gaussPlot.local5Path} fill="none" stroke="#f59e0b" strokeWidth={2.2} />}
              <text
                x={(gaussPlot.padL + gaussPlot.w - gaussPlot.padR) / 2}
                y={gaussPlot.h - 10}
                textAnchor="middle"
                fontSize="11"
                fill="var(--prl-text-muted)"
              >
                N ∈ [316.228 ; 1.000.000] · Azul: desvio real π(N) − base · Âmbar: 5 pares locais · Turquesa: 300 pares
              </text>
            </svg>
          </div>

          {/* RMSE & Prony Tables */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))', gap: '1rem' }}>
            <div style={{ overflowX: 'auto' }}>
              <table className="prl-table" style={{ marginTop: 0 }}>
                <thead>
                  <tr>
                    <th>Modelo (601 pontos até 10⁶)</th>
                    <th>REQM</th>
                    <th>Natureza</th>
                  </tr>
                </thead>
                <tbody>
                  {GAUSS_RMSE_SUMMARY.map((r) => (
                    <tr key={r.model}>
                      <td>{r.model}</td>
                      <td><code>{r.rmse.toFixed(3)}</code></td>
                      <td><span className="prl-pill">{r.kind}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div style={{ overflowX: 'auto' }}>
              <table className="prl-table" style={{ marginTop: 0 }}>
                <thead>
                  <tr>
                    <th>Par</th>
                    <th>Estimativa Prony (sem zeros)</th>
                    <th>Erro complexo</th>
                  </tr>
                </thead>
                <tbody>
                  {PRONY_ZEROS.map((z) => (
                    <tr key={z.idx}>
                      <td><code>#{z.idx}</code></td>
                      <td><code>{z.est_re.toFixed(6)} + {z.est_im.toFixed(6)}i</code></td>
                      <td><code>{z.abs_err === 0 ? '< 1e-15' : z.abs_err.toExponential(2)}</code></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: STIELTJES-HANKEL MATRICES & CRITICAL LINE */}
      {tab === 'hankel' && (
        <div style={{ display: 'grid', gap: '1rem' }}>
          <div className="prl-viz-controls">
            <span style={{ fontSize: '0.82rem', fontWeight: 700 }}>Função analisada (F(z) = f(1/2 + √z)):</span>
            {(
              [
                ['true', 'ξ(s) real (160 dps, sem zeros)'],
                ['ce0', 'Contraexemplo σ=0,35, τ=10'],
                ['ce1', 'Contraexemplo σ=0,20, τ=14,13'],
                ['ce2', 'Contraexemplo σ=0,05, τ=14,13'],
              ] as const
            ).map(([id, lbl]) => (
              <button
                key={id}
                type="button"
                className={`prl-btn ${hankelMode === id ? 'prl-btn-primary' : ''}`}
                onClick={() => setHankelMode(id)}
              >
                {lbl}
              </button>
            ))}
          </div>

          {activeCounterexample && (
            <div className="prl-obs-integrity" style={{ borderColor: 'var(--prl-con)' }}>
              <strong>Contraexemplo simétrico positivo em ℝ:</strong>{' '}
              <code>f(s) = ξ(s)·Q_{'{'}{activeCounterexample.sigma}, {activeCounterexample.tau}{'}'}(s − 1/2)</code> satisfaz{' '}
              <code>f(s) = f(1 − s)</code> e <code>f(ℝ) &gt; 0</code>, mas possui 4 zeros fora da linha crítica — quebrando a
              positividade de <code>det H_r</code> em <code>r = {activeCounterexample.first_r_with_det_H_nonpositive}</code> e
              de <code>det H′_r</code> em <code>r = {activeCounterexample.first_r_with_det_Hp_nonpositive}</code>!
            </div>
          )}

          <div style={{ overflowX: 'auto' }}>
            <table className="prl-table" style={{ marginTop: 0 }}>
              <thead>
                <tr>
                  <th>Ordem r</th>
                  <th>det(H_r) (160 dps)</th>
                  <th>Status H_r</th>
                  <th>det(H′_r) (160 dps)</th>
                  <th>Status H′_r</th>
                  <th>λ_min escalado (float64)</th>
                </tr>
              </thead>
              <tbody>
                {activeHankelRows.map((row) => (
                  <tr key={row.r}>
                    <td><code>r = {row.r}</code></td>
                    <td><code>{row.det_H_str}</code></td>
                    <td>
                      <span className={`prl-pill ${row.det_H_positive ? 'prl-pill-ok' : 'prl-pill-warn'}`}>
                        {row.det_H_positive ? '> 0 (positivo)' : '≤ 0 (VIOLADO)'}
                      </span>
                    </td>
                    <td><code>{row.det_Hp_str}</code></td>
                    <td>
                      <span className={`prl-pill ${row.det_Hp_positive ? 'prl-pill-ok' : 'prl-pill-warn'}`}>
                        {row.det_Hp_positive ? '> 0 (positivo)' : '≤ 0 (VIOLADO)'}
                      </span>
                    </td>
                    <td>
                      <code>{row.min_scaled_eig_H.toExponential(2)}</code>
                      {hankelMode === 'true' && row.r >= 9 && (
                        <span style={{ fontSize: '0.7rem', color: 'var(--prl-text-muted)', marginLeft: '0.35rem' }}>
                          (subfluxo float64; det exato &gt; 0 em 160 dps)
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div
            style={{
              padding: '0.8rem 0.95rem',
              borderRadius: '0.65rem',
              border: '1px solid var(--prl-border)',
              background: 'var(--prl-surface-alt)',
            }}
          >
            <div style={{ fontSize: '0.78rem', fontWeight: 700, marginBottom: '0.45rem', color: 'var(--prl-text-soft)' }}>
              Coeficientes de Li λ₁ … λ₁₂ (calculados sem zeros via ξ(1/(1−u)), todos &gt; 0):
            </div>
            <div className="prl-chip-list">
              {LI_COEFFICIENTS_NO_ZEROS.map((item) => (
                <span key={item.n} className="prl-chip">
                  λ_{item.n} = {item.lambda_n.toFixed(4)}
                </span>
              ))}
            </div>
          </div>

          <p style={{ margin: 0, fontSize: '0.78rem', color: 'var(--prl-text-muted)' }}>
            <strong>Fronteira epistêmica obrigatória (`THM-0020` / `QST-0007`):</strong> Pela teoria clássica de Stieltjes (1894),
            RH equivale a <code>H_r ≻ 0</code> e <code>H′_r ≻ 0</code> para <em>todo</em> <code>r ≥ 1</code>. Como ilustra o
            contraexemplo <code>σ = 0,05</code> (positivo até <code>r = 4</code>, negativo em <code>r = 5</code>), nenhuma
            verificação finita <code>r ≤ 10</code> demonstra a Hipótese de Riemann.
          </p>
        </div>
      )}
    </div>
  );
};
