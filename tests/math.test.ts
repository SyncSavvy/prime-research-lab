import { describe, expect, it } from 'vitest';
import {
  addExponentVectors,
  applyPrimeTranslation,
  cFunction,
  factorize,
  floorInvC,
  getDivisorPairs,
  isPrime,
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
});
