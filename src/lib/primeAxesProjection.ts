/**
 * Prime Research Lab — 2D/3D Prime-Axes Projection & Orbit Camera Engine (Issue #20)
 *
 * Pure, deterministic geometry helpers for projecting finite-support elements
 * of the free commutative monoid N^(P) onto 2 or 3 selected prime axes.
 *
 * Algebraic note: N^(P) is a free commutative monoid (NOT a vector space over a field).
 */

import type { ExponentVector } from './math';

export type ProjectionMode = '3d' | '2d';

export interface PrimeAxesCamera {
  yawDeg: number;
  pitchDeg: number;
  zoom: number;
  panX: number;
  panY: number;
}

export interface ViewportSize {
  width: number;
  height: number;
}

export interface ProjectedPoint {
  sx: number;
  sy: number;
  depth: number;
  coords: [number, number, number];
}

export interface GridSegment3D {
  from: [number, number, number];
  to: [number, number, number];
  kind: 'grid-x' | 'grid-y' | 'grid-z';
}

export const MIN_AXES_ZOOM = 0.45;
export const MAX_AXES_ZOOM = 2.8;
export const MIN_PITCH_DEG = -80;
export const MAX_PITCH_DEG = 85;

export const DEFAULT_3D_CAMERA: PrimeAxesCamera = {
  yawDeg: 38,
  pitchDeg: 24,
  zoom: 1,
  panX: 0,
  panY: 0,
};

export const DEFAULT_2D_CAMERA: PrimeAxesCamera = {
  yawDeg: 0,
  pitchDeg: 0,
  zoom: 1,
  panX: 0,
  panY: 0,
};

export const CAMERA_PRESETS_3D: Record<'isometric' | 'top' | 'front', Pick<PrimeAxesCamera, 'yawDeg' | 'pitchDeg'>> = {
  isometric: { yawDeg: 38, pitchDeg: 24 },
  top: { yawDeg: 45, pitchDeg: 74 },
  front: { yawDeg: 14, pitchDeg: 8 },
};

export function clampZoom(zoom: number): number {
  if (!Number.isFinite(zoom)) return 1;
  return Math.max(MIN_AXES_ZOOM, Math.min(MAX_AXES_ZOOM, zoom));
}

export function clampPitch(pitchDeg: number): number {
  if (!Number.isFinite(pitchDeg)) return DEFAULT_3D_CAMERA.pitchDeg;
  return Math.max(MIN_PITCH_DEG, Math.min(MAX_PITCH_DEG, pitchDeg));
}

export function normalizeYaw(yawDeg: number): number {
  if (!Number.isFinite(yawDeg)) return DEFAULT_3D_CAMERA.yawDeg;
  let wrapped = ((yawDeg + 180) % 360 + 360) % 360 - 180;
  if (wrapped === -180) wrapped = 180;
  return wrapped;
}

export function extractProjectedCoords(
  vec: ExponentVector,
  axes: readonly [number, number, number]
): [number, number, number] {
  return [vec[axes[0]] ?? 0, vec[axes[1]] ?? 0, vec[axes[2]] ?? 0];
}

export function getHiddenSupport(
  vec: ExponentVector,
  axes: readonly [number, number, number],
  mode: ProjectionMode
): Array<[number, number]> {
  const visible = mode === '2d' ? new Set([axes[0], axes[1]]) : new Set(axes);
  return Object.entries(vec)
    .map(([p, e]) => [Number(p), e] as [number, number])
    .filter(([p, e]) => e > 0 && !visible.has(p))
    .sort((a, b) => a[0] - b[0]);
}

export function computeAxisExtent(
  vectors: readonly ExponentVector[],
  axes: readonly [number, number, number],
  minExtent = 4
): number {
  let maxExp = 0;
  for (const vec of vectors) {
    const [x, y, z] = extractProjectedCoords(vec, axes);
    if (x > maxExp) maxExp = x;
    if (y > maxExp) maxExp = y;
    if (z > maxExp) maxExp = z;
  }
  return Math.max(minExtent, Math.min(12, maxExp + 1));
}

/**
 * Projects a lattice point `(x, y, z)` into SVG coordinates for either:
 * - `2d`: Cartesian `(e_x, e_y)` slice with origin near lower-left;
 * - `3d`: Free orbital rotation around vertical Z-axis (`yawDeg`) and elevation (`pitchDeg`).
 */
