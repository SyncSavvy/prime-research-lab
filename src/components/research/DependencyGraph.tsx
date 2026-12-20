import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  FORMAL_LABELS,
  getAllItems,
  STATUS_LABELS,
  type RegistryItem,
} from '../../lib/registry';
import {
  computeDependencyGraphLayout,
  computeFitToViewTransform,
  computeFocusNodeTransform,
  computeZoomAtPoint,
  GRAPH_MAX_SCALE,
  GRAPH_MIN_SCALE,
  wrapNodeLabel,
  type ViewportTransform,
} from '../../lib/graphLayout';

const TYPE_COLORS: Record<string, string> = {
  definition: '#38bdf8',
  theorem: '#6366f1',
  lemma: '#a78bfa',
  conjecture: '#f59e0b',
  research_question: '#fb923c',
  open_problem: '#ec4899',
  investigation: '#10b981',
  experiment: '#14b8a6',
};

const TYPE_SHORT: Record<string, string> = {
  definition: 'Definição',
  theorem: 'Teorema',
  lemma: 'Lema',
  conjecture: 'Conjectura',
  research_question: 'Questão de Investigação',
  open_problem: 'Problema Aberto',
  investigation: 'Investigação',
  experiment: 'Experimento',
};

const DOMAIN_LABELS: Record<string, string> = {
  fundamentals: 'Fundamentos (1–2)',
  'multiplicative-geometry': 'Geometria Multiplicativa (3–6)',
  'divisor-geometry': 'Geometria dos Divisores (7–8)',
  'analytic-number-theory': 'Teoria Analítica (9–11)',
  'open-problems': 'Problemas em Aberto (12)',
  'number-theory': 'Teoria dos Números',
};

export interface DependencyGraphProps {
  /** Optional override for testing/embedding custom item sets without hardcoding count */
  itemsOverride?: RegistryItem[];
}

