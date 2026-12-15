import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  cAbs,
  FIRST_RIEMANN_ZEROS,
  PLANE_BOUNDS,
  REMOVABLE_PERIOD_T,
  buildCompositePhaseDecomposition,
  buildOscillators,
  buildPrimeSemiprimeDecomposition,
  buildTipToTailWalk,
  evaluateZetaAnalytic,
  formatComplex,
  type ArithmeticKind,
  type Complex,
  type ObservatoryMode,
} from '../../lib/arithmeticPhase';

const MODE_META: Record<
  ObservatoryMode,
  { label: string; shortFormula: string; description: string }
> = {
  dirichlet: {
    label: 'Série de Dirichlet parcial',
    shortFormula: 'S_N(s) = ∑_{n=1}^N n^{-s}',
    description:
      'Soma parcial direta dos osciladores n^{-s}. Converge absolutamente para σ > 1 e oscila/diverge para σ ≤ 1.',
  },
  eta: {
    label: 'Função eta η(s)',
    shortFormula: 'η_N(s) = ∑_{n=1}^N (−1)^{n−1} n^{-s}',
    description:
      'Série alternada de Dirichlet: os inteiros pares sofrem inversão de fase (+π), estendendo a convergência para todo σ > 0.',
  },
  zeta: {
    label: 'Zeta ζ(s) · Continuação analítica',
    shortFormula: 'ζ(s) via Euler–Maclaurin + cota |R_{N,M}(s)|',
    description:
      'Continuação meromorfa válida em ℂ \\ {1}, com tratamento explícito do polo simples s = 1 e das singularidades removíveis de (1 − 2^{1−s})⁻¹.',
  },
  'prime-semiprime': {
    label: 'Primos e semiprimos',
    shortFormula: 'S_P(s) = ∑_{Ω=1} p^{-s}  vs.  S_B(s) = ∑_{Ω=2} n^{-s}',
    description:
      'Separa a soma vetorial entre primos (Ω(n) = 1) e semiprimos (Ω(n) = 2), medindo interferência construtiva/destrutiva e ângulo relativo Δφ.',
  },
};

const PRESETS: ReadonlyArray<{
  id: string;
  label: string;
  sigma: number;
  t: number;
  recommendedMode?: ObservatoryMode;
  note: string;
}> = [
  {
    id: 'zero1',
    label: 'ρ₁ (1/2 + 14,135i)',
    sigma: 0.5,
    t: FIRST_RIEMANN_ZEROS[0].gamma,
    recommendedMode: 'zeta',
    note: 'Primeiro zero não trivial na reta crítica σ = 1/2.',
  },
  {
    id: 'zero2',
    label: 'ρ₂ (1/2 + 21,022i)',
    sigma: 0.5,
    t: FIRST_RIEMANN_ZEROS[1].gamma,
    recommendedMode: 'zeta',
    note: 'Segundo zero não trivial na reta crítica σ = 1/2.',
  },
  {
    id: 'zero3',
    label: 'ρ₃ (1/2 + 25,011i)',
    sigma: 0.5,
    t: FIRST_RIEMANN_ZEROS[2].gamma,
    recommendedMode: 'zeta',
    note: 'Terceiro zero não trivial na reta crítica σ = 1/2.',
  },
  {
    id: 'removable',
    label: 'Sing. removível 1 + 9,065i',
    sigma: 1.0,
    t: REMOVABLE_PERIOD_T,
    recommendedMode: 'zeta',
    note: 'Ponto s₁ = 1 + i·2π/ln 2 onde 1 − 2^{1−s} = 0; Euler–Maclaurin evita cancelamento 0/0.',
  },
  {
    id: 'pole',
    label: 'Polo s = 1',
    sigma: 1.0,
    t: 0.0,
    recommendedMode: 'zeta',
    note: 'Polo simples genuíno de ζ(s) com resíduo 1; η(1) = ln 2 permanece finita.',
  },
  {
    id: 'zeta2',
    label: 's = 2 (π²/6)',
    sigma: 2.0,
    t: 0.0,
    recommendedMode: 'dirichlet',
    note: 'Regime de convergência absoluta: ζ(2) = π²/6 ≈ 1,6449.',
  },
  {
    id: 'neg1',
    label: 's = −1 (−1/12)',
    sigma: -1.0,
    t: 0.0,
    recommendedMode: 'zeta',
    note: 'Continuação analítica para σ < 0: ζ(−1) = −1/12 ≈ −0,0833.',
  },
];

const QUICK_COMPOSITES = [6, 12, 15, 18, 24, 30] as const;

const KIND_COLOR: Record<ArithmeticKind, string> = {
  unit: '#94a3b8',
  prime: '#38bdf8',
  semiprime: '#f59e0b',
  higher: '#c084fc',
};

const KIND_LABEL: Record<ArithmeticKind, string> = {
  unit: 'Unidade (Ω=0)',
  prime: 'Primo (Ω=1)',
  semiprime: 'Semiprimo (Ω=2)',
  higher: 'Composto (Ω≥3)',
};

const FACTOR_PALETTE = ['#38bdf8', '#f59e0b', '#34d399', '#f472b6', '#a78bfa', '#fb7185'];

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}

function radToDeg(rad: number): number {
  return (rad * 180) / Math.PI;
}