export function projectLatticePoint(
  coords: readonly [number, number, number],
  mode: ProjectionMode,
  camera: PrimeAxesCamera,
  viewport: ViewportSize,
  extent = 4
): ProjectedPoint {
  const [x, y, z] = coords;
  const cx = viewport.width / 2;
  const cy = viewport.height / 2;
  const zoom = clampZoom(camera.zoom);

  if (mode === '2d') {
    const usableW = Math.max(220, viewport.width - 150);
    const usableH = Math.max(200, viewport.height - 130);
    const unit = (Math.min(usableW, usableH) / Math.max(extent, 1)) * zoom;
    const originX = cx - (extent * unit) / 2 + camera.panX;
    const originY = cy + (extent * unit) / 2 + camera.panY;
    return {
      sx: originX + x * unit,
      sy: originY - y * unit,
      depth: z,
      coords: [x, y, z],
    };
  }

  // Center the orbital pivot gently around (extent*0.25, extent*0.25, extent*0.22)
  // so the positive octant sits balanced in the viewport at zoom = 1.
  const pivotX = extent * 0.28;
  const pivotY = extent * 0.28;
  const pivotZ = extent * 0.24;

  const dx = x - pivotX;
  const dy = y - pivotY;
  const dz = z - pivotZ;

  const yaw = (camera.yawDeg * Math.PI) / 180;
  const pitch = (clampPitch(camera.pitchDeg) * Math.PI) / 180;

  const cosY = Math.cos(yaw);
  const sinY = Math.sin(yaw);
  const cosP = Math.cos(pitch);
  const sinP = Math.sin(pitch);

  // Rotate around Z (yaw), placing +X to the front-right and +Y to the front-left by default
  const rx = dx * cosY - dy * sinY;
  const ry = dx * sinY + dy * cosY;

  // Tilt by pitch around horizontal screen axis
  const screenX = rx;
  const screenY = ry * sinP - dz * cosP;
  const depth = ry * cosP + dz * sinP;

  const baseUnit = (Math.min(viewport.width, viewport.height) / (extent * 2.15)) * zoom;

  return {
    sx: cx + screenX * baseUnit + camera.panX,
    sy: cy + screenY * baseUnit + camera.panY,
    depth,
    coords: [x, y, z],
  };
}

export function buildLatticeGridSegments(extent: number, mode: ProjectionMode): GridSegment3D[] {
  const segs: GridSegment3D[] = [];
  for (let i = 1; i <= extent; i += 1) {
    // Lines parallel to X on Z = 0 plane
    segs.push({ from: [0, i, 0], to: [extent, i, 0], kind: 'grid-x' });
    // Lines parallel to Y on Z = 0 plane
    segs.push({ from: [i, 0, 0], to: [i, extent, 0], kind: 'grid-y' });
  }
  if (mode === '3d') {
    // Subtle vertical back-wall guides on X = 0 and Y = 0 planes for depth perception
    for (let k = 1; k <= extent; k += 1) {
      segs.push({ from: [0, 0, k], to: [extent, 0, k], kind: 'grid-z' });
      segs.push({ from: [0, 0, k], to: [0, extent, k], kind: 'grid-z' });
    }
  }
  return segs;
}

/**
 * Computes a clean centered camera that fits the positive lattice and trajectory comfortably.
 */
export function computeFitCamera(
  vectors: readonly ExponentVector[],
  axes: readonly [number, number, number],
  mode: ProjectionMode,
  currentCamera: PrimeAxesCamera,
  viewport: ViewportSize
): PrimeAxesCamera {
  const extent = computeAxisExtent(vectors, axes);
  const baseCam: PrimeAxesCamera = {
    yawDeg: mode === '3d' ? currentCamera.yawDeg : 0,
    pitchDeg: mode === '3d' ? currentCamera.pitchDeg : 0,
    zoom: 1,
    panX: 0,
    panY: 0,
  };

  const sampleCoords: Array<[number, number, number]> = [
    [0, 0, 0],
    [extent, 0, 0],
    [0, extent, 0],
    ...(mode === '3d' ? ([[0, 0, extent]] as Array<[number, number, number]>) : []),
    ...vectors.map((v) => extractProjectedCoords(v, axes)),
  ];

  const projected = sampleCoords.map((c) => projectLatticePoint(c, mode, baseCam, viewport, extent));
  const minX = Math.min(...projected.map((p) => p.sx));
  const maxX = Math.max(...projected.map((p) => p.sx));
  const minY = Math.min(...projected.map((p) => p.sy));
  const maxY = Math.max(...projected.map((p) => p.sy));

  const spanX = Math.max(1, maxX - minX);
  const spanY = Math.max(1, maxY - minY);
  const padX = Math.max(54, viewport.width * 0.12);
  const padY = Math.max(46, viewport.height * 0.12);
  const availW = Math.max(120, viewport.width - padX * 2);
  const availH = Math.max(120, viewport.height - padY * 2);

  const zoom = clampZoom(Math.min(availW / spanX, availH / spanY, 1.35));
  const scaledCam: PrimeAxesCamera = { ...baseCam, zoom };
  const scaledPts = sampleCoords.map((c) => projectLatticePoint(c, mode, scaledCam, viewport, extent));
  const sMinX = Math.min(...scaledPts.map((p) => p.sx));
  const sMaxX = Math.max(...scaledPts.map((p) => p.sx));
  const sMinY = Math.min(...scaledPts.map((p) => p.sy));
  const sMaxY = Math.max(...scaledPts.map((p) => p.sy));

  return {
    ...scaledCam,
    panX: viewport.width / 2 - (sMinX + sMaxX) / 2,
    panY: viewport.height / 2 - (sMinY + sMaxY) / 2,
  };
}
