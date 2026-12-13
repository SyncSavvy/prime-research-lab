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
  /** R_d^2 = d^2 + (n/d)^2 as IEEE-754 Number (exact for n <= 94,906,265; use radiusSqBig for exact BigInt). */
  radiusSq: number;
  /** Exact R_d^2 = d^2 + (n/d)^2 computed purely in BigInt (no IEEE-754 precision loss). */
  radiusSqBig: bigint;
  /** k = n/d + d */
  k: number;
  /** h = n/d - d */
  h: number;
}

export interface DivisorPairBigInt {
  d: bigint;
  q: bigint;
  /** Exact R_d^2 = d^2 + (n/d)^2 in BigInt. */
  radiusSq: bigint;
  /** Exact k = n/d + d in BigInt. */
  k: bigint;
  /** Exact h = n/d - d in BigInt. */
  h: bigint;
}

function toPositiveBigInt(n: number | bigint, label = 'n'): bigint {
  if (typeof n === 'bigint') {
    if (n < 1n) {
      throw new RangeError(`${label} deve ser inteiro positivo (recebido: ${n}).`);
    }
    return n;
  }
  if (!Number.isSafeInteger(n) || n < 1) {
    throw new RangeError(
      `${label} deve ser inteiro positivo seguro (Number.isSafeInteger; recebido: ${n}).`
    );
  }
  return BigInt(n);
}

/** Exact integer square root floor(sqrt(n)) for non-negative BigInt using Newton's method. */
export function isqrtBigInt(n: bigint): bigint {
  if (n < 0n) throw new RangeError(`isqrtBigInt requer n >= 0 (recebido: ${n}).`);
  if (n < 2n) return n;
  let x = 1n << (BigInt(n.toString(2).length + 1) >> 1n);
  while (true) {
    const y = (x + n / x) >> 1n;
    if (y >= x) return x;
    x = y;
  }
}

/**
 * Exact BigInt unordered divisor pairs (d, n/d) with 1 <= d <= sqrt(n).
 * Converts operands to BigInt BEFORE squaring/adding to eliminate IEEE-754 overflow.
 */
