/**
 * Prime Research Lab — Exact Arithmetic Utilities for Spectral Geometry of Arithmetic
 * (INV-0005, DEF-0009, DEF-0010, LEM-0009, THM-0013..THM-0017)
 *
 * Uses pure BigInt arithmetic before squaring/adding/exponentiating to guarantee zero
 * IEEE-754 precision loss, keeping approximate floating-point projections strictly separate.
 */

export interface SpectralBasisState {
  a: number;
  b: number;
  gcd: number;
  primitiveA: number;
  primitiveB: number;
  isPrimitive: boolean;
  isDiagonal: boolean;
  /** Exact R eigenvalue: a^2 + b^2 as BigInt */
  radiusSqBig: bigint;
  /** Approximate floating-point radius sqrt(a^2 + b^2) for SVG visualization only */
  radiusApprox: number;
  /** Contribution (a^2 + b^2)^k as BigInt */
  momentContribBig: bigint;
  /** Human-readable ket label for e_{a,b} in Sym^2(H) */
  ketLabel: string;
}

export interface SpectralLevelSummary {
  n: number;
  energyLnN: number;
  tau: number;
  c: number;
  cAnti: number;
  tauStar: number;
  cStar: number;
  omega: number;
  isSquare: boolean;
  states: SpectralBasisState[];
  /** Exact spectral trace Tr_{V_n^sim}(R^k) = M_k(n) */
  momentBig: bigint;
  /** Exact primitive spectral trace Tr_{V_n^{sim,*}}((R*)^k) = M_k*(n) */
  primMomentBig: bigint;
}

export interface TruncatedSpectralTraces {
  nMax: number;
  s: number;
  k: number;
  trExpMinusSH: number;
  trExpMinusSK: number;
  trExpMinusSKSim: number;
  trExpMinusSKStar: number;
  trRkExpMinusSKSim: number;
  trRkExpMinusSKStar: number;
}

export function gcdNumber(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    const t = x % y;
    x = y;
    y = t;
  }
  return x;
}

function assertSafePositiveInt(n: number, label = 'n'): void {
  if (!Number.isSafeInteger(n) || n < 1) {
    throw new RangeError(`${label} deve ser inteiro positivo seguro (recebido: ${n}).`);
  }
}

export function omegaCount(n: number): number {
  assertSafePositiveInt(n);
  let rem = n;
  let count = 0;
  let d = 2;
  while (d * d <= rem) {
    if (rem % d === 0) {
      count += 1;
      while (rem % d === 0) rem = Math.floor(rem / d);
    }
    d = d === 2 ? 3 : d + 2;
  }
  if (rem > 1) count += 1;
  return count;
}

/** Exact primitive ordered factorization count tau*(n) = 2^{omega(n)}. */
export function tauStarCount(n: number): number {
  assertSafePositiveInt(n);
  return 2 ** omegaCount(n);
}

/** Exact primitive symmetric multiplicity c*(n) = (2^{omega(n)} + delta_{n,1}) / 2. */
export function cStarCount(n: number): number {
  assertSafePositiveInt(n);
  if (n === 1) return 1;
  return 2 ** (omegaCount(n) - 1);
}

/**
 * Builds the exact spectral eigenspace V_n^sim = ker(K_sim - (ln n)I) with orthonormal
 * basis vectors e_{a,b}, eigenvalues of R (a^2 + b^2 in pure BigInt), primitive/gcd
 * classification, and exact trace Tr_{V_n^sim}(R^k).
 */
