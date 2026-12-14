import '../../styles/multiplicative-space.css';
import {
  type CSSProperties,
  type FC,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  type TouchEvent as ReactTouchEvent,
  type WheelEvent as ReactWheelEvent,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  applyPrimeTranslation,
  factorize,
  FIRST_PRIMES,
  formatFactorization,
  reconstructPhiBigInt,
  transportedAddition,
  type ExponentVector,
} from '../../lib/math';
import {
  buildLatticeGridSegments,
  CAMERA_PRESETS_3D,
  clampPitch,
  clampZoom,
  computeAxisExtent,
  computeFitCamera,
  DEFAULT_2D_CAMERA,
  DEFAULT_3D_CAMERA,
  extractProjectedCoords,
  getHiddenSupport,
  normalizeYaw,
  projectLatticePoint,
  type PrimeAxesCamera,
  type ProjectionMode,
} from '../../lib/primeAxesProjection';

interface StepRecord {
  label: string;
  n: bigint;
  vec: ExponentVector;
}

const AXES_OPTIONS = FIRST_PRIMES.slice(0, 12); // 2..37

const INITIAL_TRAIL: StepRecord[] = [
  { label: 'Origem 1 = Φ(0)', n: 1n, vec: {} },
  { label: 'T₂ (×2) → 2', n: 2n, vec: { 2: 1 } },
  { label: 'T₃ (×3) → 6', n: 6n, vec: { 2: 1, 3: 1 } },
  { label: 'T₅ (×5) → 30', n: 30n, vec: { 2: 1, 3: 1, 5: 1 } },
];