export function getDivisorPairsBigInt(n: number | bigint): DivisorPairBigInt[] {
  const bn = toPositiveBigInt(n);
  const limit = isqrtBigInt(bn);
  const pairs: DivisorPairBigInt[] = [];
  for (let d = 1n; d <= limit; d++) {
    if (bn % d === 0n) {
      const q = bn / d;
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

/**
 * Returns all unordered positive divisor pairs (d, n/d) with 1 <= d <= sqrt(n),
 * their circle squared radii R_d^2 = d^2 + (n/d)^2, and Fermat coordinates (k, h) with k^2 - h^2 = 4n.
 * Validates Number.isSafeInteger(n) and computes exact `radiusSqBig` in BigInt.
 */
export function getDivisorPairs(n: number): DivisorPairGeometry[] {
  if (!Number.isSafeInteger(n) || n < 1) {
    throw new RangeError(`n deve ser inteiro positivo seguro (recebido: ${n}).`);
  }
  return getDivisorPairsBigInt(n).map((p) => ({
    d: Number(p.d),
    q: Number(p.q),
    radiusSq: Number(p.radiusSq),
    radiusSqBig: p.radiusSq,
    k: Number(p.k),
    h: Number(p.h),
  }));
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

export function isPerfectSquare(n: number | bigint): boolean {
  if (typeof n === 'bigint') {
    if (n < 0n) return false;
    const r = isqrtBigInt(n);
    return r * r === n;
  }
  if (!Number.isSafeInteger(n) || n < 0) return false;
  const bn = BigInt(n);
  const r = isqrtBigInt(bn);
  return r * r === bn;
}

export function binomialBigInt(n: number, k: number): bigint {
  if (k < 0 || k > n) return 0n;
  const m = Math.min(k, n - k);
  let res = 1n;
  for (let i = 1; i <= m; i++) {
    res = (res * BigInt(n - m + i)) / BigInt(i);
  }
  return res;
}

export interface DivisorMomentContribution extends DivisorPairGeometry {
  /** Exact q^k = (d^2 + (n/d)^2)^k as BigInt. */
  contribution: bigint;
  /** Approximate hyperbolic log-ratio t = ln((n/d)/d) >= 0 (floating-point display only). */
  hyperbolicT: number;
  /** Approximate share of M_k(n) in [0, 100] percent (display only). */
  sharePct: number;
  /** Whether this pair is the trivial pair (1, n). */
  isTrivial: boolean;
  /** Whether this pair lies on the diagonal d = n/d (perfect square). */
  isDiagonal: boolean;
}

/**
 * Exact k-th geometric divisor moment M_k(n) = sum_{d | n, d^2 <= n} (d^2 + (n/d)^2)^k.
 * Uses pure BigInt arithmetic throughout (safe for arbitrarily large n).
 */
export function divisorMomentBigInt(n: number | bigint, k: number): bigint {
  if (!Number.isInteger(k) || k < 0) {
    throw new RangeError(`Ordem k deve ser inteiro não negativo (recebido: ${k}).`);
  }
  const pairs = getDivisorPairsBigInt(n);
  let total = 0n;
  const bk = BigInt(k);
  for (const p of pairs) {
    total += p.radiusSq ** bk;
  }
  return total;
}

/**
 * Exact arithmetic identity for M_k(n) in pure BigInt arithmetic (THM-0006):
 *   2 M_k(n) = sum_{j=0}^k C(k, j) sum_{d|n} d^{2(k-j)} (n/d)^{2j} + (2n)^k I_square(n).
 */
export function divisorMomentFormulaBigInt(n: number | bigint, k: number): bigint {
  const bn = toPositiveBigInt(n);
  if (!Number.isInteger(k) || k < 0) {
    throw new RangeError(`Ordem k deve ser inteiro não negativo (recebido: ${k}).`);
  }
  const limit = isqrtBigInt(bn);
  const divs: bigint[] = [];
  for (let d = 1n; d <= limit; d++) {
    if (bn % d === 0n) {
      divs.push(d);
      const q = bn / d;
      if (q !== d) divs.push(q);
    }
  }
  const bk = BigInt(k);
  let ordered = 0n;
  for (let j = 0; j <= k; j++) {
    const c = binomialBigInt(k, j);
    let inner = 0n;
    const e1 = BigInt(2 * (k - j));
    const e2 = BigInt(2 * j);
    for (const d of divs) {
      const q = bn / d;
      inner += (d ** e1) * (q ** e2);
    }
    ordered += c * inner;
  }
  const diag = isPerfectSquare(bn) ? (2n * bn) ** bk : 0n;
  return (ordered + diag) / 2n;
}

/**
 * Excess geometric moment G_k(n) = M_k(n) - (1 + n^2)^k (THM-0008).
 * Converts n to BigInt BEFORE squaring so large n (e.g. n = 100000007) stays 100% exact.
 * For n >= 2: G_k(n) = 0 iff n is prime; for composites, G_k(n) >= (2n)^k.
 * Boundary case: G_k(1) = 0 even though 1 is not prime.
 */
export function excessMomentBigInt(n: number | bigint, k: number): bigint {
  const bn = toPositiveBigInt(n);
  if (!Number.isInteger(k) || k < 0) {
    throw new RangeError(`Ordem k deve ser inteiro não negativo (recebido: ${k}).`);
  }
  const bk = BigInt(k);
  const m = divisorMomentBigInt(bn, k);
  const trivial = (1n + bn * bn) ** bk;
  return m - trivial;
}

/**
 * Computes per-circle contributions to M_k(n) with exact BigInt values and shares.
 * Keeps exact BigInt quantities cleanly separated from approximate floating-point display metrics.
 */
export function divisorMomentContributions(n: number, k: number): {
  total: bigint;
  trivialTerm: bigint;
  excess: bigint;
  compositeLowerBound: bigint;
  rows: DivisorMomentContribution[];
} {
  const bn = toPositiveBigInt(n);
  if (!Number.isInteger(k) || k < 0) {
    throw new RangeError(`Ordem k deve ser inteiro não negativo (recebido: ${k}).`);
  }
  const pairs = getDivisorPairs(n);
  const bk = BigInt(k);
  const raw = pairs.map((p) => ({
    ...p,
    contribution: p.radiusSqBig ** bk,
    hyperbolicT: Math.log(p.q / p.d),
    isTrivial: p.d === 1,
    isDiagonal: p.d === p.q,
  }));
  const total = raw.reduce((acc, r) => acc + r.contribution, 0n);
  const rows: DivisorMomentContribution[] = raw.map((r) => {
    const sharePct = total > 0n ? Number((r.contribution * 10000n) / total) / 100 : 0;
    return { ...r, sharePct };
  });
  const trivialTerm = (1n + bn * bn) ** bk;
  const excess = total - trivialTerm;
  const compositeLowerBound = (2n * bn) ** bk;
  return { total, trivialTerm, excess, compositeLowerBound, rows };
}

/**
 * Exact Newton identities: given [M_1(n), ..., M_c(n)], returns elementary
 * symmetric polynomials [e_0, e_1, ..., e_c] of the squared radii {q_1, ..., q_c} (LEM-0007).
 */
export function newtonElementarySymmetricBigInt(moments1ToC: bigint[]): bigint[] {
  const c = moments1ToC.length;
  const e: bigint[] = new Array<bigint>(c + 1).fill(0n);
  e[0] = 1n;
  for (let j = 1; j <= c; j++) {
    let acc = 0n;
    for (let i = 1; i <= j; i++) {
      const sign = (i - 1) % 2 === 0 ? 1n : -1n;
      acc += sign * e[j - i] * moments1ToC[i - 1];
    }
    e[j] = acc / BigInt(j);
  }
  return e;
}
