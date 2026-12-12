/**
 * Prime Research Lab — Exact Integer Arithmetic & Multiplicative Geometry Utilities
 *
 * Uses exact integer / BigInt arithmetic for all number-theoretic functions so
 * finite experiments and visualizations remain mathematically faithful.
 */

export type ExponentVector = Record<number, number>;

export const FIRST_PRIMES = [
  2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71, 73, 79, 83, 89, 97,
];

export function isPrime(n: number): boolean {
  if (!Number.isInteger(n) || n < 2) return false;
  if (n % 2 === 0) return n === 2;
  if (n % 3 === 0) return n === 3;
  for (let i = 5; i * i <= n; i += 6) {
    if (n % i === 0 || n % (i + 2) === 0) return false;
  }
  return true;
}

/**
 * Exact prime factorization v(n) = (nu_p(n))_p with finite support for positive integer n >= 1.
 * Domain: safe positive integers 1 <= n <= Number.MAX_SAFE_INTEGER.
 */
export function factorize(n: number): ExponentVector {
  if (!Number.isInteger(n) || n < 1) {
    throw new RangeError(`Domínio inválido: n deve ser inteiro positivo (recebido: ${n}).`);
  }
  const vec: ExponentVector = {};
  let rem = n;
  let d = 2;
  while (d * d <= rem) {
    while (rem % d === 0) {
      vec[d] = (vec[d] ?? 0) + 1;
      rem = Math.floor(rem / d);
    }
    d = d === 2 ? 3 : d + 2;
  }
  if (rem > 1) {
    vec[rem] = (vec[rem] ?? 0) + 1;
  }
  return vec;
}

/**
 * Exact reconstruction map Phi(a) = prod_p p^{a_p} using BigInt to prevent overflow.
 */
export function reconstructPhiBigInt(vec: ExponentVector): bigint {
  let prod = 1n;
  for (const [pStr, exp] of Object.entries(vec)) {
    const p = Number(pStr);
    if (exp < 0 || !Number.isInteger(exp)) {
      throw new RangeError(`Expoente inválido em p=${p}: ${exp}`);
    }
    if (exp === 0) continue;
    prod *= BigInt(p) ** BigInt(exp);
  }
  return prod;
}

/**
 * Monoid addition in N^(P): corresponds to integer multiplication v(mn) = v(m) + v(n).
 */
export function addExponentVectors(a: ExponentVector, b: ExponentVector): ExponentVector {
  const out: ExponentVector = {};
  const keys = new Set([...Object.keys(a), ...Object.keys(b)]);
  for (const k of keys) {
    const p = Number(k);
    const sum = (a[p] ?? 0) + (b[p] ?? 0);
    if (sum > 0) out[p] = sum;
  }
  return out;
}

/**
 * Elementary prime translation operator T_p^k(a) = a + k * e_p.
 */
export function applyPrimeTranslation(vec: ExponentVector, prime: number, k = 1): ExponentVector {
  if (!isPrime(prime)) {
    throw new RangeError(`T_p requer p primo (recebido: ${prime}).`);
  }
  if (!Number.isInteger(k) || k < 0) {
    throw new RangeError(`Expoente k deve ser natural não negativo (recebido: ${k}).`);
  }
  const out: ExponentVector = { ...vec };
  if (k > 0) {
    out[prime] = (out[prime] ?? 0) + k;
  }
  return out;
}

/**
 * Transported arithmetic addition: a ⊕ b := v(Phi(a) + Phi(b)).
 * Returns resulting vector, integer value, and newly emerged primes outside supp(a) U supp(b).
 */