export const MultiplicativeSpace: FC = () => {
  const [axes, setAxes] = useState<[number, number, number]>([2, 3, 5]);
  const [mode, setMode] = useState<ProjectionMode>('3d');
  const [camera, setCamera] = useState<PrimeAxesCamera>(DEFAULT_3D_CAMERA);
  const [trail, setTrail] = useState<StepRecord[]>(INITIAL_TRAIL);
  const [selectedStepIdx, setSelectedStepIdx] = useState<number | null>(null);
  const [customNInput, setCustomNInput] = useState<string>('30');
  const [isExpanded, setIsExpanded] = useState<boolean>(false);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [dragAction, setDragAction] = useState<'orbit' | 'pan'>('orbit');
  const [viewport, setViewport] = useState<{ width: number; height: number }>({
    width: 820,
    height: 520,
  });

  // Transported addition explorer (a ⊕ b)
  const [addA, setAddA] = useState<number>(2);
  const [addB, setAddB] = useState<number>(3);

  const rootRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const dragRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    origYaw: number;
    origPitch: number;
    origPanX: number;
    origPanY: number;
    action: 'orbit' | 'pan';
  } | null>(null);
  const pinchRef = useRef<{ dist: number; startZoom: number } | null>(null);

  const current = trail[trail.length - 1];
  const inspectedStep =
    selectedStepIdx !== null && trail[selectedStepIdx] ? trail[selectedStepIdx] : current;

  const trailVectors = useMemo(() => trail.map((s) => s.vec), [trail]);
  const axisExtent = useMemo(() => computeAxisExtent(trailVectors, axes, 4), [trailVectors, axes]);

  // Measure actual stage size responsively
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const measure = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 120 && rect.height > 120) {
        setViewport({
          width: Math.round(rect.width),
          height: Math.round(rect.height),
        });
      }
    };
    measure();
    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(measure);
      ro.observe(el);
      return () => ro.disconnect();
    }
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [isExpanded]);

  // Sync browser Fullscreen API state + Esc fallback
  useEffect(() => {
    const onFsChange = () => {
      if (!document.fullscreenElement && isExpanded) {
        setIsExpanded(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isExpanded) {
        if (document.fullscreenElement) {
          void document.exitFullscreen();
        }
        setIsExpanded(false);
      }
    };
    document.addEventListener('fullscreenchange', onFsChange);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('fullscreenchange', onFsChange);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isExpanded]);

  const handleFitView = useCallback(
    (targetMode: ProjectionMode = mode, targetCamera: PrimeAxesCamera = camera) => {
      const fitted = computeFitCamera(trailVectors, axes, targetMode, targetCamera, viewport);
      setCamera(fitted);
    },
    [axes, camera, mode, trailVectors, viewport]
  );

  const handleResetView = useCallback(() => {
    const base = mode === '3d' ? DEFAULT_3D_CAMERA : DEFAULT_2D_CAMERA;
    setCamera(base);
  }, [mode]);

  const handleSwitchMode = (nextMode: ProjectionMode) => {
    setMode(nextMode);
    setCamera(nextMode === '3d' ? DEFAULT_3D_CAMERA : DEFAULT_2D_CAMERA);
  };

  const handleApplyCameraPreset = (preset: keyof typeof CAMERA_PRESETS_3D) => {
    const angles = CAMERA_PRESETS_3D[preset];
    setMode('3d');
    setCamera((prev) => ({
      ...prev,
      yawDeg: angles.yawDeg,
      pitchDeg: angles.pitchDeg,
    }));
  };

  const handleZoomBy = useCallback((factor: number) => {
    setCamera((prev) => ({ ...prev, zoom: clampZoom(prev.zoom * factor) }));
  }, []);

  const handleToggleFullscreen = async () => {
    if (!isExpanded) {
      setIsExpanded(true);
      try {
        if (rootRef.current && rootRef.current.requestFullscreen) {
          await rootRef.current.requestFullscreen();
        }
      } catch {
        // Fallback overlay remains active cleanly
      }
    } else {
      if (document.fullscreenElement) {
        try {
          await document.exitFullscreen();
        } catch {
          // ignore
        }
      }
      setIsExpanded(false);
    }
  };

  const handleTranslate = (p: number) => {
    const nextVec = applyPrimeTranslation(current.vec, p, 1);
    const nextN = reconstructPhiBigInt(nextVec);
    setTrail((prev) => [
      ...prev.slice(-14),
      { label: `T_${p} (×${p}) → ${nextN.toString()}`, n: nextN, vec: nextVec },
    ]);
    setSelectedStepIdx(null);
    setCustomNInput(nextN.toString());
  };

  const handleInspectInteger = () => {
    const parsed = Number.parseInt(customNInput, 10);
    if (!Number.isFinite(parsed) || parsed < 1 || parsed > 1000000) return;
    const vec = factorize(parsed);
    const steps: StepRecord[] = [{ label: 'Origem 1 = Φ(0)', n: 1n, vec: {} }];
    const sortedPrimes = Object.keys(vec)
      .map(Number)
      .sort((a, b) => a - b);
    let running: ExponentVector = {};
    for (const p of sortedPrimes) {
      const exp = vec[p] ?? 0;
      for (let i = 0; i < exp; i += 1) {
        running = applyPrimeTranslation(running, p, 1);
        const val = reconstructPhiBigInt(running);
        steps.push({ label: `T_${p} (×${p}) → ${val.toString()}`, n: val, vec: running });
      }
    }
    setTrail(steps.slice(-15));
    setSelectedStepIdx(null);
  };

  const loadPreset = (kind: '2x2' | '6x5' | '20' | '100' | 'origin') => {
    setSelectedStepIdx(null);
    if (kind === 'origin') {
      setTrail([{ label: 'Origem 1 = Φ(0)', n: 1n, vec: {} }]);
      setCustomNInput('1');
    } else if (kind === '2x2') {
      setTrail([
        { label: 'Origem 1 = Φ(0)', n: 1n, vec: {} },
        { label: 'T₂ → 2', n: 2n, vec: { 2: 1 } },
        { label: 'T₂² → 4 (2×2)', n: 4n, vec: { 2: 2 } },
      ]);
      setCustomNInput('4');
    } else if (kind === '6x5') {
      setTrail(INITIAL_TRAIL);
      setCustomNInput('30');
    } else if (kind === '20') {
      setTrail([
        { label: 'Origem 1 = Φ(0)', n: 1n, vec: {} },
        { label: 'T₂ → 2', n: 2n, vec: { 2: 1 } },
        { label: 'T₂ → 4', n: 4n, vec: { 2: 2 } },
        { label: 'T₅ → 20 = 2²·5', n: 20n, vec: { 2: 2, 5: 1 } },
      ]);
      setCustomNInput('20');
    } else if (kind === '100') {
      setTrail([
        { label: 'Origem 1 = Φ(0)', n: 1n, vec: {} },
        { label: 'T₂² → 4', n: 4n, vec: { 2: 2 } },
        { label: 'T₅ → 20', n: 20n, vec: { 2: 2, 5: 1 } },
        { label: 'T₅ → 100 = 2²·5²', n: 100n, vec: { 2: 2, 5: 2 } },
      ]);
      setCustomNInput('100');
    }
  };

  const updateAxis = (slot: 0 | 1 | 2, val: number) => {
    const next: [number, number, number] = [...axes];
    next[slot] = val;
    setAxes(next);
  };

  // Pointer orbit / pan handlers
  const handlePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'mouse' && e.button !== 0 && e.button !== 2) return;
    const action: 'orbit' | 'pan' =
      mode === '2d' || e.shiftKey || e.button === 2 ? 'pan' : 'orbit';
    dragRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      origYaw: camera.yawDeg,
      origPitch: camera.pitchDeg,
      origPanX: camera.panX,
      origPanY: camera.panY,
      action,
    };
    setDragAction(action);
    setIsDragging(true);
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // ignore if capture unsupported
    }
  };

  const handlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== e.pointerId) return;
    const dx = e.clientX - drag.startX;
    const dy = e.clientY - drag.startY;
    if (drag.action === 'orbit') {
      setCamera((prev) => ({
        ...prev,
        yawDeg: normalizeYaw(drag.origYaw - dx * 0.45),
        pitchDeg: clampPitch(drag.origPitch + dy * 0.38),
      }));
    } else {
      setCamera((prev) => ({
        ...prev,
        panX: drag.origPanX + dx,
        panY: drag.origPanY + dy,
      }));
    }
  };

  const handlePointerUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (dragRef.current && dragRef.current.pointerId === e.pointerId) {
      dragRef.current = null;
      setIsDragging(false);
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {
        // ignore
      }
    }
  };

  // Intentional zoom ONLY with Ctrl / Cmd + wheel so normal page scrolling is NEVER hijacked
  const handleWheel = (e: ReactWheelEvent<HTMLDivElement>) => {
    if (!e.ctrlKey && !e.metaKey) return;
    e.preventDefault();
    const factor = e.deltaY < 0 ? 1.12 : 1 / 1.12;
    handleZoomBy(factor);
  };

  // Two-finger touch pinch zoom
  const handleTouchStart = (e: ReactTouchEvent<HTMLDivElement>) => {
    if (e.touches.length === 2) {
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      pinchRef.current = { dist: Math.hypot(dx, dy) || 1, startZoom: camera.zoom };
    }
  };

  const handleTouchMove = (e: ReactTouchEvent<HTMLDivElement>) => {
    if (e.touches.length === 2 && pinchRef.current) {
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      const nextDist = Math.hypot(dx, dy) || 1;
      const ratio = nextDist / pinchRef.current.dist;
      setCamera((prev) => ({ ...prev, zoom: clampZoom(pinchRef.current!.startZoom * ratio) }));
    }
  };

  const handleTouchEnd = () => {
    pinchRef.current = null;
  };

  // Keyboard navigation on the canvas stage
  const handleStageKeyDown = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    if (e.key === '+' || e.key === '=') {
      e.preventDefault();
      handleZoomBy(1.15);
    } else if (e.key === '-' || e.key === '_') {
      e.preventDefault();
      handleZoomBy(1 / 1.15);
    } else if (e.key === '0') {
      e.preventDefault();
      handleResetView();
    } else if (e.key === 'f' || e.key === 'F') {
      e.preventDefault();
      handleFitView();
    } else if (mode === '3d' && e.key === 'ArrowLeft') {
      e.preventDefault();
      setCamera((prev) => ({ ...prev, yawDeg: normalizeYaw(prev.yawDeg - 8) }));
    } else if (mode === '3d' && e.key === 'ArrowRight') {
      e.preventDefault();
      setCamera((prev) => ({ ...prev, yawDeg: normalizeYaw(prev.yawDeg + 8) }));
    } else if (mode === '3d' && e.key === 'ArrowUp') {
      e.preventDefault();
      setCamera((prev) => ({ ...prev, pitchDeg: clampPitch(prev.pitchDeg + 6) }));
    } else if (mode === '3d' && e.key === 'ArrowDown') {
      e.preventDefault();
      setCamera((prev) => ({ ...prev, pitchDeg: clampPitch(prev.pitchDeg - 6) }));
    }
  };

  const projectVec = useCallback(
    (vec: ExponentVector) =>
      projectLatticePoint(extractProjectedCoords(vec, axes), mode, camera, viewport, axisExtent),
    [axes, axisExtent, camera, mode, viewport]
  );

  const projectRaw = useCallback(
    (coords: readonly [number, number, number]) =>
      projectLatticePoint(coords, mode, camera, viewport, axisExtent),
    [axisExtent, camera, mode, viewport]
  );

  const gridSegments = useMemo(
    () => buildLatticeGridSegments(axisExtent, mode),
    [axisExtent, mode]
  );

  const hiddenSupport = useMemo(
    () => getHiddenSupport(inspectedStep.vec, axes, mode),
    [inspectedStep, axes, mode]
  );

  const allCoords = useMemo(() => {
    const visibleAxes = mode === '2d' ? [axes[0], axes[1]] : [...axes];
    const primes = new Set<number>([...axes, ...Object.keys(inspectedStep.vec).map(Number)]);
    return Array.from(primes)
      .sort((a, b) => a - b)
      .map((p) => ({
        prime: p,
        exp: inspectedStep.vec[p] ?? 0,
        inProjection: visibleAxes.includes(p),
      }));
  }, [inspectedStep, axes, mode]);

  const additionResult = useMemo(() => {
    const safeA = Math.max(1, Math.min(100000, Math.floor(addA) || 1));
    const safeB = Math.max(1, Math.min(100000, Math.floor(addB) || 1));
    const va = factorize(safeA);
    const vb = factorize(safeB);
    const res = transportedAddition(va, vb);
    return { safeA, safeB, va, vb, ...res };
  }, [addA, addB]);

  const originPt = projectRaw([0, 0, 0]);
  const axisXPt = projectRaw([axisExtent, 0, 0]);
  const axisYPt = projectRaw([0, axisExtent, 0]);
  const axisZPt = projectRaw([0, 0, axisExtent]);
  const inspectedCoords = extractProjectedCoords(inspectedStep.vec, axes);

  const rootStyle: CSSProperties = isExpanded
    ? {
        position: 'fixed',
        inset: 0,
        zIndex: 9999,
        margin: 0,
        borderRadius: 0,
        overflowY: 'auto',
        background: 'var(--prl-surface)',
        padding: '1rem 1.25rem',
      }
    : {};

  const stageStyle: CSSProperties = {
    position: 'relative',
    width: '100%',
    height: isExpanded ? 'calc(100vh - 120px)' : undefined,
    border: '1px solid var(--prl-border)',
    borderRadius: '0.78rem',
    background:
      'radial-gradient(circle at 22% 18%, rgba(56, 189, 248, 0.1), transparent 48%), radial-gradient(circle at 82% 80%, rgba(167, 139, 250, 0.08), transparent 52%), var(--prl-surface-alt)',
    overflow: 'hidden',
    cursor: isDragging ? 'grabbing' : dragAction === 'pan' || mode === '2d' ? 'grab' : 'grab',
    userSelect: 'none',
    touchAction: 'none',
  };

  return (
    <div ref={rootRef} className="prl-viz-card prl-ms-root" style={rootStyle}>
      {/* PRIMARY WORKBENCH: WIDE CANVAS + LATERAL CONTROLS (DESKTOP) / ADAPTIVE (MOBILE) */}
      <div className={`prl-ms-workbench ${isExpanded ? 'is-expanded' : ''}`}>
        {/* HERO ENLARGED INTERACTIVE VIEWPORT */}
        <div
          ref={stageRef}
          className="prl-ms-stage"
          style={stageStyle}
          tabIndex={0}
          role="application"
          aria-label="Viewport interativo 2D/3D do monoide multiplicativo de expoentes primos. Arraste para rotacionar em 3D ou mover em 2D; segure Shift para pan em 3D; use Ctrl ou Command com a roda do mouse para zoom."
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onWheel={handleWheel}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
          onKeyDown={handleStageKeyDown}
          onContextMenu={(e) => e.preventDefault()}
        >
        <svg
          width="100%"
          height="100%"
          viewBox={`0 0 ${viewport.width} ${viewport.height}`}
          role="img"
          aria-label={`Projeção ${mode.toUpperCase()} nos eixos primos (${axes.join(', ')})`}
        >
          <defs>
            <marker id="ms-arrow" markerWidth="8" markerHeight="8" refX="7" refY="3.5" orient="auto">
              <path d="M0,0 L8,3.5 L0,7 Z" fill="#38bdf8" />
            </marker>
          </defs>

          {/* Legible Coordinate Lattice Grid */}
          <g>
            {gridSegments.map((seg, i) => {
              const p1 = projectRaw(seg.from);
              const p2 = projectRaw(seg.to);
              return (
                <line
                  key={`grid-${i}`}
                  x1={p1.sx}
                  y1={p1.sy}
                  x2={p2.sx}
                  y2={p2.sy}
                  stroke={seg.kind === 'grid-z' ? '#10b981' : '#94a3b8'}
                  strokeOpacity={seg.kind === 'grid-z' ? 0.14 : 0.22}
                  strokeWidth={1}
                  strokeDasharray={seg.kind === 'grid-z' ? '3 4' : undefined}
                />
              );
            })}
          </g>

          {/* Primary Prime Axes + Integer Ticks */}
          <g>
            <line
              x1={originPt.sx}
              y1={originPt.sy}
              x2={axisXPt.sx}
              y2={axisXPt.sy}
              stroke="#38bdf8"
              strokeWidth={2.2}
              strokeOpacity={0.9}
            />
            <text
              x={axisXPt.sx + 8}
              textAnchor={axisXPt.sx > viewport.width - 88 ? 'end' : 'start'}
              y={axisXPt.sy + 4}
              fontSize={12}
              fontWeight={700}
              fontFamily="monospace"
              fill="#38bdf8"
            >
              {viewport.width < 500 ? 'p=' + axes[0] : 'e_' + axes[0] + ' (p=' + axes[0] + ')'}
            </text>

            <line
              x1={originPt.sx}
              y1={originPt.sy}
              x2={axisYPt.sx}
              y2={axisYPt.sy}
              stroke="#a78bfa"
              strokeWidth={2.2}
              strokeOpacity={0.9}
            />
            <text
              x={axisYPt.sx < 20 ? axisYPt.sx : axisYPt.sx - 18}
              y={axisYPt.sy - 8}
              fontSize={12}
              fontWeight={700}
              fontFamily="monospace"
              fill="#a78bfa"
            >
              e_{axes[1]} (p={axes[1]})
            </text>

            {mode === '3d' && (
              <>
                <line
                  x1={originPt.sx}
                  y1={originPt.sy}
                  x2={axisZPt.sx}
                  y2={axisZPt.sy}
                  stroke="#10b981"
                  strokeWidth={2.2}
                  strokeOpacity={0.9}
                />
                <text
                  x={axisZPt.sx + 8}
                  y={axisZPt.sy - 4}
                  fontSize={12}
                  fontWeight={700}
                  fontFamily="monospace"
                  fill="#10b981"
                >
                  e_{axes[2]} (p={axes[2]})
                </text>
              </>
            )}

            {/* Numeric tick marks along each axis */}
            {Array.from({ length: axisExtent }, (_, idx) => idx + 1).map((t) => {
              const tx = projectRaw([t, 0, 0]);
              const ty = projectRaw([0, t, 0]);
              const tz = mode === '3d' ? projectRaw([0, 0, t]) : null;
              return (
                <g key={`ticks-${t}`} fontSize={10} fontFamily="monospace" opacity={0.8}>
                  <circle cx={tx.sx} cy={tx.sy} r={2.2} fill="#38bdf8" />
                  <text x={tx.sx + 4} y={tx.sy + 13} fill="#38bdf8">
                    {t}
                  </text>

                  <circle cx={ty.sx} cy={ty.sy} r={2.2} fill="#a78bfa" />
                  <text x={ty.sx - 14} y={ty.sy + 4} fill="#a78bfa">
                    {t}
                  </text>

                  {tz && (
                    <>
                      <circle cx={tz.sx} cy={tz.sy} r={2.2} fill="#10b981" />
                      <text x={tz.sx - 15} y={tz.sy + 3} fill="#10b981">
                        {t}
                      </text>
                    </>
                  )}
                </g>
              );
            })}
          </g>

          {/* Origin marker */}
          <circle cx={originPt.sx} cy={originPt.sy} r={5} fill="#f8fafc" stroke="#64748b" strokeWidth={1.8} />
          <text
            x={originPt.sx - 20}
            y={originPt.sy + 19}
            fontSize={11}
            fontFamily="monospace"
            fill="var(--prl-text-muted)"
          >
            1 = {mode === '3d' ? '(0,0,0)' : '(0,0)'}
          </text>

          {/* Translation Trajectory with 3D vertical coordinate drop-lines */}
          {trail.map((step, idx) => {
            const pCurr = projectVec(step.vec);
            const isLast = idx === trail.length - 1;
            const isInspected =
              selectedStepIdx === idx || (selectedStepIdx === null && isLast);
            const prev = idx > 0 ? projectVec(trail[idx - 1].vec) : null;
            const floorPt =
              mode === '3d' && pCurr.coords[2] > 0
                ? projectRaw([pCurr.coords[0], pCurr.coords[1], 0])
                : null;
            const coordLabel =
              mode === '3d'
                ? `(${pCurr.coords[0]},${pCurr.coords[1]},${pCurr.coords[2]})`
                : `(${pCurr.coords[0]},${pCurr.coords[1]})`;

            return (
              <g
                key={`${step.n.toString()}-${idx}`}
                style={{ cursor: 'pointer' }}
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedStepIdx(idx);
                }}
              >
                {floorPt && (
                  <>
                    <line
                      x1={pCurr.sx}
                      y1={pCurr.sy}
                      x2={floorPt.sx}
                      y2={floorPt.sy}
                      stroke="#10b981"
                      strokeOpacity={0.55}
                      strokeWidth={1.3}
                      strokeDasharray="4 3"
                    />
                    <circle cx={floorPt.sx} cy={floorPt.sy} r={3} fill="#10b981" fillOpacity={0.55} />
                  </>
                )}
                {prev && (
                  <line
                    x1={prev.sx}
                    y1={prev.sy}
                    x2={pCurr.sx}
                    y2={pCurr.sy}
                    stroke="#38bdf8"
                    strokeWidth={2.4}
                    markerEnd="url(#ms-arrow)"
                  />
                )}
                {isInspected && (
                  <circle
                    cx={pCurr.sx}
                    cy={pCurr.sy}
                    r={12}
                    fill="#f59e0b"
                    fillOpacity={0.18}
                    stroke="#f59e0b"
                    strokeWidth={1.2}
                  />
                )}
                <circle
                  cx={pCurr.sx}
                  cy={pCurr.sy}
                  r={isInspected ? 7.5 : 5}
                  fill={isInspected ? '#f59e0b' : '#38bdf8'}
                  stroke="#0f172a"
                  strokeWidth={1.6}
                />
                <text
                  x={pCurr.sx + 11}
                  y={pCurr.sy - 7}
                  fontSize={isInspected ? 12.5 : 10.5}
                  fontWeight={isInspected ? 700 : 500}
                  fontFamily="monospace"
                  fill="currentColor"
                >
                  {step.n.toString()} {viewport.width >= 500 && coordLabel}
                </text>
              </g>
            );
          })}
        </svg>

        {/* Floating HUD Status Pill */}
        <div
          style={{
            position: 'absolute',
            left: '0.75rem',
            bottom: '0.75rem',
            padding: '0.35rem 0.65rem',
            borderRadius: '0.45rem',
            background: 'rgba(15, 23, 42, 0.82)',
            border: '1px solid rgba(148, 163, 184, 0.28)',
            color: '#e2e8f0',
            fontSize: '0.74rem',
            fontFamily: 'monospace',
            pointerEvents: 'none',
          }}
        >
          {mode === '3d'
            ? `Arraste: girar 3D · Shift+Arraste: mover · Ctrl+Roda: zoom · Yaw ${Math.round(camera.yawDeg)}° / Pitch ${Math.round(camera.pitchDeg)}°`
            : 'Arraste: mover fatia 2D · Ctrl+Roda: zoom · Teclas +/-/F/0'}
        </div>

        <div
          style={{
            position: 'absolute',
            right: '0.75rem',
            top: '0.75rem',
            padding: '0.4rem 0.7rem',
            borderRadius: '0.5rem',
            background: 'rgba(15, 23, 42, 0.86)',
            border: '1px solid rgba(56, 189, 248, 0.35)',
            color: '#f8fafc',
            fontSize: '0.78rem',
            fontFamily: 'monospace',
            pointerEvents: 'none',
            maxWidth: 'calc(100% - 1.5rem)',
            overflowWrap: 'anywhere',
          }}
        >
          n = {inspectedStep.n.toString()} → ({inspectedCoords.join(', ')}) em ({axes.join(', ')})
        </div>
      </div>

        {/* LATERAL CONTROL DOCK (DESKTOP) / ADAPTIVE STACK (MOBILE) */}
        <aside className="prl-ms-dock" aria-label="Controles do simulador de geometria multiplicativa">
          <div className="prl-ms-group">
            <span className="prl-ms-group-title">Modo & Tela</span>
            <div className="prl-ms-btn-row">
              <button
                type="button"
                className={`prl-btn ${mode === '3d' ? 'prl-btn-primary' : ''}`}
                aria-pressed={mode === '3d'}
                onClick={() => handleSwitchMode('3d')}
              >
                3D
              </button>
              <button
                type="button"
                className={`prl-btn ${mode === '2d' ? 'prl-btn-primary' : ''}`}
                aria-pressed={mode === '2d'}
                onClick={() => handleSwitchMode('2d')}
              >
                2D
              </button>
              <button
                type="button"
                className="prl-btn"
                onClick={handleToggleFullscreen}
                aria-pressed={isExpanded}
              >
                {isExpanded ? 'Sair (Esc)' : 'Tela cheia'}
              </button>
            </div>
          </div>

          <div className="prl-ms-group">
            <span className="prl-ms-group-title">Exemplos & Inteiro n</span>
            <div className="prl-ms-btn-row">
              <button type="button" className="prl-btn" onClick={() => loadPreset('2x2')}>
                2×2 = 4
              </button>
              <button type="button" className="prl-btn" onClick={() => loadPreset('6x5')}>
                6×5 = 30
              </button>
              <button type="button" className="prl-btn" onClick={() => loadPreset('20')}>
                20
              </button>
              <button type="button" className="prl-btn" onClick={() => loadPreset('100')}>
                100
              </button>
              <button type="button" className="prl-btn" onClick={() => loadPreset('origin')}>
                Origem 1
              </button>
            </div>
            <div className="prl-ms-btn-row" style={{ marginTop: '0.35rem' }}>
              <label htmlFor="ms-custom-n" style={{ fontSize: '0.78rem', color: 'var(--prl-text-muted)' }}>
                n:
              </label>
              <input
                id="ms-custom-n"
                type="number"
                min={1}
                max={1000000}
                className="prl-input"
                style={{ width: '88px' }}
                value={customNInput}
                onChange={(e) => setCustomNInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleInspectInteger();
                }}
              />
              <button type="button" className="prl-btn" onClick={handleInspectInteger}>
                Fatorar
              </button>
            </div>
          </div>

          <div className="prl-ms-group">
            <span className="prl-ms-group-title">Eixos Primos</span>
            <div className="prl-ms-axes-grid">
              {[0, 1, 2].map((slot) => (
                <label
                  key={slot}
                  style={{
                    fontSize: '0.76rem',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.25rem',
                    opacity: mode === '2d' && slot === 2 ? 0.5 : 1,
                  }}
                >
                  <span
                    style={{
                      fontFamily: 'monospace',
                      fontWeight: 700,
                      color: slot === 0 ? '#38bdf8' : slot === 1 ? '#a78bfa' : '#10b981',
                    }}
                  >
                    {slot === 0 ? 'e_x' : slot === 1 ? 'e_y' : 'e_z'}
                  </span>
                  <select
                    className="prl-input"
                    aria-label={`Selecionar primo do eixo ${slot === 0 ? 'x' : slot === 1 ? 'y' : 'z'}`}
                    value={axes[slot]}
                    onChange={(e) => updateAxis(slot as 0 | 1 | 2, Number(e.target.value))}
                    style={{ width: '100%' }}
                  >
                    {AXES_OPTIONS.map((p) => (
                      <option key={p} value={p}>
                        p={p}
                      </option>
                    ))}
                  </select>
                </label>
              ))}
            </div>
          </div>

          <div className="prl-ms-group">
            <span className="prl-ms-group-title">Translações T_p(a) = a + e_p</span>
            <div className="prl-ms-btn-row">
              {[axes[0], axes[1], axes[2], 7, 11]
                .filter((v, i, arr) => arr.indexOf(v) === i)
                .map((p) => (
                  <button key={p} type="button" className="prl-btn" onClick={() => handleTranslate(p)}>
                    +e_{p} (×{p})
                  </button>
                ))}
            </div>
          </div>

          <div className="prl-ms-group">
            <span className="prl-ms-group-title">Câmera & Órbita</span>
            <div className="prl-ms-btn-row">
              <button type="button" className="prl-btn" onClick={() => handleZoomBy(1 / 1.18)} aria-label="Reduzir zoom">
                −
              </button>
              <span style={{ fontFamily: 'monospace', fontSize: '0.78rem', minWidth: '42px', textAlign: 'center' }}>
                {Math.round(camera.zoom * 100)}%
              </span>
              <button type="button" className="prl-btn" onClick={() => handleZoomBy(1.18)} aria-label="Aumentar zoom">
                +
              </button>
              <button type="button" className="prl-btn" onClick={() => handleFitView()}>
                Enquadrar
              </button>
              <button type="button" className="prl-btn" onClick={handleResetView}>
                Reset
              </button>
            </div>
            {mode === '3d' && (
              <>
                <div className="prl-ms-btn-row" style={{ marginTop: '0.35rem' }}>
                  <button type="button" className="prl-btn" onClick={() => handleApplyCameraPreset('isometric')}>
                    Isométrica
                  </button>
                  <button type="button" className="prl-btn" onClick={() => handleApplyCameraPreset('top')}>
                    Topo
                  </button>
                  <button type="button" className="prl-btn" onClick={() => handleApplyCameraPreset('front')}>
                    Frontal
                  </button>
                </div>
                <div className="prl-ms-sliders">
                  <label>
                    <span>Azimute ({Math.round(camera.yawDeg)}°)</span>
                    <input
                      type="range"
                      min={-180}
                      max={180}
                      value={Math.round(camera.yawDeg)}
                      onChange={(e) => setCamera((prev) => ({ ...prev, yawDeg: Number(e.target.value) }))}
                    />
                  </label>
                  <label>
                    <span>Elevação ({Math.round(camera.pitchDeg)}°)</span>
                    <input
                      type="range"
                      min={-60}
                      max={85}
                      value={Math.round(camera.pitchDeg)}
                      onChange={(e) =>
                        setCamera((prev) => ({ ...prev, pitchDeg: clampPitch(Number(e.target.value)) }))
                      }
                    />
                  </label>
                </div>
              </>
            )}
          </div>
        </aside>
      </div>

      {/* Compact Algebraic Precision Note */}
      <div className="prl-ms-note">
        <strong>Monoide livre ℕ^(ℙ):</strong> infinitas dimensões enumeráveis com{' '}
        <strong>suporte finito</strong> (<strong>não</strong> é espaço vetorial). Acima exibe-se uma
        projeção sobre ({axes.join(', ')}); dimensões ocultas aparecem integralmente na tabela abaixo.
      </div>

      {/* RESPONSIVE DETAIL DECK BELOW THE ENLARGED VIEWPORT */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 300px), 1fr))',
          gap: '1rem',
          marginTop: '1rem',
          alignItems: 'start',
        }}
      >
        {/* Coordinates Table */}
        <div
          style={{
            padding: '0.85rem 1rem',
            borderRadius: '0.65rem',
            border: '1px solid var(--prl-border)',
            background: 'var(--prl-surface-alt)',
            fontSize: '0.85rem',
            minWidth: 0,
            overflowX: 'auto',
          }}
        >
          <div style={{ marginBottom: '0.45rem' }}>
            <strong>Ponto inspecionado:</strong>{' '}
            <code>
              n = {inspectedStep.n.toString()} = {formatFactorization(inspectedStep.vec)}
            </code>
          </div>
          <div style={{ fontSize: '0.79rem', color: 'var(--prl-text-muted)', marginBottom: '0.5rem' }}>
            Coordenadas nos eixos ({axes.join(', ')}):{' '}
            <code>({inspectedCoords.join(', ')})</code>
          </div>
          {hiddenSupport.length > 0 && (
            <p style={{ color: 'var(--prl-con)', fontSize: '0.8rem', margin: '0.4rem 0' }}>
              Atenção: existem <strong>{hiddenSupport.length}</strong> coordenada(s) não nulas fora
              da projeção atual ({hiddenSupport.map(([p, e]) => `ν_${p}=${e}`).join(', ')}).
            </p>
          )}
          <table className="prl-table" style={{ marginTop: '0.4rem' }}>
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
                  <td>
                    <code>e_{row.prime}</code>
                  </td>
                  <td>
                    <code>{row.exp}</code>
                  </td>
                  <td>{row.inProjection ? 'Sim' : 'Fora da fatia (dimensão extra)'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Trajectory History + Transported Addition (C) */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem', minWidth: 0 }}>
          <div
            style={{
              padding: '0.85rem 1rem',
              borderRadius: '0.65rem',
              border: '1px solid var(--prl-border)',
              background: 'var(--prl-surface-alt)',
              fontSize: '0.83rem',
            }}
          >
            <strong style={{ display: 'block', marginBottom: '0.45rem' }}>
              Trajetória de translações (clique para inspecionar):
            </strong>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem' }}>
              {trail.map((step, idx) => {
                const active =
                  selectedStepIdx === idx || (selectedStepIdx === null && idx === trail.length - 1);
                return (
                  <button
                    key={`${step.n.toString()}-${idx}`}
                    type="button"
                    className={`prl-btn ${active ? 'prl-btn-primary' : ''}`}
                    style={{ fontSize: '0.75rem', padding: '0.2rem 0.5rem' }}
                    onClick={() => setSelectedStepIdx(idx)}
                  >
                    {step.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Transported Addition Explorer (C) */}
          <div
            style={{
              padding: '0.85rem 1rem',
              borderRadius: '0.65rem',
              border: '1px dashed var(--prl-border)',
              background: 'var(--prl-surface-alt)',
              fontSize: '0.84rem',
            }}
          >
            <div className="prl-viz-controls" style={{ marginBottom: '0.5rem' }}>
              <strong>Adição Transportada a ⊕ b = v(Φ(a) + Φ(b)):</strong>
              <input
                type="number"
                min={1}
                max={100000}
                className="prl-input"
                style={{ width: '84px' }}
                value={addA}
                aria-label="Primeiro operando a da adição transportada"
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
                aria-label="Segundo operando b da adição transportada"
                onChange={(e) => setAddB(Number(e.target.value))}
              />
            </div>
            <div style={{ overflowWrap: 'anywhere' }}>
              <code>
                v({additionResult.safeA}) ⊕ v({additionResult.safeB}) = v({additionResult.sumInt}) ={' '}
                {formatFactorization(additionResult.vector)}
              </code>
              {' · '}
              <span style={{ color: 'var(--prl-text-muted)' }}>
                Multiplicação usual daria <code>v({additionResult.safeA * additionResult.safeB})</code>.
              </span>
            </div>
            <div style={{ marginTop: '0.35rem', fontSize: '0.8rem' }}>
              Novos primos emergentes fora de supp(a) ∪ supp(b):{' '}
              <strong
                style={{
                  color: additionResult.emergentPrimes.length ? 'var(--prl-con)' : 'var(--prl-ok)',
                }}
              >
                {additionResult.emergentPrimes.length
                  ? additionResult.emergentPrimes.join(', ')
                  : 'nenhum'}
              </strong>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
