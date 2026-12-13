import { describe, expect, it } from 'vitest';
import {
  computeTruncatedSpectralTraces,
  cStarCount,
  decomposeCanonicalGcd,
  getSpectralLevel,
  tauStarCount,
} from '../src/lib/spectral';

describe('Spectral Geometry of Arithmetic Utilities (INV-0005 / EXP-0006)', () => {
  it('handles n = 1 boundary case and prime power characterization c*(p^a) = 1', () => {
    const lvl1 = getSpectralLevel(1, 2);
    expect(lvl1.tau).toBe(1);
    expect(lvl1.c).toBe(1);
    expect(lvl1.cAnti).toBe(0);
    expect(lvl1.tauStar).toBe(1);
    expect(lvl1.cStar).toBe(1);
    expect(lvl1.momentBig).toBe(4n);
    expect(lvl1.primMomentBig).toBe(4n);

    for (const pp of [2, 3, 4, 8, 9, 16, 25, 27, 49, 125]) {
      expect(cStarCount(pp)).toBe(1);
      expect(tauStarCount(pp)).toBe(2);
    }
    expect(cStarCount(6)).toBe(2);
    expect(cStarCount(30)).toBe(4); // omega(30) = 3 => 2^(3-1) = 4
  });

  it('verifies c(n) = sum_{g^2|n} c*(n/g^2) and M_k(n) = sum_{g^2|n} g^{2k} M_k*(n/g^2) for 1 <= n <= 200', () => {
    for (let n = 1; n <= 200; n++) {
      for (const k of [0, 1, 2]) {
        const lvl = getSpectralLevel(n, k);
        const decomp = decomposeCanonicalGcd(n, k);
        expect(lvl.c + lvl.cAnti).toBe(lvl.tau);
        expect(lvl.cStar).toBe(cStarCount(n));
        expect(lvl.tauStar).toBe(tauStarCount(n));
        expect(decomp.sumCStar).toBe(lvl.c);
        expect(decomp.sumWeightedMomentBig).toBe(lvl.momentBig);
      }
    }
  });

  it('uses pure BigInt arithmetic without precision loss for large prime n = 100000007', () => {
    const n = 100000007;
    const lvl = getSpectralLevel(n, 1);
    expect(lvl.c).toBe(1);
    expect(lvl.cStar).toBe(1);
    expect(lvl.momentBig).toBe(10000001400000050n);
    expect(lvl.primMomentBig).toBe(10000001400000050n);
  });

  it('rejects invalid inputs and non-convergent trace parameter s <= 1', () => {
    expect(() => getSpectralLevel(0, 1)).toThrow(RangeError);
    expect(() => getSpectralLevel(Number.MAX_SAFE_INTEGER + 2, 1)).toThrow(RangeError);
    expect(() => computeTruncatedSpectralTraces(20, 1.0, 0)).toThrow(RangeError);
  });

  it('computes consistent truncated traces for Re(s) > 2k + 1', () => {
    const tr = computeTruncatedSpectralTraces(60, 4.0, 1);
    expect(tr.trExpMinusSH).toBeGreaterThan(1.08);
    expect(tr.trExpMinusSK).toBeGreaterThan(tr.trExpMinusSKSim);
    expect(tr.trExpMinusSKSim).toBeGreaterThan(tr.trExpMinusSKStar);
    expect(tr.trRkExpMinusSKSim).toBeGreaterThan(tr.trRkExpMinusSKStar);
  });
});