/** Builds a smooth polyline path for a circular arc from a0 to a1 at radius r in SVG coordinates. */
function buildArcPath(
  cx: number,
  cy: number,
  r: number,
  a0: number,
  a1: number,
  samples = 28
): string {
  const pts: string[] = [];
  for (let i = 0; i <= samples; i++) {
    const frac = i / samples;
    const th = a0 + (a1 - a0) * frac;
    const x = cx + r * Math.cos(th);
    const y = cy - r * Math.sin(th);
    pts.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`);
  }
  return pts.join(' ');
}

/** Formats scientific notation cleanly for error control telemetry. */
function formatSci(v: number): string {
  if (!Number.isFinite(v)) return '∞';
  if (v === 0) return '0';
  if (v >= 1e-3 && v < 1e4) return v.toFixed(4);
  return v.toExponential(2);
}

export const ArithmeticPhaseObservatory: React.FC = () => {
  const [sigma, setSigma] = useState<number>(0.5);
  const [tVal, setTVal] = useState<number>(FIRST_RIEMANN_ZEROS[0].gamma);
  const [maxN, setMaxN] = useState<number>(30);
  const [mode, setMode] = useState<ObservatoryMode>('zeta');
  const [selectedN, setSelectedN] = useState<number>(12);
  const [isAnimating, setIsAnimating] = useState<boolean>(false);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [showContrastVector, setShowContrastVector] = useState<boolean>(false);

  const planeSvgRef = useRef<SVGSVGElement | null>(null);
  const draggingRef = useRef<boolean>(false);

  const s: Complex = useMemo(() => ({ re: sigma, im: tVal }), [sigma, tVal]);

  // Escape exits fullscreen
  useEffect(() => {
    if (!isFullscreen) return;
    const onKey = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape') setIsFullscreen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isFullscreen]);

  // Smooth t-sweep animation (all 3 panels synchronized at 60fps)
  useEffect(() => {
    if (!isAnimating) return;
    let rafId = 0;
    let lastTs = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;
      setTVal((prev) => {
        const next = prev + dt * 0.55;
        return next > PLANE_BOUNDS.tMax ? PLANE_BOUNDS.tMin : next;
      });
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isAnimating]);

  // Keep selectedN within [1, maxN]
  const activeN = Math.min(maxN, Math.max(1, selectedN));

  // Core synchronized computations
  const analytic = useMemo(() => evaluateZetaAnalytic(s, maxN), [s, maxN]);
  const oscillators = useMemo(() => buildOscillators(maxN, s, mode), [maxN, s, mode]);
  const mainWalk = useMemo(() => buildTipToTailWalk(oscillators), [oscillators]);
  const psDecomp = useMemo(() => buildPrimeSemiprimeDecomposition(oscillators), [oscillators]);
  const compositeDecomp = useMemo(
    () => buildCompositePhaseDecomposition(activeN, s),
    [activeN, s]
  );

  // Precomputed background |zeta(s)| luminance field on Panel 1 (computed ONCE!)
  const planeW = 460;
  const planeH = 390;
  const pPadL = 46;
  const pPadR = 18;
  const pPadT = 18;
  const pPadB = 38;
  const pInnerW = planeW - pPadL - pPadR;
  const pInnerH = planeH - pPadT - pPadB;

  const mapSigmaToX = (sg: number) =>
    pPadL + ((sg - PLANE_BOUNDS.sigmaMin) / (PLANE_BOUNDS.sigmaMax - PLANE_BOUNDS.sigmaMin)) * pInnerW;
  const mapTToY = (tv: number) =>
    pPadT + (1 - (tv - PLANE_BOUNDS.tMin) / (PLANE_BOUNDS.tMax - PLANE_BOUNDS.tMin)) * pInnerH;

  const fieldCells = useMemo(() => {
    const cols = 30;
    const rows = 34;
    const cellW = pInnerW / cols;
    const cellH = pInnerH / rows;
    const cells: Array<{ x: number; y: number; w: number; h: number; fill: string }> = [];
    for (let r = 0; r < rows; r++) {
      const tv =
        PLANE_BOUNDS.tMax - ((r + 0.5) / rows) * (PLANE_BOUNDS.tMax - PLANE_BOUNDS.tMin);
      for (let cIdx = 0; cIdx < cols; cIdx++) {
        const sg =
          PLANE_BOUNDS.sigmaMin +
          ((cIdx + 0.5) / cols) * (PLANE_BOUNDS.sigmaMax - PLANE_BOUNDS.sigmaMin);
        const res = evaluateZetaAnalytic({ re: sg, im: tv });
        const mag = res.zeta ? cAbs(res.zeta) : 12;
        // Log-scaled intensity: dark wells near zeros (mag < 0.25), luminous glow near pole
        const intensity = clamp(Math.log1p(mag) / Math.log1p(6), 0, 1);
        const isWell = mag < 0.35;
        const fill = isWell
          ? `rgba(56, 189, 248, ${(0.24 * (1 - mag / 0.35)).toFixed(3)})`
          : `rgba(148, 163, 184, ${(0.04 + 0.14 * intensity).toFixed(3)})`;
        cells.push({
          x: pPadL + cIdx * cellW,
          y: pPadT + r * cellH,
          w: cellW + 0.6,
          h: cellH + 0.6,
          fill,
        });
      }
    }
    return cells;
  }, [pInnerW, pInnerH]);

  // Pointer dragging on Panel 1
  const updateFromPointer = (clientX: number, clientY: number) => {
    const svg = planeSvgRef.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const sx = ((clientX - rect.left) / rect.width) * planeW;
    const sy = ((clientY - rect.top) / rect.height) * planeH;
    const newSigma =
      PLANE_BOUNDS.sigmaMin +
      ((sx - pPadL) / pInnerW) * (PLANE_BOUNDS.sigmaMax - PLANE_BOUNDS.sigmaMin);
    const newT =
      PLANE_BOUNDS.tMin +
      (1 - (sy - pPadT) / pInnerH) * (PLANE_BOUNDS.tMax - PLANE_BOUNDS.tMin);
    const clampedSigma = clamp(newSigma, PLANE_BOUNDS.sigmaMin, PLANE_BOUNDS.sigmaMax);
    // Gentle magnetic snap onto the critical line sigma = 0.5 when within 0.025
    const snappedSigma = Math.abs(clampedSigma - 0.5) < 0.025 ? 0.5 : clampedSigma;
    setSigma(Number(snappedSigma.toFixed(3)));
    setTVal(Number(clamp(newT, PLANE_BOUNDS.tMin, PLANE_BOUNDS.tMax).toFixed(3)));
  };

  const handlePlanePointerDown = (ev: React.PointerEvent<SVGSVGElement>) => {
    setIsAnimating(false);
    draggingRef.current = true;
    try {
      ev.currentTarget.setPointerCapture(ev.pointerId);
    } catch {
      // ignore synthetic pointer events without active capture
    }
    updateFromPointer(ev.clientX, ev.clientY);
  };

  const handlePlanePointerMove = (ev: React.PointerEvent<SVGSVGElement>) => {
    if (!draggingRef.current) return;
    updateFromPointer(ev.clientX, ev.clientY);
  };

  const handlePlanePointerUp = (ev: React.PointerEvent<SVGSVGElement>) => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    try {
      ev.currentTarget.releasePointerCapture(ev.pointerId);
    } catch {
      // ignore
    }
  };

  const handlePlaneKeyDown = (ev: React.KeyboardEvent<SVGSVGElement>) => {
    const stepSigma = ev.shiftKey ? 0.1 : 0.02;
    const stepT = ev.shiftKey ? 1.0 : 0.15;
    if (ev.key === 'ArrowLeft') {
      ev.preventDefault();
      setSigma((v) => Number(clamp(v - stepSigma, PLANE_BOUNDS.sigmaMin, PLANE_BOUNDS.sigmaMax).toFixed(3)));
    } else if (ev.key === 'ArrowRight') {
      ev.preventDefault();
      setSigma((v) => Number(clamp(v + stepSigma, PLANE_BOUNDS.sigmaMin, PLANE_BOUNDS.sigmaMax).toFixed(3)));
    } else if (ev.key === 'ArrowUp') {
      ev.preventDefault();
      setTVal((v) => Number(clamp(v + stepT, PLANE_BOUNDS.tMin, PLANE_BOUNDS.tMax).toFixed(3)));
    } else if (ev.key === 'ArrowDown') {
      ev.preventDefault();
      setTVal((v) => Number(clamp(v - stepT, PLANE_BOUNDS.tMin, PLANE_BOUNDS.tMax).toFixed(3)));
    }
  };

  // Panel 3: Output complex plane scaling (collects all visible points for active mode)
  const walkW = 460;
  const walkH = 390;
  const wPad = 36;
  const walkViewport = useMemo(() => {
    const pts: Complex[] = [{ re: 0, im: 0 }];
    if (mode === 'prime-semiprime') {
      for (const v of psDecomp.primeWalk) pts.push(v.to);
      for (const v of psDecomp.semiprimeWalk) pts.push(v.to);
      pts.push(psDecomp.combinedPB);
      if (showContrastVector) pts.push(psDecomp.contrastPB);
    } else {
      for (const v of mainWalk.vertices) pts.push(v.to);
      if (mode === 'eta') pts.push(analytic.eta);
      if ((mode === 'zeta' || mode === 'dirichlet') && analytic.zeta && cAbs(analytic.zeta) < 40) {
        pts.push(analytic.zeta);
      }
    }

    let minRe = -0.6;
    let maxRe = 1.4;
    let minIm = -1.0;
    let maxIm = 1.0;
    for (const p of pts) {
      if (!Number.isFinite(p.re) || !Number.isFinite(p.im)) continue;
      if (p.re < minRe) minRe = p.re;
      if (p.re > maxRe) maxRe = p.re;
      if (p.im < minIm) minIm = p.im;
      if (p.im > maxIm) maxIm = p.im;
    }

    const spanRe = Math.max(0.5, maxRe - minRe);
    const spanIm = Math.max(0.5, maxIm - minIm);
    const midRe = (minRe + maxRe) / 2;
    const midIm = (minIm + maxIm) / 2;
    const availW = walkW - 2 * wPad;
    const availH = walkH - 2 * wPad;
    // Uniform isotropic scale so angles and vector lengths are never distorted!
    const scale = Math.min(availW / (spanRe * 1.18), availH / (spanIm * 1.18));

    const toX = (re: number) => walkW / 2 + (re - midRe) * scale;
    const toY = (im: number) => walkH / 2 - (im - midIm) * scale;
    const originX = toX(0);
    const originY = toY(0);
    const maxRadius = Math.max(
      1,
      ...pts.filter((p) => Number.isFinite(p.re) && Number.isFinite(p.im)).map((p) => cAbs(p))
    );
    const ringStep =
      maxRadius > 15 ? 5 : maxRadius > 6 ? 2 : maxRadius > 2.2 ? 1 : 0.5;
    const rings: number[] = [];
    for (let r = ringStep; r <= maxRadius * 1.1; r += ringStep) {
      if (rings.length < 5) rings.push(r);
    }

    return { toX, toY, originX, originY, scale, rings };
  }, [mode, mainWalk, psDecomp, analytic, showContrastVector]);

  // Mode resultant readout
  const primaryResultant: Complex | null = useMemo(() => {
    if (mode === 'zeta') return analytic.zeta;
    if (mode === 'prime-semiprime') return psDecomp.combinedPB;
    return mainWalk.resultant;
  }, [mode, analytic, psDecomp, mainWalk]);

  const truncationDiff: number | null = useMemo(() => {
    if (mode === 'eta') return cAbs({ re: mainWalk.resultant.re - analytic.eta.re, im: mainWalk.resultant.im - analytic.eta.im });
    if ((mode === 'dirichlet' || mode === 'zeta') && analytic.zeta) {
      return cAbs({ re: mainWalk.resultant.re - analytic.zeta.re, im: mainWalk.resultant.im - analytic.zeta.im });
    }
    return null;
  }, [mode, mainWalk, analytic]);

  // Normalization scale for oscillator dial radii (so pointers stay legible even for sigma < 0!)
  const maxOscAmp = useMemo(
    () => Math.max(1, ...oscillators.map((o) => o.amplitude)),
    [oscillators]
  );

  // Removable singularity markers visible in plane
  const removableMarkers = useMemo(() => {
    const out: Array<{ k: number; t: number }> = [];
    for (let k = 1; k * REMOVABLE_PERIOD_T <= PLANE_BOUNDS.tMax; k++) {
      out.push({ k, t: k * REMOVABLE_PERIOD_T });
    }
    return out;
  }, []);

  const singularityBadgeClass =
    analytic.singularity === 'pole_s1'
      ? 'prl-pill prl-pill-danger'
      : analytic.singularity === 'near_pole_s1' ||
          analytic.singularity === 'removable_eta_singularity'
        ? 'prl-pill prl-pill-warn'
        : 'prl-pill prl-pill-ok';

  // Composite composition diagram geometry
  const compCx = 165;
  const compCy = 138;
  const compMaxR = 96;
  const compMaxAmp = Math.max(
    1,
    compositeDecomp.finalAmplitude,
    ...compositeDecomp.steps.map((st) => st.cumulativeAmplitude)
  );

  const selectedOsc = oscillators[activeN - 1] ?? oscillators[0];
  const selectedWalkVertex =
    mode === 'prime-semiprime'
      ? (psDecomp.primeWalk.find((v) => v.n === activeN) ??
          psDecomp.semiprimeWalk.find((v) => v.n === activeN) ??
          null)
      : (mainWalk.vertices.find((v) => v.n === activeN) ?? null);

  return (
    <section
      className={`prl-viz-card prl-phase-obs${isFullscreen ? ' prl-viz-stage-fullscreen' : ''}`}
      aria-label="Observatório de Fases Aritméticas com três painéis sincronizados"
    >
      {/* Header & Top Bar */}
      <div className="prl-phase-head">
        <div>
          <div className="prl-phase-eyebrow">
            Observatório Interativo · Engenharia Visual (ENG) · 3 Painéis Sincronizados
          </div>
          <h2 className="prl-phase-title">ArithmeticPhaseObservatory</h2>
        </div>
        <div className="prl-phase-head-actions">
          <span className="prl-pill">
            s = {sigma.toFixed(3)} + {tVal.toFixed(3)}i
          </span>
          {Math.abs(sigma - 0.5) < 0.002 && (
            <span className="prl-pill prl-pill-ok">Reta crítica σ = 1/2</span>
          )}
          <span className={singularityBadgeClass}>
            {analytic.singularity === 'pole_s1'
              ? 'Polo s = 1'
              : analytic.singularity === 'near_pole_s1'
                ? 'Perto do polo s = 1'
                : analytic.singularity === 'removable_eta_singularity'
                  ? 'Sing. removível 1 − 2^{1−s} = 0'
                  : 'Região regular'}
          </span>
          <button
            type="button"
            className="prl-btn"
            onClick={() => setIsFullscreen((v) => !v)}
            aria-pressed={isFullscreen}
          >
            {isFullscreen ? 'Sair da tela cheia (Esc)' : 'Tela cheia'}
          </button>
        </div>
      </div>

      {/* Mode Selector Tabs */}
      <div className="prl-phase-modes" role="tablist" aria-label="Modos de cálculo do observatório">
        {(Object.keys(MODE_META) as ObservatoryMode[]).map((mKey) => {
          const m = MODE_META[mKey];
          const active = mode === mKey;
          return (
            <button
              key={mKey}
              type="button"
              role="tab"
              aria-selected={active}
              className={`prl-btn prl-phase-mode-btn${active ? ' prl-btn-primary' : ''}`}
              onClick={() => setMode(mKey)}
            >
              <span>{m.label}</span>
              <code>{m.shortFormula}</code>
            </button>
          );
        })}
      </div>

      <p className="prl-phase-mode-desc">{MODE_META[mode].description}</p>

      {/* Synchronized Parameter Controls & Presets */}
      <div className="prl-phase-controls">
        <label className="prl-phase-slider-group">
          <span>
            σ = Re(s): <strong>{sigma.toFixed(3)}</strong>
          </span>
          <input
            type="range"
            aria-label="Parte real sigma"
            min={PLANE_BOUNDS.sigmaMin}
            max={PLANE_BOUNDS.sigmaMax}
            step={0.01}
            value={sigma}
            onChange={(ev) => {
              setIsAnimating(false);
              setSigma(Number(ev.target.value));
            }}
          />
        </label>

        <label className="prl-phase-slider-group">
          <span>
            t = Im(s): <strong>{tVal.toFixed(3)}</strong>
          </span>
          <input
            type="range"
            aria-label="Parte imaginária t"
            min={PLANE_BOUNDS.tMin}
            max={PLANE_BOUNDS.tMax}
            step={0.01}
            value={tVal}
            onChange={(ev) => {
              setIsAnimating(false);
              setTVal(Number(ev.target.value));
            }}
          />
        </label>

        <label className="prl-phase-slider-group prl-phase-slider-compact">
          <span>
            Osciladores N: <strong>{maxN}</strong>
          </span>
          <input
            type="range"
            aria-label="Quantidade de osciladores N"
            min={12}
            max={60}
            step={1}
            value={maxN}
            onChange={(ev) => setMaxN(Number(ev.target.value))}
          />
        </label>

        <div className="prl-phase-action-row">
          <button
            type="button"
            className={`prl-btn${Math.abs(sigma - 0.5) < 0.002 ? ' prl-btn-primary' : ''}`}
            onClick={() => setSigma(0.5)}
          >
            Fixar σ = 1/2
          </button>
          <button
            type="button"
            className={`prl-btn${isAnimating ? ' prl-btn-primary' : ''}`}
            onClick={() => setIsAnimating((v) => !v)}
            aria-pressed={isAnimating}
          >
            {isAnimating ? '⏸ Pausar varredura t' : '▶ Animar t'}
          </button>
          {mode === 'prime-semiprime' && (
            <button
              type="button"
              className={`prl-btn${showContrastVector ? ' prl-btn-primary' : ''}`}
              onClick={() => setShowContrastVector((v) => !v)}
              aria-pressed={showContrastVector}
            >
              {showContrastVector ? 'Ocultar S_P − S_B' : 'Mostrar contraste S_P − S_B'}
            </button>
          )}
        </div>
      </div>

      {/* Presets Strip */}
      <div className="prl-phase-presets" aria-label="Pontos notáveis no plano complexo">
        <span className="prl-phase-presets-label">Pontos notáveis:</span>
        {PRESETS.map((pr) => (
          <button
            key={pr.id}
            type="button"
            className="prl-btn prl-phase-preset-btn"
            title={pr.note}
            onClick={() => {
              setIsAnimating(false);
              setSigma(pr.sigma);
              setTVal(pr.t);
              if (pr.recommendedMode && (pr.id === 'pole' || pr.id === 'removable' || pr.id === 'neg1')) {
                setMode(pr.recommendedMode);
              }
            }}
          >
            {pr.label}
          </button>
        ))}
      </div>

      {/* Top Row: Panel 1 (Input s-plane) + Panel 3 (Tip-to-tail interference walk) */}
      <div className="prl-phase-top-grid">
        {/* PANEL 1: Complex Input Plane */}
        <div className="prl-phase-panel" data-panel="input-plane">
          <div className="prl-phase-panel-head">
            <h3>1. Plano Complexo de Entrada (s = σ + it)</h3>
            <span className="prl-phase-panel-hint">Arraste o ponto ou use as setas do teclado</span>
          </div>

          <svg
            ref={planeSvgRef}
            viewBox={`0 0 ${planeW} ${planeH}`}
            className="prl-phase-svg prl-phase-plane-svg"
            role="application"
            tabIndex={0}
            aria-label={`Plano complexo interativo de s = sigma + it. Posição atual: sigma = ${sigma.toFixed(3)}, t = ${tVal.toFixed(3)}. Use as setas ou arraste para mover.`}
            onPointerDown={handlePlanePointerDown}
            onPointerMove={handlePlanePointerMove}
            onPointerUp={handlePlanePointerUp}
            onPointerCancel={handlePlanePointerUp}
            onKeyDown={handlePlaneKeyDown}
          >
            {/* Background |zeta(s)| field */}
            <g aria-hidden="true">
              {fieldCells.map((cell, idx) => (
                <rect
                  key={idx}
                  x={cell.x}
                  y={cell.y}
                  width={cell.w}
                  height={cell.h}
                  fill={cell.fill}
                />
              ))}
            </g>

            {/* Critical Strip 0 < sigma < 1 */}
            <rect
              x={mapSigmaToX(0)}
              y={pPadT}
              width={mapSigmaToX(1) - mapSigmaToX(0)}
              height={pInnerH}
              fill="rgba(56, 189, 248, 0.09)"
              stroke="rgba(56, 189, 248, 0.25)"
              strokeDasharray="4 4"
            />

            {/* Coordinate grid lines */}
            {[-2, -1, 0, 0.5, 1, 1.5, 2].map((sg) => {
              const x = mapSigmaToX(sg);
              const isCritical = sg === 0.5;
              const isOne = sg === 1;
              return (
                <g key={`sg-${sg}`}>
                  <line
                    x1={x}
                    y1={pPadT}
                    x2={x}
                    y2={planeH - pPadB}
                    stroke={
                      isCritical
                        ? '#38bdf8'
                        : isOne
                          ? '#f59e0b'
                          : 'rgba(148, 163, 184, 0.24)'
                    }
                    strokeWidth={isCritical ? 2.2 : isOne ? 1.4 : 1}
                    strokeDasharray={isOne ? '5 4' : undefined}
                  />
                  <text
                    x={x}
                    y={planeH - pPadB + 15}
                    textAnchor="middle"
                    fontSize={isCritical ? 11 : 10}
                    fontWeight={isCritical ? 700 : 500}
                    fill={isCritical ? '#38bdf8' : isOne ? '#f59e0b' : '#94a3b8'}
                  >
                    {sg === 0.5 ? '½' : sg}
                  </text>
                </g>
              );
            })}

            {[0, 10, 20, 30, 40, 50].map((tv) => {
              const y = mapTToY(tv);
              return (
                <g key={`t-${tv}`}>
                  <line
                    x1={pPadL}
                    y1={y}
                    x2={planeW - pPadR}
                    y2={y}
                    stroke="rgba(148, 163, 184, 0.2)"
                    strokeWidth={1}
                  />
                  <text
                    x={pPadL - 8}
                    y={y + 3.5}
                    textAnchor="end"
                    fontSize={10}
                    fill="#94a3b8"
                  >
                    {tv}i
                  </text>
                </g>
              );
            })}

            {/* Labels for regions */}
            <text
              x={mapSigmaToX(0.5)}
              y={pPadT + 13}
              textAnchor="middle"
              fontSize={10}
              fontWeight={700}
              fill="#38bdf8"
            >
              Reta crítica σ = 1/2
            </text>
            <text
              x={mapSigmaToX(1.78)}
              y={pPadT + 13}
              textAnchor="middle"
              fontSize={9.5}
              fill="#94a3b8"
            >
              σ &gt; 1 (convergente)
            </text>

            {/* Trivial zero marker s = -2 */}
            <circle
              cx={mapSigmaToX(-2)}
              cy={mapTToY(0)}
              r={4.5}
              fill="none"
              stroke="#a78bfa"
              strokeWidth={1.6}
            />
            <text
              x={mapSigmaToX(-2) + 6}
              y={mapTToY(0) - 6}
              fontSize={9}
              fill="#c084fc"
            >
              zero trivial (−2)
            </text>

            {/* Removable singularities of 1 - 2^{1-s} on sigma = 1 */}
            {removableMarkers.map((rm) => (
              <g key={`rm-${rm.k}`}>
                <circle
                  cx={mapSigmaToX(1)}
                  cy={mapTToY(rm.t)}
                  r={4}
                  fill="rgba(245, 158, 11, 0.16)"
                  stroke="#f59e0b"
                  strokeWidth={1.4}
                />
              </g>
            ))}

            {/* Genuine simple pole at s = 1 + 0i */}
            <g>
              <circle
                cx={mapSigmaToX(1)}
                cy={mapTToY(0)}
                r={7}
                fill="rgba(244, 63, 94, 0.25)"
                stroke="#f43f5e"
                strokeWidth={2}
              />
              <text
                x={mapSigmaToX(1) + 10}
                y={mapTToY(0) - 5}
                fontSize={9.5}
                fontWeight={700}
                fill="#fb7185"
              >
                polo s = 1
              </text>
            </g>

            {/* First 10 Riemann zeros on critical line */}
            {FIRST_RIEMANN_ZEROS.map((z) => {
              const cx = mapSigmaToX(0.5);
              const cy = mapTToY(z.gamma);
              const near = Math.hypot(sigma - 0.5, tVal - z.gamma) < 0.6;
              return (
                <g key={`zero-${z.index}`}>
                  <circle
                    cx={cx}
                    cy={cy}
                    r={near ? 5.5 : 3.6}
                    fill={near ? '#34d399' : '#0ea5e9'}
                    stroke="#020617"
                    strokeWidth={1.2}
                  />
                  {z.index <= 4 && (
                    <text x={cx - 9} y={cy + 3} textAnchor="end" fontSize={9} fill="#7dd3fc">
                      ρ{z.index}
                    </text>
                  )}
                </g>
              );
            })}

            {/* Live crosshairs and draggable point s = sigma + i*t */}
            <line
              x1={mapSigmaToX(sigma)}
              y1={pPadT}
              x2={mapSigmaToX(sigma)}
              y2={planeH - pPadB}
              stroke="rgba(52, 211, 153, 0.45)"
              strokeDasharray="3 3"
            />
            <line
              x1={pPadL}
              y1={mapTToY(tVal)}
              x2={planeW - pPadR}
              y2={mapTToY(tVal)}
              stroke="rgba(52, 211, 153, 0.45)"
              strokeDasharray="3 3"
            />
            <circle
              cx={mapSigmaToX(sigma)}
              cy={mapTToY(tVal)}
              r={11}
              fill="rgba(52, 211, 153, 0.22)"
              stroke="#34d399"
              strokeWidth={1.5}
            />
            <circle
              cx={mapSigmaToX(sigma)}
              cy={mapTToY(tVal)}
              r={5.2}
              fill="#34d399"
              stroke="#020617"
              strokeWidth={1.5}
            />

            {/* Axis labels */}
            <text
              x={pPadL + pInnerW / 2}
              y={planeH - 6}
              textAnchor="middle"
              fontSize={10.5}
              fill="#cbd5e1"
            >
              σ = Re(s)
            </text>
            <text
              x={14}
              y={pPadT + pInnerH / 2}
              textAnchor="middle"
              fontSize={10.5}
              fill="#cbd5e1"
              transform={`rotate(-90 14 ${pPadT + pInnerH / 2})`}
            >
              t = Im(s)
            </text>
          </svg>

          <div className="prl-phase-legend">
            <span>
              <i style={{ background: '#38bdf8' }} /> Zeros ρ₁…ρ₁₀ na reta crítica
            </span>
            <span>
              <i style={{ background: '#f43f5e' }} /> Polo simples s = 1
            </span>
            <span>
              <i style={{ background: '#f59e0b' }} /> Sing. removíveis 1 + i·2πk/ln 2
            </span>
          </div>
        </div>

        {/* PANEL 3: Tip-to-Tail Vector Sum & Interference */}
        <div className="prl-phase-panel" data-panel="vector-chain">
          <div className="prl-phase-panel-head">
            <h3>3. Soma Vetorial Encadeada & Interferência</h3>
            <span className="prl-phase-panel-hint">
              {mode === 'prime-semiprime'
                ? 'Cadeias paralelas: Primos (ciano) vs. Semiprimos (âmbar)'
                : `Encadeamento de N = ${maxN} vetores ponta-a-cauda`}
            </span>
          </div>

          <svg
            viewBox={`0 0 ${walkW} ${walkH}`}
            className="prl-phase-svg"
            role="img"
            aria-label={`Soma vetorial encadeada no modo ${MODE_META[mode].label}. Resultante: ${formatComplex(primaryResultant, 3)}.`}
          >
            <defs>
              <marker
                id="prl-arr-res"
                markerWidth="8"
                markerHeight="8"
                refX="6.5"
                refY="3.5"
                orient="auto"
              >
                <polygon points="0 0, 7 3.5, 0 7" fill="#34d399" />
              </marker>
              <marker
                id="prl-arr-prime"
                markerWidth="8"
                markerHeight="8"
                refX="6.5"
                refY="3.5"
                orient="auto"
              >
                <polygon points="0 0, 7 3.5, 0 7" fill="#38bdf8" />
              </marker>
              <marker
                id="prl-arr-semi"
                markerWidth="8"
                markerHeight="8"
                refX="6.5"
                refY="3.5"
                orient="auto"
              >
                <polygon points="0 0, 7 3.5, 0 7" fill="#f59e0b" />
              </marker>
              <marker
                id="prl-arr-bridge"
                markerWidth="8"
                markerHeight="8"
                refX="6.5"
                refY="3.5"
                orient="auto"
              >
                <polygon points="0 0, 7 3.5, 0 7" fill="#f472b6" />
              </marker>
            </defs>

            {/* Concentric modulus rings around origin */}
            {walkViewport.rings.map((r) => (
              <g key={`ring-${r}`}>
                <circle
                  cx={walkViewport.originX}
                  cy={walkViewport.originY}
                  r={r * walkViewport.scale}
                  fill="none"
                  stroke="rgba(148, 163, 184, 0.16)"
                  strokeDasharray="3 4"
                />
                <text
                  x={walkViewport.originX + r * walkViewport.scale + 3}
                  y={walkViewport.originY - 3}
                  fontSize={9}
                  fill="#64748b"
                >
                  |z|={r}
                </text>
              </g>
            ))}

            {/* Origin axes */}
            <line
              x1={10}
              y1={walkViewport.originY}
              x2={walkW - 10}
              y2={walkViewport.originY}
              stroke="rgba(148, 163, 184, 0.35)"
              strokeWidth={1}
            />
            <line
              x1={walkViewport.originX}
              y1={10}
              x2={walkViewport.originX}
              y2={walkH - 10}
              stroke="rgba(148, 163, 184, 0.35)"
              strokeWidth={1}
            />
            <circle cx={walkViewport.originX} cy={walkViewport.originY} r={3.5} fill="#e2e8f0" />

            {/* Mode-specific chained vector paths */}
            {mode === 'prime-semiprime' ? (
              <>
                {/* Prime chain S_P */}
                {psDecomp.primeWalk.slice(1).map((v) => {
                  const isSel = v.n === activeN;
                  return (
                    <line
                      key={`pw-${v.n}`}
                      x1={walkViewport.toX(v.from.re)}
                      y1={walkViewport.toY(v.from.im)}
                      x2={walkViewport.toX(v.to.re)}
                      y2={walkViewport.toY(v.to.im)}
                      stroke={isSel ? '#ffffff' : '#38bdf8'}
                      strokeWidth={isSel ? 3.2 : 1.7}
                      strokeOpacity={isSel ? 1 : 0.85}
                    />
                  );
                })}
                {/* Semiprime chain S_B */}
                {psDecomp.semiprimeWalk.slice(1).map((v) => {
                  const isSel = v.n === activeN;
                  return (
                    <line
                      key={`bw-${v.n}`}
                      x1={walkViewport.toX(v.from.re)}
                      y1={walkViewport.toY(v.from.im)}
                      x2={walkViewport.toX(v.to.re)}
                      y2={walkViewport.toY(v.to.im)}
                      stroke={isSel ? '#ffffff' : '#f59e0b'}
                      strokeWidth={isSel ? 3.2 : 1.7}
                      strokeOpacity={isSel ? 1 : 0.85}
                    />
                  );
                })}
                {/* Resultant arrows S_P, S_B, and S_P + S_B */}
                <line
                  x1={walkViewport.originX}
                  y1={walkViewport.originY}
                  x2={walkViewport.toX(psDecomp.primeSum.re)}
                  y2={walkViewport.toY(psDecomp.primeSum.im)}
                  stroke="#38bdf8"
                  strokeWidth={2.5}
                  markerEnd="url(#prl-arr-prime)"
                />
                <line
                  x1={walkViewport.originX}
                  y1={walkViewport.originY}
                  x2={walkViewport.toX(psDecomp.semiprimeSum.re)}
                  y2={walkViewport.toY(psDecomp.semiprimeSum.im)}
                  stroke="#f59e0b"
                  strokeWidth={2.5}
                  markerEnd="url(#prl-arr-semi)"
                />
                <line
                  x1={walkViewport.originX}
                  y1={walkViewport.originY}
                  x2={walkViewport.toX(psDecomp.combinedPB.re)}
                  y2={walkViewport.toY(psDecomp.combinedPB.im)}
                  stroke="#34d399"
                  strokeWidth={2.6}
                  strokeDasharray="6 3"
                  markerEnd="url(#prl-arr-res)"
                />
                {showContrastVector && (
                  <line
                    x1={walkViewport.originX}
                    y1={walkViewport.originY}
                    x2={walkViewport.toX(psDecomp.contrastPB.re)}
                    y2={walkViewport.toY(psDecomp.contrastPB.im)}
                    stroke="#f472b6"
                    strokeWidth={2.1}
                    strokeDasharray="4 3"
                    markerEnd="url(#prl-arr-bridge)"
                  />
                )}
              </>
            ) : (
              <>
                {/* Main tip-to-tail chain */}
                {mainWalk.vertices.slice(1).map((v) => {
                  const isSel = v.n === activeN;
                  const segColor =
                    v.kind === 'origin' ? '#94a3b8' : KIND_COLOR[v.kind];
                  return (
                    <g key={`mw-${v.n}`}>
                      <line
                        x1={walkViewport.toX(v.from.re)}
                        y1={walkViewport.toY(v.from.im)}
                        x2={walkViewport.toX(v.to.re)}
                        y2={walkViewport.toY(v.to.im)}
                        stroke={isSel ? '#ffffff' : segColor}
                        strokeWidth={isSel ? 3.5 : 1.75}
                        strokeOpacity={isSel ? 1 : 0.85}
                      />
                      <circle
                        cx={walkViewport.toX(v.to.re)}
                        cy={walkViewport.toY(v.to.im)}
                        r={isSel ? 4.4 : 2.1}
                        fill={isSel ? '#ffffff' : segColor}
                      />
                    </g>
                  );
                })}

                {/* Partial sum resultant vector */}
                <line
                  x1={walkViewport.originX}
                  y1={walkViewport.originY}
                  x2={walkViewport.toX(mainWalk.resultant.re)}
                  y2={walkViewport.toY(mainWalk.resultant.im)}
                  stroke="#34d399"
                  strokeWidth={2.6}
                  markerEnd="url(#prl-arr-res)"
                />

                {/* Exact analytic target & bridge */}
                {mode === 'eta' && (
                  <>
                    <line
                      x1={walkViewport.toX(mainWalk.resultant.re)}
                      y1={walkViewport.toY(mainWalk.resultant.im)}
                      x2={walkViewport.toX(analytic.eta.re)}
                      y2={walkViewport.toY(analytic.eta.im)}
                      stroke="#f472b6"
                      strokeWidth={1.6}
                      strokeDasharray="4 3"
                      markerEnd="url(#prl-arr-bridge)"
                    />
                    <circle
                      cx={walkViewport.toX(analytic.eta.re)}
                      cy={walkViewport.toY(analytic.eta.im)}
                      r={5.2}
                      fill="#f472b6"
                      stroke="#020617"
                      strokeWidth={1.4}
                    />
                  </>
                )}

                {(mode === 'zeta' || mode === 'dirichlet') &&
                  analytic.zeta &&
                  cAbs(analytic.zeta) < 40 && (
                    <>
                      <line
                        x1={walkViewport.toX(mainWalk.resultant.re)}
                        y1={walkViewport.toY(mainWalk.resultant.im)}
                        x2={walkViewport.toX(analytic.zeta.re)}
                        y2={walkViewport.toY(analytic.zeta.im)}
                        stroke="#f472b6"
                        strokeWidth={mode === 'zeta' ? 2.2 : 1.4}
                        strokeDasharray="5 3"
                        markerEnd="url(#prl-arr-bridge)"
                      />
                      <circle
                        cx={walkViewport.toX(analytic.zeta.re)}
                        cy={walkViewport.toY(analytic.zeta.im)}
                        r={5.8}
                        fill="#f472b6"
                        stroke="#020617"
                        strokeWidth={1.5}
                      />
                    </>
                  )}
              </>
            )}

            {/* Selected vector beacon */}
            {selectedWalkVertex && (
              <circle
                cx={walkViewport.toX(selectedWalkVertex.to.re)}
                cy={walkViewport.toY(selectedWalkVertex.to.im)}
                r={7}
                fill="none"
                stroke="#ffffff"
                strokeWidth={1.6}
                strokeDasharray="2 2"
              />
            )}

            <text x={walkW - 14} y={walkViewport.originY - 6} textAnchor="end" fontSize={10} fill="#94a3b8">
              Re
            </text>
            <text x={walkViewport.originX + 8} y={20} fontSize={10} fill="#94a3b8">
              Im
            </text>
          </svg>

          <div className="prl-phase-legend">
            {mode === 'prime-semiprime' ? (
              <>
                <span>
                  <i style={{ background: '#38bdf8' }} /> S_P (primos, {psDecomp.primeCount})
                </span>
                <span>
                  <i style={{ background: '#f59e0b' }} /> S_B (semiprimos, {psDecomp.semiprimeCount})
                </span>
                <span>
                  <i style={{ background: '#34d399' }} /> Soma S_P + S_B
                </span>
              </>
            ) : (
              <>
                <span>
                  <i style={{ background: '#34d399' }} /> Resultante parcial (N={maxN})
                </span>
                <span>
                  <i style={{ background: '#f472b6' }} />{' '}
                  {mode === 'eta' ? 'Alvo analítico η(s)' : 'Continuação analítica ζ(s)'}
                </span>
                <span>
                  <i style={{ background: '#ffffff' }} /> Passo selecionado (n={activeN})
                </span>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Live Numeric Telemetry & Error Control Strip */}
      <div className="prl-phase-telemetry" aria-label="Telemetria numérica e controle de erro">
        <div className="prl-phase-metric">
          <span className="prl-phase-metric-k">
            {mode === 'eta'
              ? `Soma parcial η_${maxN}(s)`
              : mode === 'prime-semiprime'
                ? `Primos S_P(s) · |S_P| = ${cAbs(psDecomp.primeSum).toFixed(4)}`
                : `Soma parcial S_${maxN}(s)`}
          </span>
          <strong className="prl-phase-metric-v">
            {mode === 'prime-semiprime'
              ? formatComplex(psDecomp.primeSum, 4)
              : formatComplex(mainWalk.resultant, 4)}
          </strong>
        </div>

        <div className="prl-phase-metric">
          <span className="prl-phase-metric-k">
            {mode === 'prime-semiprime'
              ? `Semiprimos S_B(s) · |S_B| = ${cAbs(psDecomp.semiprimeSum).toFixed(4)}`
              : mode === 'eta'
                ? `Analítico η(s) · |η| = ${cAbs(analytic.eta).toFixed(4)}`
                : `Continuação ζ(s) · |ζ| = ${analytic.zeta ? cAbs(analytic.zeta).toFixed(4) : '∞'}`}
          </span>
          <strong className="prl-phase-metric-v">
            {mode === 'prime-semiprime'
              ? formatComplex(psDecomp.semiprimeSum, 4)
              : mode === 'eta'
                ? formatComplex(analytic.eta, 4)
                : formatComplex(analytic.zeta, 4)}
          </strong>
        </div>

        <div className="prl-phase-metric">
          <span className="prl-phase-metric-k">
            {mode === 'prime-semiprime'
              ? 'Ângulo relativo Δφ(S_P, S_B) · cos Δφ'
              : 'Erro de truncamento |parcial − analítico|'}
          </span>
          <strong className="prl-phase-metric-v">
            {mode === 'prime-semiprime'
              ? `${radToDeg(psDecomp.relativePhaseRad).toFixed(1)}° · cos = ${psDecomp.coherenceCos.toFixed(3)}`
              : truncationDiff !== null
                ? formatSci(truncationDiff)
                : '∞ (polo)'}
          </strong>
        </div>

        <div className="prl-phase-metric">
          <span className="prl-phase-metric-k">
            Cota de erro Euler–Maclaurin (N={analytic.emN}, M={analytic.emM})
          </span>
          <strong className="prl-phase-metric-v">
            |R| ≤ {formatSci(analytic.analyticRemainderBound)} · total ≤{' '}
            {formatSci(analytic.totalErrorBound)}
          </strong>
        </div>
      </div>

      {/* Singularity / Convergence Diagnostic Banner */}
      <div className={`prl-phase-notice prl-phase-notice-${analytic.singularity}`}>
        <strong>Diagnóstico analítico:</strong> {analytic.singularityNote}
        {analytic.laurentPrincipal && (
          <span>
            {' '}
            Parte principal 1/(s−1) + γ = <code>{formatComplex(analytic.laurentPrincipal, 4)}</code>.
          </span>
        )}
        {mode === 'dirichlet' && sigma <= 1 && (
          <span>
            {' '}
            Atenção: para σ ≤ 1, a série direta ∑ n⁻ˢ não converge; compare com os modos{' '}
            <em>Função eta</em> (σ &gt; 0) ou <em>Zeta · Continuação analítica</em>.
          </span>
        )}
      </div>

      {/* PANEL 2: Individual Oscillator Grid */}
      <div className="prl-phase-panel" data-panel="oscillator-grid">
        <div className="prl-phase-panel-head">
          <h3>2. Grade de Osciladores Individuais (n = 1 … {maxN})</h3>
          <span className="prl-phase-panel-hint">
            Clique em qualquer inteiro (especialmente compostos) para inspecionar a composição das
            rotações primas
          </span>
        </div>

        <div className="prl-phase-osc-grid">
          {oscillators.map((osc) => {
            const isSel = osc.n === activeN;
            const color = KIND_COLOR[osc.kind];
            const dialR = 22;
            const scaledLen = clamp((osc.amplitude / maxOscAmp) * dialR, 4.5, dialR);
            const px = 28 + scaledLen * Math.cos(osc.effectivePhase);
            const py = 28 - scaledLen * Math.sin(osc.effectivePhase);
            const rawPx = 28 + scaledLen * Math.cos(osc.wrappedPhase);
            const rawPy = 28 - scaledLen * Math.sin(osc.wrappedPhase);

            return (
              <button
                key={osc.n}
                type="button"
                className={`prl-phase-osc-card${isSel ? ' is-selected' : ''}${!osc.activeInMode ? ' is-muted' : ''}`}
                onClick={() => setSelectedN(osc.n)}
                aria-pressed={isSel}
                title={`n = ${osc.n} (${osc.factorizationLabel}) · ω = ln(${osc.n}) = ${osc.frequency.toFixed(3)} · |n^{-s}| = ${osc.amplitude.toFixed(3)}`}
              >
                <div className="prl-phase-osc-top">
                  <span className="prl-phase-osc-n" style={{ color }}>
                    n={osc.n}
                  </span>
                  <span className="prl-phase-osc-kind">
                    {osc.kind === 'prime'
                      ? 'P'
                      : osc.kind === 'semiprime'
                        ? 'B'
                        : osc.kind === 'unit'
                          ? '1'
                          : `Ω${osc.omegaBig}`}
                  </span>
                </div>

                <svg viewBox="0 0 56 56" className="prl-phase-dial" aria-hidden="true">
                  <circle
                    cx={28}
                    cy={28}
                    r={dialR}
                    fill="rgba(15, 23, 42, 0.45)"
                    stroke={isSel ? '#ffffff' : 'rgba(148, 163, 184, 0.28)'}
                    strokeWidth={isSel ? 1.6 : 1}
                  />
                  <line x1={6} y1={28} x2={50} y2={28} stroke="rgba(148, 163, 184, 0.16)" />
                  <line x1={28} y1={6} x2={28} y2={50} stroke="rgba(148, 163, 184, 0.16)" />
                  {/* In eta mode, show dashed unflipped phase on even n */}
                  {osc.sign === -1 && (
                    <line
                      x1={28}
                      y1={28}
                      x2={rawPx}
                      y2={rawPy}
                      stroke="rgba(148, 163, 184, 0.45)"
                      strokeWidth={1.1}
                      strokeDasharray="2 2"
                    />
                  )}
                  <line
                    x1={28}
                    y1={28}
                    x2={px}
                    y2={py}
                    stroke={color}
                    strokeWidth={2.2}
                    strokeLinecap="round"
                  />
                  <circle cx={px} cy={py} r={2.6} fill={color} />
                  <circle cx={28} cy={28} r={1.8} fill="#e2e8f0" />
                </svg>

                <div className="prl-phase-osc-meta">
                  <span className="prl-phase-osc-fact">{osc.factorizationLabel}</span>
                  <span className="prl-phase-osc-freq">ω={osc.frequency.toFixed(2)}</span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* COMPOSITE MULTIPLICATIVE ROTATION INSPECTOR */}
      <div className="prl-phase-panel prl-phase-composite" data-panel="composite-inspector">
        <div className="prl-phase-panel-head">
          <h3>
            Composição Multiplicativa do Ponteiro: n = {compositeDecomp.n} ({compositeDecomp.factorizationLabel})
          </h3>
          <div className="prl-phase-quick-composites">
            <span>Compostos rápidos:</span>
            {QUICK_COMPOSITES.filter((q) => q <= maxN).map((q) => (
              <button
                key={q}
                type="button"
                className={`prl-btn prl-phase-mini-btn${activeN === q ? ' prl-btn-primary' : ''}`}
                onClick={() => setSelectedN(q)}
              >
                {q}
              </button>
            ))}
          </div>
        </div>

        <div className="prl-phase-comp-grid">
          {/* Left: Cumulative Rotation Composition Diagram */}
          <div className="prl-phase-comp-diagram">
            <svg
              viewBox="0 0 330 276"
              className="prl-phase-svg"
              role="img"
              aria-label={`Composição das rotações dos fatores primos para n = ${compositeDecomp.n}`}
            >
              {/* Reference rings */}
              <circle
                cx={compCx}
                cy={compCy}
                r={compMaxR}
                fill="rgba(15, 23, 42, 0.35)"
                stroke="rgba(148, 163, 184, 0.25)"
              />
              <circle
                cx={compCx}
                cy={compCy}
                r={compMaxR * 0.5}
                fill="none"
                stroke="rgba(148, 163, 184, 0.16)"
                strokeDasharray="3 3"
              />
              <line x1={compCx - compMaxR - 14} y1={compCy} x2={compCx + compMaxR + 14} y2={compCy} stroke="rgba(148, 163, 184, 0.22)" />
              <line x1={compCx} y1={compCy - compMaxR - 14} x2={compCx} y2={compCy + compMaxR + 14} stroke="rgba(148, 163, 184, 0.22)" />

              {/* Starting unit direction (1 + 0i) */}
              <line
                x1={compCx}
                y1={compCy}
                x2={compCx + (1 / compMaxAmp) * compMaxR}
                y2={compCy}
                stroke="#64748b"
                strokeWidth={1.3}
                strokeDasharray="3 3"
              />
              <text x={compCx + compMaxR + 6} y={compCy + 3} fontSize={9.5} fill="#94a3b8">
                0° (1)
              </text>

              {/* Step-by-step prime factor rotation arcs & intermediate vectors */}
              {compositeDecomp.steps.map((st, idx) => {
                const col = FACTOR_PALETTE[idx % FACTOR_PALETTE.length];
                const arcR = 24 + ((idx * 15) % 62);
                const startA = st.cumulativeAngleBefore;
                const deltaWrapped = st.primeWrappedAngle;
                const endA = startA + deltaWrapped;
                const vecR = clamp((st.cumulativeAmplitude / compMaxAmp) * compMaxR, 12, compMaxR);
                const vx = compCx + vecR * Math.cos(st.cumulativeWrappedAngle);
                const vy = compCy - vecR * Math.sin(st.cumulativeWrappedAngle);
                const isLast = idx === compositeDecomp.steps.length - 1;

                return (
                  <g key={`step-${st.stepIndex}`}>
                    <path
                      d={buildArcPath(compCx, compCy, arcR, startA, endA)}
                      fill="none"
                      stroke={col}
                      strokeWidth={2.2}
                      strokeOpacity={0.9}
                    />
                    <line
                      x1={compCx}
                      y1={compCy}
                      x2={vx}
                      y2={vy}
                      stroke={isLast ? '#ffffff' : col}
                      strokeWidth={isLast ? 3 : 1.7}
                      strokeDasharray={isLast ? undefined : '4 2'}
                    />
                    <circle
                      cx={vx}
                      cy={vy}
                      r={isLast ? 4.8 : 3.2}
                      fill={isLast ? '#ffffff' : col}
                    />
                    <text
                      x={vx + (vx >= compCx ? 6 : -6)}
                      y={vy + (vy >= compCy ? 11 : -5)}
                      textAnchor={vx >= compCx ? 'start' : 'end'}
                      fontSize={9.5}
                      fontWeight={isLast ? 700 : 500}
                      fill={isLast ? '#ffffff' : col}
                    >
                      {st.productAfter}⁻ˢ
                    </text>
                  </g>
                );
              })}

              {/* If n = 1, draw unit vector */}
              {compositeDecomp.steps.length === 0 && (
                <line
                  x1={compCx}
                  y1={compCy}
                  x2={compCx + compMaxR}
                  y2={compCy}
                  stroke="#ffffff"
                  strokeWidth={2.8}
                />
              )}

              <text x={compCx} y={266} textAnchor="middle" fontSize={10} fill="#cbd5e1">
                arg({compositeDecomp.n}⁻ˢ) = −t·ln({compositeDecomp.n}) ≡{' '}
                {radToDeg(compositeDecomp.totalWrappedAngle).toFixed(1)}° · |{compositeDecomp.n}⁻ˢ| ={' '}
                {compositeDecomp.finalAmplitude.toFixed(4)}
              </text>
            </svg>
          </div>

          {/* Right: Prime-Factor Step Breakdown & Identity Verification */}
          <div className="prl-phase-comp-details">
            <div className="prl-phase-comp-summary">
              <span className="prl-pill">{KIND_LABEL[compositeDecomp.kind]}</span>
              <span className="prl-pill">
                ω = ln({compositeDecomp.n}) = {compositeDecomp.totalFrequency.toFixed(4)}
              </span>
              <span className="prl-pill">
                ∑ ln(p_j) = {compositeDecomp.sumPrimeFrequencies.toFixed(4)}
              </span>
              <span className="prl-pill prl-pill-ok">
                |∏ p_j⁻ˢ − n⁻ˢ| = {formatSci(compositeDecomp.compositionError)}
              </span>
            </div>

            {compositeDecomp.steps.length <= 1 ? (
              <div className="prl-phase-prime-note">
                {compositeDecomp.n === 1 ? (
                  <p>
                    <strong>n = 1</strong> é a unidade multiplicativa: frequência ω₁ = ln(1) = 0,
                    ponteiro estacionário 1⁻ˢ = 1. Selecione um composto (como <code>12 = 2²·3</code>{' '}
                    ou <code>30 = 2·3·5</code>) para ver a composição de rotações primas.
                  </p>
                ) : (
                  <p>
                    <strong>n = {compositeDecomp.n}</strong> é um <strong>número primo</strong>: sua
                    frequência logarítmica ω = ln({compositeDecomp.n}) ={' '}
                    {compositeDecomp.totalFrequency.toFixed(4)} é fundamental e irredutível. Selecione
                    um múltiplo composto (ex.:{' '}
                    {compositeDecomp.n * 2 <= maxN ? (
                      <button
                        type="button"
                        className="prl-btn prl-phase-mini-btn"
                        onClick={() => setSelectedN(compositeDecomp.n * 2)}
                      >
                        Ver {compositeDecomp.n * 2} = 2·{compositeDecomp.n}
                      </button>
                    ) : (
                      <button
                        type="button"
                        className="prl-btn prl-phase-mini-btn"
                        onClick={() => setSelectedN(12)}
                      >
                        Ver 12 = 2²·3
                      </button>
                    )}
                    ) para acompanhar o encadeamento de rotações.
                  </p>
                )}
              </div>
            ) : (
              <table className="prl-table prl-phase-comp-table">
                <thead>
                  <tr>
                    <th>Passo</th>
                    <th>Fator p</th>
                    <th>Rotação Δθ = −t ln p</th>
                    <th>Escala p⁻σ</th>
                    <th>Produto acumulado</th>
                  </tr>
                </thead>
                <tbody>
                  {compositeDecomp.steps.map((st, idx) => {
                    const col = FACTOR_PALETTE[idx % FACTOR_PALETTE.length];
                    const turns = st.primeAngle / (2 * Math.PI);
                    return (
                      <tr key={st.stepIndex}>
                        <td>
                          <span className="prl-phase-dot" style={{ background: col }} />#{st.stepIndex}
                        </td>
                        <td>
                          <strong>p = {st.prime}</strong> (ln p = {st.primeFrequency.toFixed(3)})
                        </td>
                        <td>
                          {radToDeg(st.primeWrappedAngle).toFixed(1)}° ({turns.toFixed(2)} voltas)
                        </td>
                        <td>×{st.primeAmplitude.toFixed(4)}</td>
                        <td>
                          <strong>{st.productAfter}⁻ˢ</strong> = {formatComplex(st.cumulativeVector, 3)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}

            {selectedOsc && (
              <p className="prl-phase-comp-foot">
                Identidade multiplicativa exata:{' '}
                <code>
                  {compositeDecomp.n}⁻ˢ ={' '}
                  {compositeDecomp.factors.length > 0
                    ? compositeDecomp.factors
                        .map((f) => (f.exp === 1 ? `${f.p}⁻ˢ` : `(${f.p}⁻ˢ)^${f.exp}`))
                        .join(' · ')
                    : '1'}
                </code>{' '}
                ⇒ as fases somam-se (<code>−t ln n = ∑ ν_p(n)(−t ln p)</code>) enquanto os módulos
                multiplicam-se (<code>n⁻σ = ∏ p^(−ν_p(n)σ)</code>).
              </p>
            )}
          </div>
        </div>
      </div>

      <p className="prl-phase-epistemic-note">
        <strong>Nota metodológica (ENG):</strong> Os cálculos analíticos de ζ(s) e η(s) usam
        continuação via Euler–Maclaurin com cota certificada de resto |R_&#123;N,M&#125;(s)| e
        estimativa de arredondamento IEEE-754. Os zeros ρ₁…ρ₁₀ exibidos na reta crítica são valores
        de referência clássicos; este módulo visual não constitui nem reivindica nova investigação
        científica ou prova da Hipótese de Riemann.
      </p>
    </section>
  );
};
