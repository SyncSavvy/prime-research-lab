import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  GAUSS_TAIL_POINTS,
  HANKEL_COUNTEREXAMPLES,
  HANKEL_TRUE_XI,
  LI_COEFFICIENTS_NO_ZEROS,
  PRONY_ZEROS,
  RECOVERY_RUNS,
  S_CRIT_ISOMETRIC_REVOLUTION,
  SURFACE_CURVE,
} from '../src/lib/intrinsicGeometryData';

const root = resolve(process.cwd());

describe('Phase 8 Intrinsic Arithmetic Geometry Observatory', () => {
  it('contains verified surface data with strict isometric threshold s_crit around 4.009', () => {
    expect(S_CRIT_ISOMETRIC_REVOLUTION).toBeGreaterThan(4.0);
    expect(S_CRIT_ISOMETRIC_REVOLUTION).toBeLessThan(4.02);
    expect(SURFACE_CURVE.length).toBeGreaterThanOrEqual(30);
    expect(SURFACE_CURVE.some((p) => !p.embeddable)).toBe(true);
    expect(SURFACE_CURVE.some((p) => p.embeddable)).toBe(true);
    for (const p of SURFACE_CURVE) {
      expect(p.K).toBeLessThan(0);
      expect(p.V).toBeGreaterThan(0);
    }
  });

  it('preserves both successful 25/50/100-prime recoveries and false-positive negative results', () => {
    expect(RECOVERY_RUNS.some((r) => r.target === 100 && r.matched === 100)).toBe(true);
    expect(RECOVERY_RUNS.some((r) => r.method === 'rational' && r.matched === 50)).toBe(true);
    expect(RECOVERY_RUNS.some((r) => r.matched < r.target)).toBe(true);
  });

  it('includes real Gauss oscillation samples, Prony zeros, positive Hankel r=1..10, and off-line counterexamples', () => {
    expect(GAUSS_TAIL_POINTS.length).toBeGreaterThanOrEqual(70);
    expect(PRONY_ZEROS.length).toBe(6);
    expect(HANKEL_TRUE_XI.length).toBe(10);
    expect(HANKEL_TRUE_XI.every((row) => row.det_H_positive && row.det_Hp_positive)).toBe(true);
    expect(LI_COEFFICIENTS_NO_ZEROS.every((c) => c.positive)).toBe(true);
    expect(HANKEL_COUNTEREXAMPLES.length).toBe(3);
    expect(HANKEL_COUNTEREXAMPLES.every((ce) => ce.first_r_with_det_Hp_nonpositive !== null)).toBe(true);
  });

  it('keeps epistemic guardrails, illustrative-vs-isometric distinction, and accessibility in component', () => {
    const src = readFileSync(
      resolve(root, 'src/components/visualizations/IntrinsicGeometryObservatory.tsx'),
      'utf8'
    );
    expect(src).toContain('role="tablist"');
    expect(src).toContain('prl-viz-stage-fullscreen');
    expect(src).toContain('RH permanece aberta');
    expect(src).toContain('projeção puramente');
    expect(src).toContain('imersão isométrica local');
  });
});
