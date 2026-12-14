import { describe, expect, it } from 'vitest';
import { applyPrimeTranslation, factorize, reconstructPhiBigInt } from '../src/lib/math';
import {
  buildLatticeGridSegments,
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
} from '../src/lib/primeAxesProjection';

describe('Issue #20 — Prime-Axes 2D/3D Explorer & Projection Engine', () => {
  it('regression: maps 30 -> (1, 1, 1) on prime axes (2, 3, 5) via factorization and T_2, T_3, T_5', () => {
    const v30 = factorize(30);
    expect(extractProjectedCoords(v30, [2, 3, 5])).toEqual([1, 1, 1]);

    const step1 = applyPrimeTranslation({}, 2, 1);
    const step2 = applyPrimeTranslation(step1, 3, 1);
    const step3 = applyPrimeTranslation(step2, 5, 1);
    expect(reconstructPhiBigInt(step3)).toBe(30n);
    expect(extractProjectedCoords(step3, [2, 3, 5])).toEqual([1, 1, 1]);
  });

  it('matches canonical reference examples and reports hidden finite-support dimensions', () => {
    expect(extractProjectedCoords(factorize(1), [2, 3, 5])).toEqual([0, 0, 0]);
    expect(extractProjectedCoords(factorize(4), [2, 3, 5])).toEqual([2, 0, 0]);
    expect(extractProjectedCoords(factorize(20), [2, 3, 5])).toEqual([2, 0, 1]);
    expect(extractProjectedCoords(factorize(100), [2, 3, 5])).toEqual([2, 0, 2]);

    const v210 = factorize(210); // 2 * 3 * 5 * 7
    expect(extractProjectedCoords(v210, [2, 3, 5])).toEqual([1, 1, 1]);
    expect(getHiddenSupport(v210, [2, 3, 5], '3d')).toEqual([[7, 1]]);
    expect(getHiddenSupport(v210, [2, 3, 5], '2d')).toEqual([
      [5, 1],
      [7, 1],
    ]);
  });

  it('supports free 3D orbital rotation (yaw/pitch) and monotonic 2D projection', () => {
    const vp = { width: 820, height: 520 };
    const pA = projectLatticePoint([1, 1, 1], '3d', DEFAULT_3D_CAMERA, vp, 4);
    const pB = projectLatticePoint(
      [1, 1, 1],
      '3d',
      { ...DEFAULT_3D_CAMERA, yawDeg: DEFAULT_3D_CAMERA.yawDeg + 45 },
      vp,
      4
    );
    const pC = projectLatticePoint(
      [1, 1, 1],
      '3d',
      { ...DEFAULT_3D_CAMERA, pitchDeg: DEFAULT_3D_CAMERA.pitchDeg + 30 },
      vp,
      4
    );
    expect(pA.sx).not.toBeCloseTo(pB.sx, 2);
    expect(pA.sy).not.toBeCloseTo(pC.sy, 2);

    // 2D projection monotonicity: increasing x moves right, increasing y moves up (smaller sy)
    const p00 = projectLatticePoint([0, 0, 0], '2d', DEFAULT_2D_CAMERA, vp, 4);
    const p20 = projectLatticePoint([2, 0, 0], '2d', DEFAULT_2D_CAMERA, vp, 4);
    const p02 = projectLatticePoint([0, 2, 0], '2d', DEFAULT_2D_CAMERA, vp, 4);
    expect(p20.sx).toBeGreaterThan(p00.sx);
    expect(p02.sy).toBeLessThan(p00.sy);
  });

  it('clamps zoom/pitch/yaw, expands axis extent dynamically, and fits trajectory inside viewport', () => {
    expect(clampZoom(0.01)).toBeGreaterThanOrEqual(0.45);
    expect(clampZoom(99)).toBeLessThanOrEqual(2.8);
    expect(clampPitch(-120)).toBe(-80);
    expect(clampPitch(120)).toBe(85);
    expect(normalizeYaw(200)).toBe(-160);

    const vecs = [factorize(1), factorize(30), factorize(64)]; // 64 = 2^6
    expect(computeAxisExtent(vecs, [2, 3, 5])).toBe(7);
    expect(buildLatticeGridSegments(4, '3d').length).toBeGreaterThan(
      buildLatticeGridSegments(4, '2d').length
    );

    for (const width of [360, 768, 1024, 1440]) {
      const vp = { width, height: 500 };
      const fitted = computeFitCamera(vecs, [2, 3, 5], '3d', DEFAULT_3D_CAMERA, vp);
      expect(fitted.zoom).toBeGreaterThanOrEqual(0.45);
      expect(fitted.zoom).toBeLessThanOrEqual(2.8);
      const p30 = projectLatticePoint([1, 1, 1], '3d', fitted, vp, 7);
      expect(p30.sx).toBeGreaterThan(0);
      expect(p30.sx).toBeLessThan(vp.width);
      expect(p30.sy).toBeGreaterThan(0);
      expect(p30.sy).toBeLessThan(vp.height);
    }
  });
});