export const DependencyGraph: React.FC<DependencyGraphProps> = ({ itemsOverride }) => {
  const allItems = useMemo(() => itemsOverride ?? getAllItems(), [itemsOverride]);
  const [domainFilter, setDomainFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [showThematic, setShowThematic] = useState<boolean>(false);
  const [selectedId, setSelectedId] = useState<string>('INV-0001');
  const [isExpanded, setIsExpanded] = useState<boolean>(false);
  const [isDragging, setIsDragging] = useState<boolean>(false);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const [viewportSize, setViewportSize] = useState<{ width: number; height: number }>({
    width: 960,
    height: 560,
  });

  // Track active pointers for smooth mouse/touch pan & two-finger pinch zoom
  const pointersRef = useRef<Map<number, { x: number; y: number }>>(new Map());
  const pinchStartRef = useRef<{ dist: number; scale: number; midX: number; midY: number } | null>(
    null
  );
  const dragOriginRef = useRef<{ x: number; y: number; tx: number; ty: number } | null>(null);

  const availableDomains = useMemo(() => {
    const counts = new Map<string, number>();
    for (const it of allItems) {
      counts.set(it.domain, (counts.get(it.domain) ?? 0) + 1);
    }
    return Array.from(counts.entries());
  }, [allItems]);

  const items = useMemo(() => {
    let filtered = allItems;
    if (domainFilter !== 'all') {
      filtered = filtered.filter((it) => it.domain === domainFilter);
    }
    const q = searchQuery.trim().toLowerCase();
    if (q) {
      filtered = filtered.filter(
        (it) =>
          it.id.toLowerCase().includes(q) ||
          it.title.toLowerCase().includes(q) ||
          it.type.toLowerCase().includes(q)
      );
    }
    return filtered;
  }, [allItems, domainFilter, searchQuery]);

  const layout = useMemo(() => computeDependencyGraphLayout(items), [items]);

  const [transform, setTransform] = useState<ViewportTransform>(() =>
    computeFitToViewTransform(layout, 960, 560)
  );

  // Measure actual viewport container responsively (including expand/fullscreen changes)
  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;

    const updateSize = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setViewportSize({ width: rect.width, height: rect.height });
      }
    };

    updateSize();
    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(updateSize);
      ro.observe(el);
      return () => ro.disconnect();
    }
    window.addEventListener('resize', updateSize);
    return () => window.removeEventListener('resize', updateSize);
  }, [isExpanded]);

  // Refit smoothly when filter/layout or expand state changes
  useEffect(() => {
    setTransform(computeFitToViewTransform(layout, viewportSize.width, viewportSize.height));
  }, [layout, isExpanded, viewportSize.width, viewportSize.height]);

  // Close expanded overlay on Escape & sync native fullscreen exit
  useEffect(() => {
    const onFsChange = () => {
      if (!document.fullscreenElement) {
        setIsExpanded(false);
      }
    };
    const onWindowKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isExpanded) {
        if (document.fullscreenElement) {
          document.exitFullscreen().catch(() => {});
        }
        setIsExpanded(false);
      }
    };
    document.addEventListener('fullscreenchange', onFsChange);
    window.addEventListener('keydown', onWindowKey);
    return () => {
      document.removeEventListener('fullscreenchange', onFsChange);
      window.removeEventListener('keydown', onWindowKey);
    };
  }, [isExpanded]);

  const selected = layout.visibleById.get(selectedId) ?? items[0] ?? null;

  const { relatedSet, dependentsOfSelected } = useMemo(() => {
    if (!selected) {
      return { relatedSet: new Set<string>(), dependentsOfSelected: [] as RegistryItem[] };
    }
    const rel = new Set<string>([selected.id]);
    for (const dep of selected.dependencies) rel.add(dep);
    const depsOf: RegistryItem[] = [];
    for (const it of items) {
      if (it.dependencies.includes(selected.id)) {
        rel.add(it.id);
        depsOf.push(it);
      }
    }
    return { relatedSet: rel, dependentsOfSelected: depsOf };
  }, [selected, items]);

  const handleFitAll = useCallback(() => {
    setTransform(computeFitToViewTransform(layout, viewportSize.width, viewportSize.height));
  }, [layout, viewportSize.width, viewportSize.height]);

  const handleReset = useCallback(() => {
    setDomainFilter('all');
    setSearchQuery('');
    setTransform(computeFitToViewTransform(layout, viewportSize.width, viewportSize.height));
  }, [layout, viewportSize.width, viewportSize.height]);

  const handleZoomBy = useCallback(
    (factor: number) => {
      setTransform((curr) =>
        computeZoomAtPoint(curr, curr.scale * factor, viewportSize.width / 2, viewportSize.height / 2)
      );
    },
    [viewportSize.width, viewportSize.height]
  );

  const handleFocusNode = useCallback(
    (id: string) => {
      setSelectedId(id);
      const next = computeFocusNodeTransform(
        layout,
        id,
        viewportSize.width,
        viewportSize.height,
        Math.max(transform.scale, 0.95)
      );
      if (next) setTransform(next);
    },
    [layout, viewportSize.width, viewportSize.height, transform.scale]
  );

  const handleToggleExpand = useCallback(() => {
    const nextExpanded = !isExpanded;
    setIsExpanded(nextExpanded);
    const host = containerRef.current;
    if (nextExpanded && host && typeof host.requestFullscreen === 'function') {
      host.requestFullscreen().catch(() => {
        // Fallback: fixed full-viewport overlay remains active via isExpanded
      });
    } else if (!nextExpanded && document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    }
  }, [isExpanded]);

  // Intentional zoom only: never hijack normal vertical page scroll!
  const handleWheel = useCallback((e: React.WheelEvent<HTMLDivElement>) => {
    if (!e.ctrlKey && !e.metaKey) {
      return; // Let page scroll naturally
    }
    e.preventDefault();
    const rect = viewportRef.current?.getBoundingClientRect();
    if (!rect) return;
    const fx = e.clientX - rect.left;
    const fy = e.clientY - rect.top;
    const factor = e.deltaY < 0 ? 1.14 : 0.88;
    setTransform((curr) => computeZoomAtPoint(curr, curr.scale * factor, fx, fy));
  }, []);

  const handlePointerDown = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      // Ignore clicks on buttons/inputs/links inside controls
      if ((e.target as HTMLElement).closest('button, a, input, select')) return;
      const rect = viewportRef.current?.getBoundingClientRect();
      if (!rect) return;

      e.currentTarget.setPointerCapture(e.pointerId);
      pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

      if (pointersRef.current.size === 1) {
        setIsDragging(true);
        dragOriginRef.current = {
          x: e.clientX,
          y: e.clientY,
          tx: transform.tx,
          ty: transform.ty,
        };
        pinchStartRef.current = null;
      } else if (pointersRef.current.size === 2) {
        const pts = Array.from(pointersRef.current.values());
        const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
        const midX = (pts[0].x + pts[1].x) / 2 - rect.left;
        const midY = (pts[0].y + pts[1].y) / 2 - rect.top;
        pinchStartRef.current = { dist: Math.max(dist, 1), scale: transform.scale, midX, midY };
        dragOriginRef.current = null;
      }
    },
    [transform.scale, transform.tx, transform.ty]
  );

  const handlePointerMove = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    if (!pointersRef.current.has(e.pointerId)) return;
    pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (pointersRef.current.size === 2 && pinchStartRef.current) {
      const pts = Array.from(pointersRef.current.values());
      const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      const ratio = dist / pinchStartRef.current.dist;
      const targetScale = pinchStartRef.current.scale * ratio;
      const { midX, midY } = pinchStartRef.current;
      setTransform((curr) => computeZoomAtPoint(curr, targetScale, midX, midY));
    } else if (pointersRef.current.size === 1 && dragOriginRef.current) {
      const dx = e.clientX - dragOriginRef.current.x;
      const dy = e.clientY - dragOriginRef.current.y;
      setTransform((curr) => ({
        ...curr,
        tx: dragOriginRef.current!.tx + dx,
        ty: dragOriginRef.current!.ty + dy,
      }));
    }
  }, []);

  const handlePointerUpOrCancel = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    pointersRef.current.delete(e.pointerId);
    if (pointersRef.current.size < 2) {
      pinchStartRef.current = null;
    }
    if (pointersRef.current.size === 0) {
      setIsDragging(false);
      dragOriginRef.current = null;
    }
  }, []);

  const handleViewportKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLDivElement>) => {
      if ((e.target as HTMLElement).tagName === 'INPUT' || (e.target as HTMLElement).tagName === 'SELECT') {
        return;
      }
      const step = e.shiftKey ? 120 : 56;
      switch (e.key) {
        case '+':
        case '=':
          e.preventDefault();
          handleZoomBy(1.18);
          break;
        case '-':
        case '_':
          e.preventDefault();
          handleZoomBy(0.84);
          break;
        case '0':
          e.preventDefault();
          handleReset();
          break;
        case 'f':
        case 'F':
          e.preventDefault();
          handleFitAll();
          break;
        case 'ArrowLeft':
          e.preventDefault();
          setTransform((c) => ({ ...c, tx: c.tx + step }));
          break;
        case 'ArrowRight':
          e.preventDefault();
          setTransform((c) => ({ ...c, tx: c.tx - step }));
          break;
        case 'ArrowUp':
          e.preventDefault();
          setTransform((c) => ({ ...c, ty: c.ty + step }));
          break;
        case 'ArrowDown':
          e.preventDefault();
          setTransform((c) => ({ ...c, ty: c.ty - step }));
          break;
        default:
          break;
      }
    },
    [handleFitAll, handleReset, handleZoomBy]
  );

  const zoomPercent = Math.round(transform.scale * 100);

  const outerStyle: React.CSSProperties = isExpanded
    ? {
        position: 'fixed',
        inset: 0,
        zIndex: 9999,
        margin: 0,
        borderRadius: 0,
        display: 'flex',
        flexDirection: 'column',
        background: 'var(--prl-surface)',
        padding: '1rem 1.25rem',
        overflow: 'auto',
      }
    : {};

  return (
    <div ref={containerRef} className="prl-viz-card not-content" style={outerStyle}>
      {/* Top Toolbar: Domain filter, search, thematic toggle, zoom/pan/fit/expand */}
      <div
        className="prl-viz-controls"
        style={{ justifyContent: 'space-between', rowGap: '0.6rem', alignItems: 'center' }}
      >
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', alignItems: 'center' }}>
          <label htmlFor="prl-dag-domain" style={{ fontSize: '0.82rem', fontWeight: 600 }}>
            Domínio:
          </label>
          <select
            id="prl-dag-domain"
            className="prl-input"
            value={domainFilter}
            onChange={(e) => setDomainFilter(e.target.value)}
          >
            <option value="all">Todos ({allItems.length} registros)</option>
            {availableDomains.map(([dom, count]) => (
              <option key={dom} value={dom}>
                {DOMAIN_LABELS[dom] ?? dom} ({count})
              </option>
            ))}
          </select>

          <input
            type="search"
            className="prl-input"
            placeholder="Filtrar ID ou título…"
            aria-label="Filtrar nós do grafo por ID ou título"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{ width: '11.5rem' }}
          />

          <label
            style={{
              fontSize: '0.8rem',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.35rem',
              cursor: 'pointer',
            }}
          >
            <input
              type="checkbox"
              checked={showThematic}
              onChange={(e) => setShowThematic(e.target.checked)}
            />
            Ligações temáticas (tracejado)
          </label>
        </div>

        <div
          role="toolbar"
          aria-label="Controles de navegação do grafo"
          style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem', alignItems: 'center' }}
        >
          <button
            type="button"
            className="prl-btn"
            onClick={() => handleZoomBy(0.84)}
            disabled={transform.scale <= GRAPH_MIN_SCALE + 0.01}
            aria-label="Reduzir zoom (-)"
            title="Reduzir zoom (-)"
          >
            −
          </button>
          <span
            aria-live="polite"
            style={{
              fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
              fontSize: '0.78rem',
              minWidth: '3.2rem',
              textAlign: 'center',
              color: 'var(--prl-text-soft)',
            }}
          >
            {zoomPercent}%
          </span>
          <button
            type="button"
            className="prl-btn"
            onClick={() => handleZoomBy(1.18)}
            disabled={transform.scale >= GRAPH_MAX_SCALE - 0.01}
            aria-label="Ampliar zoom (+)"
            title="Ampliar zoom (+)"
          >
            +
          </button>
          <button
            type="button"
            className="prl-btn"
            onClick={handleFitAll}
            aria-label="Enquadrar todos os nós (F)"
            title="Enquadrar todos (tecla F)"
          >
            Enquadrar todos
          </button>
          <button
            type="button"
            className="prl-btn"
            onClick={handleReset}
            aria-label="Resetar visualização e filtros (0)"
            title="Resetar visualização (tecla 0)"
          >
            Reset
          </button>
          <button
            type="button"
            className={`prl-btn ${isExpanded ? 'prl-btn-primary' : ''}`}
            onClick={handleToggleExpand}
            aria-pressed={isExpanded}
            aria-label={isExpanded ? 'Sair da tela cheia (Esc)' : 'Expandir grafo em tela cheia'}
          >
            {isExpanded ? 'Fechar tela cheia' : 'Expandir / Tela cheia'}
          </button>
        </div>
      </div>

      {/* Subtle status & interaction hint (explicitly clarifies scroll safety) */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          gap: '0.4rem 1rem',
          fontSize: '0.75rem',
          color: 'var(--prl-text-muted)',
          marginBottom: '0.55rem',
        }}
      >
        <span>
          Exibindo <strong>{items.length}</strong> de {allItems.length} registros ·{' '}
          {layout.layerCount} camadas DAG · Setas sólidas = dependência lógica
        </span>
        <span>
          Arraste para pan · <code>Ctrl</code> + roda ou botões para zoom (scroll da página preservado) · Teclas:{' '}
          <code>+</code> <code>-</code> <code>F</code> <code>0</code> <code>←↑↓→</code>
        </span>
      </div>

      {/* Enlarged Interactive Viewport */}
      <div
        ref={viewportRef}
        tabIndex={0}
        role="application"
        aria-label={`Grafo navegável de dependências matemáticas com ${items.length} nós. Use setas para mover, + e - para zoom, F para enquadrar todos e 0 para resetar.`}
        onWheel={handleWheel}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUpOrCancel}
        onPointerCancel={handlePointerUpOrCancel}
        onKeyDown={handleViewportKeyDown}
        style={{
          position: 'relative',
          width: '100%',
          height: isExpanded ? 'calc(100vh - 260px)' : 'clamp(460px, 64vh, 680px)',
          minHeight: '360px',
          overflow: 'hidden',
          borderRadius: '0.65rem',
          border: '1px solid var(--prl-border)',
          background:
            'radial-gradient(var(--prl-grid-dot) 1px, transparent 1px), var(--prl-surface-alt)',
          backgroundSize: '22px 22px, auto',
          cursor: isDragging ? 'grabbing' : 'grab',
          touchAction: 'none',
          userSelect: 'none',
        }}
      >
        {items.length === 0 ? (
          <div
            style={{
              height: '100%',
              display: 'grid',
              placeItems: 'center',
              color: 'var(--prl-text-muted)',
              fontSize: '0.9rem',
              padding: '1rem',
              textAlign: 'center',
            }}
          >
            Nenhum registro corresponde ao filtro atual. Clique em <strong>Reset</strong> para restaurar todos os nós.
          </div>
        ) : (
          <svg
            width="100%"
            height="100%"
            style={{ display: 'block', width: '100%', height: '100%' }}
            role="img"
            aria-label="Grafo DAG de dependências matemáticas"
          >
            <defs>
              <marker id="prl-arrow" markerWidth="8" markerHeight="8" refX="7" refY="3.5" orient="auto">
                <path d="M0,0 L8,3.5 L0,7 Z" fill="#64748b" />
              </marker>
              <marker id="prl-arrow-hi" markerWidth="8" markerHeight="8" refX="7" refY="3.5" orient="auto">
                <path d="M0,0 L8,3.5 L0,7 Z" fill="#38bdf8" />
              </marker>
            </defs>

            <g transform={`translate(${transform.tx}, ${transform.ty}) scale(${transform.scale})`}>
              {/* Optional thematic links (dashed) */}
              {showThematic &&
                items.map((it) =>
                  (it.thematicLinks ?? []).map((targetId) => {
                    const from = layout.positions.get(it.id);
                    const to = layout.positions.get(targetId);
                    if (!from || !to || it.id > targetId) return null;
                    return (
                      <line
                        key={`th-${it.id}-${targetId}`}
                        x1={from.x + layout.nodeWidth / 2}
                        y1={from.y + layout.nodeHeight / 2}
                        x2={to.x + layout.nodeWidth / 2}
                        y2={to.y + layout.nodeHeight / 2}
                        stroke="#94a3b8"
                        strokeOpacity={0.28}
                        strokeWidth={1.3}
                        strokeDasharray="5 5"
                      />
                    );
                  })
                )}

              {/* Logical dependencies (directed DAG edges: dep -> item) */}
              {items.map((it) =>
                it.dependencies.map((depId) => {
                  const from = layout.positions.get(depId);
                  const to = layout.positions.get(it.id);
                  if (!from || !to) return null;
                  const isHi = selected && (it.id === selected.id || depId === selected.id);
                  const x1 = from.x + layout.nodeWidth;
                  const y1 = from.y + layout.nodeHeight / 2;
                  const x2 = to.x - 3;
                  const y2 = to.y + layout.nodeHeight / 2;
                  const mx = (x1 + x2) / 2;
                  return (
                    <path
                      key={`dep-${depId}-${it.id}`}
                      d={`M ${x1} ${y1} C ${mx} ${y1}, ${mx} ${y2}, ${x2} ${y2}`}
                      fill="none"
                      stroke={isHi ? '#38bdf8' : '#64748b'}
                      strokeOpacity={isHi ? 0.96 : 0.44}
                      strokeWidth={isHi ? 2.4 : 1.4}
                      markerEnd={isHi ? 'url(#prl-arrow-hi)' : 'url(#prl-arrow)'}
                    />
                  );
                })
              )}

              {/* Legible multi-line nodes */}
              {items.map((it) => {
                const p = layout.positions.get(it.id);
                if (!p) return null;
                const isSel = selected?.id === it.id;
                const isDim = selected && !relatedSet.has(it.id);
                const accent = TYPE_COLORS[it.type] ?? '#38bdf8';
                const labelLines = wrapNodeLabel(it.title, 26, 2);

                return (
                  <g
                    key={it.id}
                    transform={`translate(${p.x}, ${p.y})`}
                    role="button"
                    tabIndex={0}
                    aria-pressed={isSel}
                    aria-label={`${it.id}: ${it.title} (${STATUS_LABELS[it.status]})`}
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedId(it.id);
                    }}
                    onDoubleClick={(e) => {
                      e.stopPropagation();
                      handleFocusNode(it.id);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        e.stopPropagation();
                        handleFocusNode(it.id);
                      }
                    }}
                    style={{ cursor: 'pointer', opacity: isDim ? 0.36 : 1 }}
                  >
                    <title>{`${it.id} — ${it.title}\nStatus: ${STATUS_LABELS[it.status]}`}</title>
                    <rect
                      width={layout.nodeWidth}
                      height={layout.nodeHeight}
                      rx={10}
                      fill="var(--prl-surface)"
                      stroke={isSel ? '#38bdf8' : accent}
                      strokeWidth={isSel ? 2.8 : 1.5}
                    />
                    <rect width={7} height={layout.nodeHeight} rx={3.5} fill={accent} />
                    <text
                      x={16}
                      y={20}
                      fontSize={12.5}
                      fontWeight={700}
                      fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
                      fill="currentColor"
                    >
                      {it.id}
                    </text>
                    <text
                      x={layout.nodeWidth - 10}
                      y={19}
                      textAnchor="end"
                      fontSize={9.5}
                      fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
                      fill={accent}
                    >
                      {it.type === 'research_question' ? 'QST' : TYPE_SHORT[it.type]?.slice(0, 4).toUpperCase()}
                    </text>
                    {labelLines.map((line, lineIdx) => (
                      <text
                        key={lineIdx}
                        x={16}
                        y={37 + lineIdx * 15}
                        fontSize={11.5}
                        fill="var(--prl-text-soft)"
                      >
                        {line}
                      </text>
                    ))}
                  </g>
                );
              })}
            </g>
          </svg>
        )}
      </div>

      {/* Rich Node Inspector with direct Dossier Link & Clickable Dependencies */}
      {selected && (
        <div
          style={{
            marginTop: '0.9rem',
            padding: '0.9rem 1.05rem',
            borderRadius: '0.6rem',
            border: '1px solid var(--prl-border)',
            background: 'var(--prl-surface-alt)',
          }}
        >
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '0.5rem',
            }}
          >
            <div style={{ minWidth: 0 }}>
              <span className="prl-id-badge">{selected.id}</span>{' '}
              <strong>{selected.title}</strong>{' '}
              <span style={{ fontSize: '0.78rem', color: 'var(--prl-text-muted)' }}>
                ({TYPE_SHORT[selected.type] ?? selected.type})
              </span>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
              <span
                className={`prl-pill ${
                  selected.status === 'FORMALLY_VERIFIED'
                    ? 'prl-pill-ok'
                    : selected.status === 'INVESTIGATING'
                      ? 'prl-pill-inv'
                      : selected.status === 'OPEN'
                        ? 'prl-pill-qst'
                        : 'prl-pill-info'
                }`}
              >
                <span className="prl-pill-dot" aria-hidden="true" />
                {STATUS_LABELS[selected.status]}
              </span>
              <span
                className={`prl-pill ${
                  selected.formalizationStatus === 'VERIFIED'
                    ? 'prl-pill-ok'
                    : selected.formalizationStatus === 'IN_PROGRESS'
                      ? 'prl-pill-warn'
                      : ''
                }`}
              >
                Lean: {FORMAL_LABELS[selected.formalizationStatus]}
              </span>
            </div>
          </div>

          <p style={{ fontSize: '0.86rem', margin: '0.6rem 0', lineHeight: 1.6 }}>
            {selected.statement}
          </p>

          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: '0.6rem 1rem',
              fontSize: '0.8rem',
              color: 'var(--prl-text-muted)',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem 0.9rem', alignItems: 'center' }}>
              <span className="prl-chip-list">
                <span>Dependências:</span>
                {selected.dependencies.length > 0 ? (
                  selected.dependencies.map((depId) => (
                    <button
                      key={depId}
                      type="button"
                      className="prl-chip"
                      style={{ cursor: 'pointer' }}
                      onClick={() => handleFocusNode(depId)}
                      title={`Centralizar e inspecionar ${depId}`}
                    >
                      {depId}
                    </button>
                  ))
                ) : (
                  <code>nenhuma (base)</code>
                )}
              </span>

              {dependentsOfSelected.length > 0 && (
                <span className="prl-chip-list">
                  <span>Dependentes:</span>
                  {dependentsOfSelected.slice(0, 6).map((dep) => (
                    <button
                      key={dep.id}
                      type="button"
                      className="prl-chip"
                      style={{ cursor: 'pointer' }}
                      onClick={() => handleFocusNode(dep.id)}
                      title={`Centralizar e inspecionar ${dep.id}`}
                    >
                      {dep.id}
                    </button>
                  ))}
                  {dependentsOfSelected.length > 6 && (
                    <span>+{dependentsOfSelected.length - 6}</span>
                  )}
                </span>
              )}

              <span>
                Originalidade: <strong>{selected.originalityAssessment}</strong>
              </span>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', alignItems: 'center' }}>
              <button
                type="button"
                className="prl-btn"
                onClick={() => handleFocusNode(selected.id)}
              >
                Centralizar nó
              </button>
              {selected.docSlug && (
                <a
                  href={`${import.meta.env.BASE_URL.replace(/\/$/, "")}/${selected.docSlug}/#${selected.id}`}
                  className="prl-btn prl-btn-primary"
                  style={{ textDecoration: 'none' }}
                >
                  Abrir dossiê →
                </a>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
