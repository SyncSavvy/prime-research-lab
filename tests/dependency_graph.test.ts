import { describe, expect, it } from 'vitest';
import { getAllItems, type RegistryItem } from '../src/lib/registry';
import {
  computeDependencyGraphLayout,
  computeFitToViewTransform,
  computeFocusNodeTransform,
  computeZoomAtPoint,
  GRAPH_MAX_SCALE,
  GRAPH_MIN_SCALE,
  wrapNodeLabel,
} from '../src/lib/graphLayout';

function buildSyntheticRegistry(count: number): RegistryItem[] {
  const base = getAllItems()[0];
  const items: RegistryItem[] = [];
  for (let i = 1; i <= count; i++) {
    const id = `THM-${String(i).padStart(4, '0')}`;
    const deps: string[] = [];
    if (i > 1) deps.push(`THM-${String(Math.max(1, i - 1)).padStart(4, '0')}`);
    if (i > 4 && i % 3 === 0) deps.push(`THM-${String(i - 4).padStart(4, '0')}`);
    items.push({
      ...base,
      id,
      type: 'theorem',
      title: `Resultado Sintético ${i} sobre Estrutura Multiplicativa e Divisores`,
      dependencies: deps,
      thematicLinks: i > 2 ? [`THM-${String(i - 2).padStart(4, '0')}`] : [],
    });
  }
  return items;
}

describe('DependencyGraph Layout & Viewport Navigation (Issue #19)', () => {
  it('lays out the live canonical registry without hardcoding item count and preserves DAG left-to-right order', () => {
    const items = getAllItems();
    const layout = computeDependencyGraphLayout(items);
    expect(layout.positions.size).toBe(items.length);
    expect(layout.width).toBeGreaterThanOrEqual(760);
    expect(layout.height).toBeGreaterThanOrEqual(460);

    // Every logical dependency edge must point strictly left-to-right
    for (const it of items) {
      const targetPos = layout.positions.get(it.id)!;
      for (const depId of it.dependencies) {
        const depPos = layout.positions.get(depId);
        if (depPos) {
          expect(depPos.x).toBeLessThan(targetPos.x);
        }
      }
    }
  });

  it('scales cleanly as the registry grows beyond current size (75 and 120 items) without overlapping nodes', () => {
    for (const size of [75, 120]) {
      const items = buildSyntheticRegistry(size);
      const layout = computeDependencyGraphLayout(items);
      expect(layout.positions.size).toBe(size);

      // Verify zero node bounding-box overlap within any layer
      const byDepth = new Map<number, number[]>();
      for (const p of layout.positions.values()) {
        if (!byDepth.has(p.depth)) byDepth.set(p.depth, []);
        byDepth.get(p.depth)!.push(p.y);
      }
      for (const ys of byDepth.values()) {
        ys.sort((a, b) => a - b);
        for (let i = 1; i < ys.length; i++) {
          expect(ys[i] - ys[i - 1]).toBeGreaterThanOrEqual(layout.nodeHeight);
        }
      }
    }
  });

  it('computes valid Fit-All transforms across responsive viewports (360, 768, 1024, 1440px)', () => {
    const layout = computeDependencyGraphLayout(getAllItems());
    for (const vw of [360, 768, 1024, 1440]) {
      const fit = computeFitToViewTransform(layout, vw, 560);
      expect(fit.scale).toBeGreaterThanOrEqual(GRAPH_MIN_SCALE);
      expect(fit.scale).toBeLessThanOrEqual(GRAPH_MAX_SCALE);
      expect(Number.isFinite(fit.tx)).toBe(true);
      expect(Number.isFinite(fit.ty)).toBe(true);
    }
  });

  it('keeps focal point stable during zoom, clamps bounds, and centers focused nodes', () => {
    const layout = computeDependencyGraphLayout(getAllItems());
    const initial = computeFitToViewTransform(layout, 1024, 600);
    const focalX = 400;
    const focalY = 250;
    const worldBeforeX = (focalX - initial.tx) / initial.scale;
    const worldBeforeY = (focalY - initial.ty) / initial.scale;

    const zoomed = computeZoomAtPoint(initial, initial.scale * 1.5, focalX, focalY);
    const worldAfterX = (focalX - zoomed.tx) / zoomed.scale;
    const worldAfterY = (focalY - zoomed.ty) / zoomed.scale;

    expect(worldAfterX).toBeCloseTo(worldBeforeX, 6);
    expect(worldAfterY).toBeCloseTo(worldBeforeY, 6);
    expect(computeZoomAtPoint(initial, 99, focalX, focalY).scale).toBe(GRAPH_MAX_SCALE);
    expect(computeZoomAtPoint(initial, 0.01, focalX, focalY).scale).toBe(GRAPH_MIN_SCALE);

    const focused = computeFocusNodeTransform(layout, 'INV-0003', 1024, 600, 1.0);
    expect(focused).not.toBeNull();
    const nodePos = layout.positions.get('INV-0003')!;
    const screenCenterX = focused!.tx + (nodePos.x + layout.nodeWidth / 2) * focused!.scale;
    const screenCenterY = focused!.ty + (nodePos.y + layout.nodeHeight / 2) * focused!.scale;
    expect(screenCenterX).toBeCloseTo(512, 4);
    expect(screenCenterY).toBeCloseTo(300, 4);
  });

  it('wraps long node labels cleanly into at most 2 readable lines', () => {
    expect(wrapNodeLabel('Função Zeta', 26, 2)).toEqual(['Função Zeta']);
    const lines = wrapNodeLabel(
      'Identidade Aritmética Exata dos Momentos Geométricos dos Divisores',
      26,
      2
    );
    expect(lines.length).toBe(2);
    for (const line of lines) {
      expect(line.length).toBeLessThanOrEqual(26);
    }
  });
});
