import React, { useMemo, useState } from 'react';
import {
  computeTopologicalDepths,
  FORMAL_LABELS,
  getAllItems,
  STATUS_LABELS,
  type RegistryItem,
} from '../../lib/registry';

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

export const DependencyGraph: React.FC = () => {
  const allItems = useMemo(() => getAllItems(), []);
  const [domainFilter, setDomainFilter] = useState<string>('all');
  const [showThematic, setShowThematic] = useState<boolean>(false);
  const [selectedId, setSelectedId] = useState<string>('INV-0001');

  const items = useMemo(() => {
    if (domainFilter === 'all') return allItems;
    return allItems.filter((it) => it.domain === domainFilter);
  }, [allItems, domainFilter]);

  const { positions, width, height, visibleById } = useMemo(() => {
    const depths = computeTopologicalDepths(items);
    const layers = new Map<number, RegistryItem[]>();
    for (const it of items) {
      const d = depths.get(it.id) ?? 0;
      if (!layers.has(d)) layers.set(d, []);
      layers.get(d)!.push(it);
    }

    const colWidth = 175;
    const rowHeight = 72;
    const padX = 24;
    const padY = 26;

    const maxDepth = Math.max(0, ...Array.from(layers.keys()));
    let maxRows = 1;
    for (const arr of layers.values()) {
      arr.sort((a, b) => a.id.localeCompare(b.id));
      maxRows = Math.max(maxRows, arr.length);
    }

    const pos = new Map<string, { x: number; y: number }>();
    for (const [depth, arr] of layers.entries()) {
      const totalH = arr.length * rowHeight;
      const offsetY = (maxRows * rowHeight - totalH) / 2;
      arr.forEach((it, idx) => {
        pos.set(it.id, {
          x: padX + depth * colWidth,
          y: padY + offsetY + idx * rowHeight,
        });
      });
    }

    return {
      positions: pos,
      width: Math.max(680, padX * 2 + (maxDepth + 1) * colWidth),
      height: Math.max(320, padY * 2 + maxRows * rowHeight),
      visibleById: new Map(items.map((it) => [it.id, it])),
    };
  }, [items]);

  const selected = visibleById.get(selectedId) ?? items[0] ?? null;

  const relatedSet = useMemo(() => {
    if (!selected) return new Set<string>();
    const s = new Set<string>([selected.id]);
    for (const dep of selected.dependencies) s.add(dep);
    for (const it of items) {
      if (it.dependencies.includes(selected.id)) s.add(it.id);
    }
    return s;
  }, [selected, items]);

  return (
    <div className="prl-viz-card">
      <div className="prl-viz-controls" style={{ justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', alignItems: 'center' }}>
          <label style={{ fontSize: '0.82rem', fontWeight: 600 }}>Domínio:</label>
          <select
            className="prl-input"
            value={domainFilter}
            onChange={(e) => setDomainFilter(e.target.value)}
          >
            <option value="all">Todos ({allItems.length} registros)</option>
            <option value="fundamentals">Fundamentos (1–2)</option>
            <option value="multiplicative-geometry">Geometria Multiplicativa (3–6)</option>
            <option value="divisor-geometry">Geometria dos Divisores (7–8)</option>
            <option value="analytic-number-theory">Teoria Analítica (9–11)</option>
            <option value="open-problems">Problemas em Aberto (12)</option>
          </select>

          <label style={{ fontSize: '0.82rem', display: 'inline-flex', alignItems: 'center', gap: '0.35rem', cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={showThematic}
              onChange={(e) => setShowThematic(e.target.checked)}
            />
            Mostrar ligações temáticas (tracejado)
          </label>
        </div>

        <div style={{ fontSize: '0.76rem', color: 'var(--prl-text-muted)' }}>
          Setas sólidas = dependência lógica (DAG acíclico) · Clique em um nó para inspecionar
        </div>
      </div>

      <div style={{ overflowX: 'auto', borderRadius: '0.5rem', border: '1px solid var(--prl-border)', background: 'var(--prl-surface-alt)' }}>
        <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} role="img" aria-label="Grafo de dependências matemáticas">
          <defs>
            <marker id="prl-arrow" markerWidth="8" markerHeight="8" refX="7" refY="3.5" orient="auto">
              <path d="M0,0 L8,3.5 L0,7 Z" fill="#64748b" />
            </marker>
            <marker id="prl-arrow-hi" markerWidth="8" markerHeight="8" refX="7" refY="3.5" orient="auto">
              <path d="M0,0 L8,3.5 L0,7 Z" fill="#38bdf8" />
            </marker>
          </defs>

          {/* Optional thematic links (dashed) */}
          {showThematic &&
            items.map((it) =>
              (it.thematicLinks ?? []).map((targetId) => {
                const from = positions.get(it.id);
                const to = positions.get(targetId);
                if (!from || !to || it.id > targetId) return null;
                return (
                  <line
                    key={`th-${it.id}-${targetId}`}
                    x1={from.x + 70}
                    y1={from.y + 24}
                    x2={to.x + 70}
                    y2={to.y + 24}
                    stroke="#94a3b8"
                    strokeOpacity={0.28}
                    strokeWidth={1.2}
                    strokeDasharray="4 4"
                  />
                );
              })
            )}

          {/* Logical dependencies (directed DAG edges: dep -> item) */}
          {items.map((it) =>
            it.dependencies.map((depId) => {
              const from = positions.get(depId);
              const to = positions.get(it.id);
              if (!from || !to) return null;
              const isHi = selected && (it.id === selected.id || depId === selected.id);
              const x1 = from.x + 140;
              const y1 = from.y + 24;
              const x2 = to.x - 2;
              const y2 = to.y + 24;
              const mx = (x1 + x2) / 2;
              return (
                <path
                  key={`dep-${depId}-${it.id}`}
                  d={`M ${x1} ${y1} C ${mx} ${y1}, ${mx} ${y2}, ${x2} ${y2}`}
                  fill="none"
                  stroke={isHi ? '#38bdf8' : '#64748b'}
                  strokeOpacity={isHi ? 0.95 : 0.45}
                  strokeWidth={isHi ? 2.2 : 1.3}
                  markerEnd={isHi ? 'url(#prl-arrow-hi)' : 'url(#prl-arrow)'}
                />
              );
            })
          )}

          {/* Nodes */}
          {items.map((it) => {
            const p = positions.get(it.id);
            if (!p) return null;
            const isSel = selected?.id === it.id;
            const isDim = selected && !relatedSet.has(it.id);
            const accent = TYPE_COLORS[it.type] ?? '#38bdf8';
            return (
              <g
                key={it.id}
                transform={`translate(${p.x}, ${p.y})`}
                onClick={() => setSelectedId(it.id)}
                style={{ cursor: 'pointer', opacity: isDim ? 0.42 : 1 }}
              >
                <rect
                  width={140}
                  height={48}
                  rx={8}
                  fill="var(--prl-surface)"
                  stroke={isSel ? '#38bdf8' : accent}
                  strokeWidth={isSel ? 2.5 : 1.4}
                />
                <rect width={6} height={48} rx={3} fill={accent} />
                <text x={14} y={18} fontSize={11} fontWeight={700} fontFamily="monospace" fill="currentColor">
                  {it.id}
                </text>
                <text x={14} y={35} fontSize={10} fill="var(--prl-text-muted)">
                  {it.title.length > 21 ? `${it.title.slice(0, 20)}…` : it.title}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {selected && (
        <div style={{ marginTop: '0.9rem', padding: '0.85rem 1rem', borderRadius: '0.55rem', border: '1px solid var(--prl-border)', background: 'var(--prl-surface-alt)' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem' }}>
            <div>
              <span className="prl-id-badge">{selected.id}</span>{' '}
              <strong>{selected.title}</strong>{' '}
              <span style={{ fontSize: '0.78rem', color: 'var(--prl-text-muted)' }}>({TYPE_SHORT[selected.type]})</span>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
              <span className="prl-pill prl-pill-info">{STATUS_LABELS[selected.status]}</span>
              <span className="prl-pill">Lean: {FORMAL_LABELS[selected.formalizationStatus]}</span>
            </div>
          </div>
          <p style={{ fontSize: '0.86rem', margin: '0.55rem 0' }}>{selected.statement}</p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.9rem', fontSize: '0.8rem', color: 'var(--prl-text-muted)', alignItems: 'center' }}>
            <span>Dependências: <code>{selected.dependencies.length ? selected.dependencies.join(', ') : 'nenhuma (base)'}</code></span>
            <span>Originalidade: <strong>{selected.originalityAssessment}</strong></span>
            {selected.docSlug && (
              <a href={`/${selected.docSlug}/`} style={{ fontWeight: 700, color: 'var(--sl-color-accent)' }}>
                Abrir documento →
              </a>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
