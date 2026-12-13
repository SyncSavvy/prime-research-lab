import { describe, expect, it } from 'vitest';
import {
  addExponentVectors,
  applyPrimeTranslation,
  cFunction,
  divisorMomentBigInt,
  divisorMomentContributions,
  divisorMomentFormulaBigInt,
  excessMomentBigInt,
  factorize,
  floorInvC,
  getDivisorPairs,
  getDivisorPairsBigInt,
  isPerfectSquare,
  isPrime,
  newtonElementarySymmetricBigInt,
  partialDirichletC,
  partialZeta,
  reconstructPhiBigInt,
  tauCount,
  transportedAddition,
} from '../src/lib/math';
import { runMultiplicativeExperiment } from '../experiments/typescript/multiplicative-checks';

describe('Prime Research Lab — Exact Number Theory & Multiplicative Geometry', () => {
  it('satisfies v(1) = 0, Phi(v(n)) = n, and v(mn) = v(m) + v(n) (THM-0001, THM-0002)', () => {
    expect(factorize(1)).toEqual({});
    expect(reconstructPhiBigInt({})).toBe(1n);

    for (const [m, n] of [
      [2, 2],
      [6, 5],
      [4, 25],
      [12, 18],
      [7, 13],
    ]) {
      const vm = factorize(m);
      const vn = factorize(n);
      expect(reconstructPhiBigInt(vm)).toBe(BigInt(m));
      expect(factorize(m * n)).toEqual(addExponentVectors(vm, vn));
    }
  });

  it('satisfies translation conjugation v(p*n) = T_p(v(n)) and commutativity (DEF-0003, LEM-0001)', () => {
    const v6 = factorize(6);
    const v30 = factorize(30);
    expect(applyPrimeTranslation(v6, 5, 1)).toEqual(v30);

    const a = factorize(20);
    expect(applyPrimeTranslation(applyPrimeTranslation(a, 3), 7)).toEqual(
      applyPrimeTranslation(applyPrimeTranslation(a, 7), 3)
    );
    expect(applyPrimeTranslation({}, 2, 2)).toEqual(factorize(4));
  });

  it('computes transported addition v(2) ⊕ v(3) = v(5) and verifies LEM-0002 experiment', () => {
    const res = transportedAddition(factorize(2), factorize(3));
    expect(res.sumInt).toBe(5);
    expect(res.vector).toEqual({ 5: 1 });
    expect(res.emergentPrimes).toEqual([5]);

    const exp = runMultiplicativeExperiment(45);
    expect(exp.homomorphismOk).toBe(true);
    expect(exp.ultrametricOk).toBe(true);
    expect(exp.coprimeWithEmergentPrime).toBe(exp.coprimePairsChecked);
  });

  it('verifies c(n), n=1 boundary case in floor(1/c(n)), and k^2 - h^2 = 4n bijection (THM-0003, LEM-0003)', () => {
    // Explicit edge case n = 1
    expect(tauCount(1)).toBe(1);
    expect(cFunction(1)).toBe(1);
    expect(floorInvC(1)).toBe(1);
    expect(isPrime(1)).toBe(false);

    // Primality for 2 <= n <= 200
    for (let n = 2; n <= 200; n++) {
      expect(floorInvC(n) === 1).toBe(isPrime(n));
      const pairs = getDivisorPairs(n);
      expect(pairs.length).toBe(cFunction(n));
      for (const p of pairs) {
        expect(p.d * p.q).toBe(n);
        expect(p.k * p.k - p.h * p.h).toBe(4 * n);
        expect(p.k * p.k + p.h * p.h).toBe(2 * p.radiusSq);
      }
    }
  });

  it('matches Dirichlet identity sum c(n)/n^s = (zeta(s)^2 + zeta(2s))/2 numerically for s = 3 (THM-0004)', () => {
    const N = 1500;
    const lhs = partialDirichletC(3, N);
    const z3 = partialZeta(3, N);
    const z6 = partialZeta(6, N);
    const rhs = 0.5 * (z3 * z3 + z6);
    expect(Math.abs(lhs - rhs)).toBeLessThan(1e-4);
  });

  it('verifies geometric divisor moments M_k(n), G_k(n) primality criterion, and Newton identities (THM-0006, THM-0008, LEM-0007)', () => {
    // Reference Wolfram & Python samples: {1,[1,2,4,8]}, {6,[2,50,1538,52850]}, {12,[3,210,23250,3128250]}, {25,[2,676,394376,245439376]}
    expect([0, 1, 2, 3].map((k) => divisorMomentBigInt(1, k))).toEqual([1n, 2n, 4n, 8n]);
    expect([0, 1, 2, 3].map((k) => divisorMomentBigInt(6, k))).toEqual([2n, 50n, 1538n, 52850n]);
    expect([0, 1, 2, 3].map((k) => divisorMomentBigInt(12, k))).toEqual([3n, 210n, 23250n, 3128250n]);
    expect([0, 1, 2, 3].map((k) => divisorMomentBigInt(25, k))).toEqual([2n, 676n, 394376n, 245439376n]);

    // Exact arithmetic identity for 1 <= n <= 60, 0 <= k <= 4
    for (let n = 1; n <= 60; n++) {
      expect(divisorMomentBigInt(n, 0)).toBe(BigInt(cFunction(n)));
      for (let k = 0; k <= 4; k++) {
        expect(divisorMomentBigInt(n, k)).toBe(divisorMomentFormulaBigInt(n, k));
      }
      if (n >= 2) {
        const g2 = excessMomentBigInt(n, 2);
        expect(g2 === 0n).toBe(isPrime(n));
        if (!isPrime(n)) {
          expect(g2 >= BigInt(2 * n) ** 2n).toBe(true);
        }
      }
    }

    // Boundary n = 1: G_k(1) = 0 although 1 is not prime
    expect(excessMomentBigInt(1, 2)).toBe(0n);

    // Non-multiplicativity witnesses: M_1 on (4,3) AND M_2 on squarefree (2,3)
    expect(divisorMomentBigInt(4, 1) * divisorMomentBigInt(3, 1)).toBe(250n);
    expect(divisorMomentBigInt(12, 1)).toBe(210n);
    expect(divisorMomentBigInt(2, 2) * divisorMomentBigInt(3, 2)).toBe(2500n);
    expect(divisorMomentBigInt(6, 2)).toBe(1538n);

    // k = 0 sharpness boundary: G_0(n) = 1 for n = p^2 (4), p^3 (8), pq (6)
    expect(excessMomentBigInt(4, 0)).toBe(1n);
    expect(excessMomentBigInt(6, 0)).toBe(1n);
    expect(excessMomentBigInt(8, 0)).toBe(1n);

    // M_1 collision witness (Issue #11): M_1(215) = M_1(217) = 48100, separated by M_2
    expect(divisorMomentBigInt(215, 1)).toBe(48100n);
    expect(divisorMomentBigInt(217, 1)).toBe(48100n);
    expect(divisorMomentBigInt(215, 2)).toBe(2140354952n);
    expect(divisorMomentBigInt(217, 2)).toBe(2218488200n);

    // Newton identities reconstruct elementary symmetric polynomials of {145, 40, 25} for n = 12
    const m12 = [1, 2, 3].map((k) => divisorMomentBigInt(12, k));
    const e12 = newtonElementarySymmetricBigInt(m12);
    expect(e12).toEqual([1n, 210n, 10425n, 145000n]);
  });

  it('preserves exact BigInt precision for large n > sqrt(MAX_SAFE_INTEGER) and rejects unsafe numbers (Issue #11 regression)', () => {
    // Prime n = 100000007: IEEE-754 Number(1 + n*n) rounds to 10000001400000048, exact is 10000001400000050n
    const nLarge = 100000007;
    const expectedQ = 10000001400000050n;

    expect(getDivisorPairsBigInt(nLarge)).toEqual([
      { d: 1n, q: 100000007n, radiusSq: expectedQ, k: 100000008n, h: 100000006n },
    ]);
    expect(divisorMomentBigInt(nLarge, 1)).toBe(expectedQ);
    expect(divisorMomentFormulaBigInt(nLarge, 1)).toBe(expectedQ);
    expect(excessMomentBigInt(nLarge, 1)).toBe(0n);
    expect(excessMomentBigInt(nLarge, 2)).toBe(0n);

    const contrib = divisorMomentContributions(nLarge, 1);
    expect(contrib.total).toBe(expectedQ);
    expect(contrib.trivialTerm).toBe(expectedQ);
    expect(contrib.excess).toBe(0n);
    expect(contrib.compositeLowerBound).toBe(200000014n);
    expect(contrib.rows[0].radiusSqBig).toBe(expectedQ);

    // Exact BigInt perfect square check near and beyond Number.MAX_SAFE_INTEGER
    expect(isPerfectSquare(100000007n * 100000007n)).toBe(true);
    expect(isPerfectSquare(100000007n * 100000007n + 1n)).toBe(false);

    // Numeric APIs must reject unsafe integers instead of silently rounding
    expect(() => getDivisorPairs(Number.MAX_SAFE_INTEGER + 2)).toThrow(RangeError);
    expect(() => divisorMomentBigInt(Number.MAX_SAFE_INTEGER + 2, 1)).toThrow(RangeError);
    expect(() => excessMomentBigInt(Number.MAX_SAFE_INTEGER + 2, 1)).toThrow(RangeError);
  });
});