export function transportedAddition(a: ExponentVector, b: ExponentVector): {
  sumInt: number;
  vector: ExponentVector;
  emergentPrimes: number[];
  preservedGcdSupport: ExponentVector;
} {
  const phiA = reconstructPhiBigInt(a);
  const phiB = reconstructPhiBigInt(b);
  const sumBig = phiA + phiB;
  if (sumBig > BigInt(Number.MAX_SAFE_INTEGER)) {
    throw new RangeError('Soma excede Number.MAX_SAFE_INTEGER para fatoração interativa rápida.');
  }
  const sumInt = Number(sumBig);
  const vector = factorize(sumInt);

  const oldSupport = new Set<number>([
    ...Object.entries(a)
      .filter(([, e]) => e > 0)
      .map(([p]) => Number(p)),
    ...Object.entries(b)
      .filter(([, e]) => e > 0)
      .map(([p]) => Number(p)),
  ]);

  const emergentPrimes = Object.entries(vector)
    .filter(([p, e]) => e > 0 && !oldSupport.has(Number(p)))
    .map(([p]) => Number(p))
    .sort((x, y) => x - y);

  const preservedGcdSupport: ExponentVector = {};
  for (const p of oldSupport) {
    const m = Math.min(a[p] ?? 0, b[p] ?? 0);
    if (m > 0) preservedGcdSupport[p] = m;
  }

  return { sumInt, vector, emergentPrimes, preservedGcdSupport };
}

export function formatFactorization(vec: ExponentVector): string {
  const entries = Object.entries(vec)
    .map(([p, e]) => [Number(p), e] as const)
    .filter(([, e]) => e > 0)
    .sort((a, b) => a[0] - b[0]);
  if (entries.length === 0) return '1 (suporte vazio)';
  return entries.map(([p, e]) => (e === 1 ? `${p}` : `${p}^${e}`)).join(' · ');
}

export interface DivisorPairGeometry {
  d: number;
  q: number;
  /** R_d^2 = d^2 + (n/d)^2 */
  radiusSq: number;
  /** k = n/d + d */
  k: number;
  /** h = n/d - d */
  h: number;
}

/**
 * Returns all unordered positive divisor pairs (d, n/d) with 1 <= d <= sqrt(n),
 * their circle squared radii R_d^2 = d^2 + (n/d)^2, and Fermat coordinates (k, h) with k^2 - h^2 = 4n.
 */
export function getDivisorPairs(n: number): DivisorPairGeometry[] {
  if (!Number.isInteger(n) || n < 1) {
    throw new RangeError(`n deve ser inteiro positivo (recebido: ${n}).`);
  }
  const pairs: DivisorPairGeometry[] = [];
  for (let d = 1; d * d <= n; d++) {
    if (n % d === 0) {
      const q = Math.floor(n / d);
      pairs.push({
        d,
        q,
        radiusSq: d * d + q * q,
        k: q + d,
        h: q - d,
      });
    }
  }
  return pairs;
}

export function tauCount(n: number): number {
  const vec = factorize(n);
  let prod = 1;
  for (const exp of Object.values(vec)) {
    prod *= exp + 1;
  }
  return prod;
}

/** c(n) = ceil(tau(n) / 2), number of unordered divisor pairs {d, n/d}. */
export function cFunction(n: number): number {
  return Math.ceil(tauCount(n) / 2);
}

/**
 * Filter floor(1 / c(n)).
 * NOTE: equals 1 for BOTH n = 1 AND all primes p >= 2!
 * Primality requires n >= 2 (or subtracting the n = 1 term).
 */
export function floorInvC(n: number): number {
  return Math.floor(1 / cFunction(n));
}

export function partialDirichletC(s: number, N: number): number {
  if (s <= 1) throw new RangeError('Convergência absoluta exige Re(s) > 1.');
  let sum = 0;
  for (let n = 1; n <= N; n++) {
    sum += cFunction(n) / Math.pow(n, s);
  }
  return sum;
}

export function partialZeta(s: number, N: number): number {
  if (s <= 1) throw new RangeError('Convergência absoluta exige Re(s) > 1.');
  let sum = 0;
  for (let n = 1; n <= N; n++) {
    sum += 1 / Math.pow(n, s);
  }
  return sum;
}
