/**
 * Prime Research Lab — Pure Layout & Viewport Math for DependencyGraph (Issue #19)
 *
 * Computes dynamic topological DAG layouts for any registry size (no hardcoded node counts),
 * legible multi-line labels, fit-to-view transforms, focal-point zoom, and node centering.
 */

import { computeTopologicalDepths, type RegistryItem } from './registry';

export const GRAPH_MIN_SCALE = 0.25;
export const GRAPH_MAX_SCALE = 2.4;

export interface GraphNodePosition {
  id: string;
  x: number;
  y: number;
  depth: number;
}

export interface DependencyGraphLayout {
  nodeWidth: number;
  nodeHeight: number;
  colPitch: number;
  rowPitch: number;
  padX: number;
  padY: number;
  width: number;
  height: number;
  layerCount: number;
  maxLayerSize: number;
  positions: Map<string, GraphNodePosition>;
  visibleById: Map<string, RegistryItem>;
}

export interface ViewportTransform {
  scale: number;
  tx: number;
  ty: number;
}

export function clampScale(scale: number): number {
  if (!Number.isFinite(scale)) return 1;
  return Math.min(GRAPH_MAX_SCALE, Math.max(GRAPH_MIN_SCALE, scale));
}

/**
 * Wraps a title into at most `maxLines` readable lines of `maxChars` characters,
 * breaking at word boundaries whenever possible.
 */
export function wrapNodeLabel(title: string, maxChars = 25, maxLines = 2): string[] {
  const clean = title.trim().replace(/\s+/g, ' ');
  if (!clean) return [''];
  if (clean.length <= maxChars) return [clean];

  const words = clean.split(' ');
  const lines: string[] = [];
  let current = '';

  for (let i = 0; i < words.length; i++) {
    const word = words[i];
    const candidate = current ? `${current} ${word}` : word;
    if (candidate.length <= maxChars) {
      current = candidate;
    } else if (!current) {
      lines.push(`${word.slice(0, maxChars - 1)}…`);
      if (lines.length === maxLines) return lines;
    } else {
      lines.push(current);
      if (lines.length === maxLines - 1) {
        const rest = words.slice(i).join(' ');
        lines.push(rest.length <= maxChars ? rest : `${rest.slice(0, maxChars - 1).trimEnd()}…`);
        return lines;
      }
      current = word;
    }
  }

  if (current && lines.length < maxLines) {
    lines.push(current);
  }
  return lines.slice(0, maxLines);
}

/**
 * Computes a collision-free layered DAG layout that scales smoothly to arbitrary registry sizes.
 */
export function computeDependencyGraphLayout(items: RegistryItem[]): DependencyGraphLayout {
  const nodeWidth = 224;
  const nodeHeight = 66;
  const colGap = 76;
  const rowGap = 22;
  const colPitch = nodeWidth + colGap;
  const rowPitch = nodeHeight + rowGap;
  const padX = 36;
  const padY = 36;

  const depths = computeTopologicalDepths(items);
  const layers = new Map<number, RegistryItem[]>();
  for (const it of items) {
    const d = depths.get(it.id) ?? 0;
    if (!layers.has(d)) layers.set(d, []);
    layers.get(d)!.push(it);
  }

  const maxDepth = layers.size > 0 ? Math.max(...Array.from(layers.keys())) : 0;
  let maxLayerSize = 1;
  for (const arr of layers.values()) {
    arr.sort((a, b) => a.id.localeCompare(b.id));
    if (arr.length > maxLayerSize) maxLayerSize = arr.length;
  }

  const totalLayerHeight = maxLayerSize * rowPitch - rowGap;
  const positions = new Map<string, GraphNodePosition>();

  for (const [depth, arr] of layers.entries()) {
    const colH = arr.length * rowPitch - rowGap;
    const offsetY = (totalLayerHeight - colH) / 2;
    arr.forEach((it, idx) => {
      positions.set(it.id, {
        id: it.id,
        x: padX + depth * colPitch,
        y: padY + offsetY + idx * rowPitch,
        depth,
      });
    });
  }

  const width = Math.max(760, padX * 2 + (maxDepth + 1) * colPitch - colGap);
  const height = Math.max(460, padY * 2 + totalLayerHeight);

  return {
    nodeWidth,
    nodeHeight,
    colPitch,
    rowPitch,
    padX,
    padY,
    width,
    height,
    layerCount: layers.size,
    maxLayerSize,
    positions,
    visibleById: new Map(items.map((it) => [it.id, it])),
  };
}

/**
 * Computes a viewport transform that frames all graph nodes cleanly inside
 * `(viewportWidth, viewportHeight)` without clipping.
 */
export function computeFitToViewTransform(
  layout: DependencyGraphLayout,
  viewportWidth: number,
  viewportHeight: number,
  padding = 24
): ViewportTransform {
  const safeW = Math.max(240, viewportWidth);
  const safeH = Math.max(240, viewportHeight);
  const availW = Math.max(120, safeW - padding * 2);
  const availH = Math.max(120, safeH - padding * 2);

  const rawScale = Math.min(availW / layout.width, availH / layout.height, 1.05);
  const scale = clampScale(rawScale);

  const scaledW = layout.width * scale;
  const scaledH = layout.height * scale;

  return {
    scale,
    tx: (safeW - scaledW) / 2,
    ty: (safeH - scaledH) / 2,
  };
}

/**
 * Computes a new viewport transform zooming toward `(focalX, focalY)` in viewport coordinates.
 */
export function computeZoomAtPoint(
  current: ViewportTransform,
  targetScale: number,
  focalX: number,
  focalY: number
): ViewportTransform {
  const nextScale = clampScale(targetScale);
  const worldX = (focalX - current.tx) / current.scale;
  const worldY = (focalY - current.ty) / current.scale;
  return {
    scale: nextScale,
    tx: focalX - worldX * nextScale,
    ty: focalY - worldY * nextScale,
  };
}

/**
 * Centers a specific node inside the viewport at `targetScale`.
 */
export function computeFocusNodeTransform(
  layout: DependencyGraphLayout,
  nodeId: string,
  viewportWidth: number,
  viewportHeight: number,
  targetScale = 1.0
): ViewportTransform | null {
  const pos = layout.positions.get(nodeId);
  if (!pos) return null;
  const scale = clampScale(targetScale);
  const centerX = pos.x + layout.nodeWidth / 2;
  const centerY = pos.y + layout.nodeHeight / 2;
  return {
    scale,
    tx: viewportWidth / 2 - centerX * scale,
    ty: viewportHeight / 2 - centerY * scale,
  };
}