export function getSpectralLevel(n: number, k = 1): SpectralLevelSummary {
  assertSafePositiveInt(n, 'n');
  if (!Number.isSafeInteger(k) || k < 0) {
    throw new RangeError(`k deve ser natural não negativo (recebido: ${k}).`);
  }
  const kBig = BigInt(k);
  const states: SpectralBasisState[] = [];
  let tau = 0;
  let cAnti = 0;
  let tauStar = 0;
  let cStar = 0;
  let isSquare = false;
  let momentBig = 0n;
  let primMomentBig = 0n;

  for (let a = 1; a * a <= n; a++) {
    if (n % a !== 0) continue;
    const b = Math.floor(n / a);
    const isDiag = a === b;
    if (isDiag) {
      tau += 1;
      isSquare = true;
    } else {
      tau += 2;
      cAnti += 1;
    }

    const g = gcdNumber(a, b);
    const isPrimitive = g === 1;
    if (isPrimitive) {
      cStar += 1;
      tauStar += isDiag ? 1 : 2;
    }

    const aBig = BigInt(a);
    const bBig = BigInt(b);
    const radiusSqBig = aBig * aBig + bBig * bBig;
    const momentContribBig = radiusSqBig ** kBig;
    momentBig += momentContribBig;
    if (isPrimitive) {
      primMomentBig += momentContribBig;
    }

    states.push({
      a,
      b,
      gcd: g,
      primitiveA: Math.floor(a / g),
      primitiveB: Math.floor(b / g),
      isPrimitive,
      isDiagonal: isDiag,
      radiusSqBig,
      radiusApprox: Math.hypot(a, b),
      momentContribBig,
      ketLabel: isDiag
        ? `|${a}⟩ ⊗ |${a}⟩`
        : `(1/√2)(|${a}⟩ ⊗ |${b}⟩ + |${b}⟩ ⊗ |${a}⟩)`,
    });
  }

  return {
    n,
    energyLnN: Math.log(n),
    tau,
    c: states.length,
    cAnti,
    tauStar,
    cStar,
    omega: omegaCount(n),
    isSquare,
    states,
    momentBig,
    primMomentBig,
  };
}

/**
 * Verifies the canonical gcd decomposition identities for a given n and k:
 *   c(n) = sum_{g^2 | n} c*(n / g^2)
 *   M_k(n) = sum_{g^2 | n} g^{2k} M_k*(n / g^2)
 */
export function decomposeCanonicalGcd(n: number, k = 1): {
  terms: Array<{ g: number; m: number; cStarM: number; primMomentBig: bigint; weightedBig: bigint }>;
  sumCStar: number;
  sumWeightedMomentBig: bigint;
} {
  assertSafePositiveInt(n, 'n');
  if (!Number.isSafeInteger(k) || k < 0) {
    throw new RangeError(`k deve ser natural não negativo (recebido: ${k}).`);
  }
  const terms: Array<{
    g: number;
    m: number;
    cStarM: number;
    primMomentBig: bigint;
    weightedBig: bigint;
  }> = [];
  let sumCStar = 0;
  let sumWeightedMomentBig = 0n;
  const expBig = BigInt(2 * k);

  for (let g = 1; g * g <= n; g++) {
    const g2 = g * g;
    if (n % g2 !== 0) continue;
    const m = Math.floor(n / g2);
    const lvl = getSpectralLevel(m, k);
    const weightedBig = BigInt(g) ** expBig * lvl.primMomentBig;
    terms.push({
      g,
      m,
      cStarM: lvl.cStar,
      primMomentBig: lvl.primMomentBig,
      weightedBig,
    });
    sumCStar += lvl.cStar;
    sumWeightedMomentBig += weightedBig;
  }

  return { terms, sumCStar, sumWeightedMomentBig };
}

/**
 * Computes truncated finite-N operator traces for educational inspection (NOT analytic continuation).
 * Requires s > 2k + 1 for absolute convergence of the moment trace Tr(R^k e^{-s K_sim}).
 */
export function computeTruncatedSpectralTraces(
  nMax: number,
  s: number,
  k: number
): TruncatedSpectralTraces {
  assertSafePositiveInt(nMax, 'nMax');
  if (!Number.isSafeInteger(k) || k < 0) {
    throw new RangeError(`k deve ser natural não negativo (recebido: ${k}).`);
  }
  if (!Number.isFinite(s) || s <= 1) {
    throw new RangeError(`Traço de classe de traço exige Re(s) > 1 (recebido: s=${s}).`);
  }

  let trExpMinusSH = 0;
  let trExpMinusSK = 0;
  let trExpMinusSKSim = 0;
  let trExpMinusSKStar = 0;
  let trRkExpMinusSKSim = 0;
  let trRkExpMinusSKStar = 0;

  for (let n = 1; n <= nMax; n++) {
    const lvl = getSpectralLevel(n, k);
    const weight = Math.pow(n, -s);
    trExpMinusSH += weight;
    trExpMinusSK += lvl.tau * weight;
    trExpMinusSKSim += lvl.c * weight;
    trExpMinusSKStar += lvl.cStar * weight;
    trRkExpMinusSKSim += Number(lvl.momentBig) * weight;
    trRkExpMinusSKStar += Number(lvl.primMomentBig) * weight;
  }

  return {
    nMax,
    s,
    k,
    trExpMinusSH,
    trExpMinusSK,
    trExpMinusSKSim,
    trExpMinusSKStar,
    trRkExpMinusSKSim,
    trRkExpMinusSKStar,
  };
}
