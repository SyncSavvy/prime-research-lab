/**
 * Arithmetic Phase Observatory — Mathematical Engine (ENG)
 *
 * Pure TypeScript complex-analysis and arithmetic-oscillator engine supporting:
 * 1. Complex plane coordinates s = sigma + i*t (including critical line sigma = 1/2);
 * 2. Individual integer oscillators n^{-s} = n^{-sigma} * exp(-i*t*ln(n)), logarithmic
 *    frequencies omega_n = ln(n), prime factorizations, and Omega(n) classification;
 * 3. Tip-to-tail phasor walks across four synchronized modes:
 *    - 'dirichlet': Partial Dirichlet sum S_N(s) = sum_{n=1}^N n^{-s}
 *    - 'eta': Dirichlet eta sum eta_N(s) = sum_{n=1}^N (-1)^{n-1} n^{-s}
 *    - 'zeta': Analytic continuation via Euler-Maclaurin (NIST DLMF §25.2.9) with
 *              rigorous analytic remainder bound |R_{N,M}(s)| strictly separated from
 *              heuristic IEEE-754 rounding estimates, Stieltjes-Laurent stabilization
 *              in the punctured neighborhood 0 < |s - 1| < 1e-4, exact pole only at
 *              s = 1, and removable singularities s_k = 1 + i*2*pi*k/ln(2) avoided;
 *    - 'prime-semiprime': Separate prime (Omega=1) and semiprime (Omega=2) chains;
 * 4. Classical Euler-Maclaurin geometric reference layer:
 *    S_N(s) - zeta(s) = N^{1-s}/(1-s) + O_s(N^{-sigma}) (NIST DLMF §25.2),
 *    asymptotic logarithmic spiral, center zeta(s), theoretical radius, deviation,
 *    radial factor per turn k = exp(2*pi*(1 - sigma)/|t|), and regime diagnostics;
 * 5. Step-by-step multiplicative rotation composition for any composite integer n = prod p_j.
 */

export interface Complex {
  re: number;
  im: number;
}

export type ArithmeticKind = 'unit' | 'prime' | 'semiprime' | 'higher';

export type ObservatoryMode = 'dirichlet' | 'eta' | 'zeta' | 'prime-semiprime';

export type SingularityKind =
  | 'regular'
  | 'pole_s1'
  | 'near_pole_s1'
  | 'removable_eta_singularity';

export type EvaluationMethod = 'exact-pole' | 'stieltjes-laurent' | 'euler-maclaurin';

export type SpiralRegimeKind =
  | 'pole_s1'
  | 'real_convergent'
  | 'real_divergent'
  | 'contractive'
  | 'critical_circle'
  | 'expansive';

export interface PrimeFactorExp {
  p: number;
  exp: number;
}

export interface OscillatorTerm {
  n: number;
  kind: ArithmeticKind;
  omegaBig: number; // Omega(n): total prime factors with multiplicity
  factors: PrimeFactorExp[];
  factorizationLabel: string;
  frequency: number; // ln(n)
  amplitude: number; // n^{-sigma}
  rawPhase: number; // -t * ln(n) (unwrapped, radians)
  wrappedPhase: number; // wrapped to (-pi, pi]
  sign: 1 | -1; // (-1)^{n-1} in eta mode, +1 otherwise
  effectivePhase: number; // wrapped phase after sign flip
  term: Complex; // effective vector contribution z_n in active mode
  rawTerm: Complex; // n^{-s} without alternating sign
  activeInMode: boolean; // false for unit/higher when filtering prime-semiprime
}

export interface WalkVertex {
  index: number; // 0 = origin, k = after k-th term
  n: number; // 0 for origin, integer n otherwise
  kind: ArithmeticKind | 'origin';
  from: Complex;
  to: Complex;
  delta: Complex;
}

export interface ZetaContinuationResult {
  s: Complex;
  zeta: Complex | null; // null ONLY at exact pole s = 1 + 0i
  eta: Complex; // finite everywhere (eta(1) = ln 2)
  etaDenominator: Complex; // 1 - 2^{1-s}
  etaDenominatorAbs: number;
  singularity: SingularityKind;
  singularityNote: string;
  evaluationMethod: EvaluationMethod;
  poleDistance: number;
  nearestRemovableT: number;
  laurentPrincipal: Complex | null; // 1/(s-1) + gamma when near s = 1
  emN: number; // Euler-Maclaurin cutoff N (0 if Stieltjes-Laurent used)
  emM: number; // Euler-Maclaurin Bernoulli order M (0 if Stieltjes-Laurent used)
  /**
   * Rigorous analytic truncation bound (theorem in C, independent of floating-point):
   * - For Euler-Maclaurin (DLMF §25.2.9, sigma + 2M + 1 > 0):
   *   |R_{N,M}(s)| <= (1 + |s + 2M + 1| / (sigma + 2M + 1)) * |T_{M+1}(s)|.
   * - For Stieltjes-Laurent near s = 1 (|w| < 1e-4):
   *   <= (|gamma_4|/24) * |w|^4 / (1 - |w|).
   */
  analyticRemainderBound: number;
  /**
   * Heuristic IEEE-754 floating-point rounding estimate (NOT a certified proof bound).
   * Strictly separated from analyticRemainderBound.
   */
  heuristicRoundingEstimate: number;
  partialHead: Complex; // sum_{n=1}^{N-1} n^{-s}
  continuationBridge: Complex | null; // zeta(s) - S_{viewN}(s)
}

export interface EulerMaclaurinSpiralAnalysis {
  s: Complex;
  N: number;
  regime: SpiralRegimeKind;
  regimeTitle: string;
  regimeExplanation: string;
  center: Complex | null; // zeta(s) for s != 1, null at exact pole s = 1
  partialSum: Complex; // S_N(s) = sum_{n=1}^N n^{-s}
  asymptoticTerm: Complex | null; // N^{1-s} / (1 - s)
  asymptoticEndpoint: Complex | null; // zeta(s) + N^{1-s} / (1 - s)
  theoreticalRadius: number | null; // N^{1-sigma} / |1 - s|
  actualRadius: number | null; // |S_N(s) - zeta(s)|
  deviation: number | null; // |S_N(s) - (zeta(s) + N^{1-s}/(1-s))|
  referenceScaleNSigma: number; // N^{-sigma}
  deviationRatio: number | null; // deviation / N^{-sigma} (asymptotically ~ 0.5)
  radialFactorPerTurn: number | null; // k = exp(2*pi*(1 - sigma)/|t|) for t != 0
  logRadialFactorPerTurn: number | null; // 2*pi*(1 - sigma)/|t| for t != 0
  turnsCompleted: number; // |t| * ln(N) / (2*pi)
  spiralPoints: Complex[]; // sampled continuous curve u -> zeta(s) + u^{1-s}/(1-s), u in [1, N]
  harmonicEstimateAtPole: number | null; // ln(N) + gamma + 1/(2N) when s = 1
}

export interface CompositeRotationStep {
  stepIndex: number; // 1..k
  prime: number;
  primeFrequency: number; // ln(p)
  primeAmplitude: number; // p^{-sigma}
  primeAngle: number; // -t * ln(p) (unwrapped)
  primeWrappedAngle: number;
  primeVector: Complex; // p^{-s}
  productBefore: number;
  productAfter: number;
  cumulativeAngleBefore: number; // unwrapped
  cumulativeAngleAfter: number; // unwrapped
  cumulativeWrappedAngle: number;
  cumulativeAmplitude: number; // productAfter^{-sigma}
  cumulativeVector: Complex; // productAfter^{-s}
}

export interface CompositePhaseDecomposition {
  n: number;
  kind: ArithmeticKind;
  factors: PrimeFactorExp[];
  factorizationLabel: string;
  expandedPrimes: number[];
  steps: CompositeRotationStep[];
  finalVector: Complex;
  directVector: Complex;
  compositionError: number; // |finalVector - directVector|
  totalFrequency: number; // ln(n)
  sumPrimeFrequencies: number; // sum ln(p_j)
  totalUnwrappedAngle: number; // -t * ln(n)
  totalWrappedAngle: number;
  finalAmplitude: number;
}

export interface PrimeSemiprimeDecomposition {
  primeWalk: WalkVertex[];
  semiprimeWalk: WalkVertex[];
  higherWalk: WalkVertex[];
  primeSum: Complex;
  semiprimeSum: Complex;
  higherSum: Complex;
  unitSum: Complex;
  combinedPB: Complex; // S_P + S_B
  contrastPB: Complex; // Raw unnormalized difference S_P - S_B (distinct from INV-0010 additive contrast F)
  totalAll: Complex; // 1 + S_P + S_B + S_H = S_N
  primeCount: number;
  semiprimeCount: number;
  higherCount: number;
  relativePhaseRad: number; // arg(S_P) - arg(S_B) wrapped to (-pi, pi]
  coherenceCos: number; // cos(relativePhaseRad) in [-1, 1]
}

export interface KnownZero {
  index: number;
  gamma: number;
  label: string;
}

export const EULER_GAMMA = 0.5772156649015329;
/** Stieltjes constants gamma_0..gamma_4 for Laurent expansion zeta(1+w) = 1/w + sum (-1)^k gamma_k w^k / k!. */
const STIELTJES_GAMMA = [
  0.5772156649015329, // gamma_0
  -0.07281584548367672, // gamma_1
  -0.009690363192872318, // gamma_2
  0.0020538344203033458, // gamma_3
  0.0023253700654673001, // gamma_4 (used for Laurent remainder bound)
] as const;

export const LN_2 = Math.LN2;
export const TWO_PI = 2 * Math.PI;
export const REMOVABLE_PERIOD_T = TWO_PI / LN_2; // ~ 9.064720283654388

/** First 10 non-trivial zeros rho_k = 1/2 + i*gamma_k (Odlyzko / LMFDB reference values). */
export const FIRST_RIEMANN_ZEROS: readonly KnownZero[] = [
  { index: 1, gamma: 14.134725141734693, label: 'ρ₁ (γ₁ ≈ 14,135)' },
  { index: 2, gamma: 21.022039638771555, label: 'ρ₂ (γ₂ ≈ 21,022)' },
  { index: 3, gamma: 25.010857580145688, label: 'ρ₃ (γ₃ ≈ 25,011)' },
  { index: 4, gamma: 30.424876125859513, label: 'ρ₄ (γ₄ ≈ 30,425)' },
  { index: 5, gamma: 32.935061587739189, label: 'ρ₅ (γ₅ ≈ 32,935)' },
  { index: 6, gamma: 37.586178158825671, label: 'ρ₆ (γ₆ ≈ 37,586)' },
  { index: 7, gamma: 40.918719012147495, label: 'ρ₇ (γ₇ ≈ 40,919)' },
  { index: 8, gamma: 43.327073280914999, label: 'ρ₈ (γ₈ ≈ 43,327)' },
  { index: 9, gamma: 48.005150881167159, label: 'ρ₉ (γ₉ ≈ 48,005)' },
  { index: 10, gamma: 49.773832477672302, label: 'ρ₁₀ (γ₁₀ ≈ 49,774)' },
];

export const PLANE_BOUNDS = {
  sigmaMin: -2.2,
  sigmaMax: 2.5,
  tMin: 0,
  tMax: 50,
} as const;

// ---------------------------------------------------------------------------
// Complex Arithmetic Helpers
// ---------------------------------------------------------------------------

export function c(re: number, im = 0): Complex {
  return { re, im };
}

export function cAdd(a: Complex, b: Complex): Complex {
  return { re: a.re + b.re, im: a.im + b.im };
}

export function cSub(a: Complex, b: Complex): Complex {
  return { re: a.re - b.re, im: a.im - b.im };
}

export function cMul(a: Complex, b: Complex): Complex {
  return {
    re: a.re * b.re - a.im * b.im,
    im: a.re * b.im + a.im * b.re,
  };
}

export function cScale(a: Complex, k: number): Complex {
  return { re: a.re * k, im: a.im * k };
}

export function cAbs(a: Complex): number {
  return Math.hypot(a.re, a.im);
}

export function cArg(a: Complex): number {
  return Math.atan2(a.im, a.re);
}

/** Overflow-safe complex division (Smith's algorithm). */
export function cDiv(a: Complex, b: Complex): Complex {
  const ar = Math.abs(b.re);
  const ai = Math.abs(b.im);
  if (ar === 0 && ai === 0) {
    return { re: Number.NaN, im: Number.NaN };
  }
  if (ar >= ai) {
    const r = b.im / b.re;
    const denom = b.re + b.im * r;
    return {
      re: (a.re + a.im * r) / denom,
      im: (a.im - a.re * r) / denom,
    };
  }
  const r = b.re / b.im;
  const denom = b.im + b.re * r;
  return {
    re: (a.re * r + a.im) / denom,
    im: (a.im * r - a.re) / denom,
  };
}

/** Computes base^{z} = exp(z * ln(base)) for real base > 0 and complex z. */
export function cPowRealBase(base: number, z: Complex): Complex {
  if (base === 1) return { re: 1, im: 0 };
  const lnb = Math.log(base);
  const r = Math.exp(z.re * lnb);
  const theta = z.im * lnb;
  return {
    re: r * Math.cos(theta),
    im: r * Math.sin(theta),
  };
}

/** Computes n^{-s} = n^{-sigma} * exp(-i * t * ln(n)) for integer n >= 1. */
export function dirichletTerm(n: number, s: Complex): Complex {
  if (n <= 1) return { re: 1, im: 0 };
  const lnn = Math.log(n);
  const amp = Math.exp(-s.re * lnn);
  const phase = -s.im * lnn;
  return {
    re: amp * Math.cos(phase),
    im: amp * Math.sin(phase),
  };
}

/** Wraps an angle in radians to (-pi, pi]. */
export function wrapAngle(theta: number): number {
  let a = ((theta + Math.PI) % TWO_PI + TWO_PI) % TWO_PI - Math.PI;
  if (a <= -Math.PI) a += TWO_PI;
  return a;
}

/** Evaluates (1 - exp(-u)) / u stably via Taylor series for |u| < 1e-2 (avoids 0/0 cancellation). */
function oneMinusExpNegOverU(u: Complex): Complex {
  if (cAbs(u) < 1e-2) {
    // 1 - u/2! + u^2/3! - u^3/4! + u^4/5! - u^5/6!
    const negU = cScale(u, -1);
    let term: Complex = c(1, 0);
    let sum: Complex = c(1, 0);
    for (let m = 1; m <= 6; m++) {
      term = cScale(cMul(term, negU), 1 / (m + 1));
      sum = cAdd(sum, term);
    }
    return sum;
  }
  const expNegU = {
    re: Math.exp(-u.re) * Math.cos(-u.im),
    im: Math.exp(-u.re) * Math.sin(-u.im),
  };
  return cDiv(cSub(c(1, 0), expNegU), u);
}

// ---------------------------------------------------------------------------
// Arithmetic Factorization & Classification
// ---------------------------------------------------------------------------

const SUPERSCRIPTS: Record<string, string> = {
  '0': '⁰',
  '1': '¹',
  '2': '²',
  '3': '³',
  '4': '⁴',
  '5': '⁵',
  '6': '⁶',
  '7': '⁷',
  '8': '⁸',
  '9': '⁹',
};

function toSuperscript(n: number): string {
  return String(n)
    .split('')
    .map((ch) => SUPERSCRIPTS[ch] ?? ch)
    .join('');
}

export function factorizePositiveInt(n: number): PrimeFactorExp[] {
  const factors: PrimeFactorExp[] = [];
  let rem = Math.floor(n);
  if (rem <= 1) return factors;
  let d = 2;
  while (d * d <= rem) {
    if (rem % d === 0) {
      let exp = 0;
      while (rem % d === 0) {
        rem /= d;
        exp++;
      }
      factors.push({ p: d, exp });
    }
    d = d === 2 ? 3 : d + 2;
  }
  if (rem > 1) {
    factors.push({ p: rem, exp: 1 });
  }
  return factors;
}

export function formatFactorization(n: number, factors: PrimeFactorExp[]): string {
  if (n === 1) return '1 (unidade)';
  if (factors.length === 1 && factors[0].exp === 1) return `${n} (primo)`;
  return factors
    .map(({ p, exp }) => (exp === 1 ? `${p}` : `${p}${toSuperscript(exp)}`))
    .join('·');
}

export function classifyArithmeticKind(n: number, factors: PrimeFactorExp[]): {
  kind: ArithmeticKind;
  omegaBig: number;
} {
  if (n <= 1) return { kind: 'unit', omegaBig: 0 };
  const omegaBig = factors.reduce((acc, f) => acc + f.exp, 0);
  if (omegaBig === 1) return { kind: 'prime', omegaBig };
  if (omegaBig === 2) return { kind: 'semiprime', omegaBig };
  return { kind: 'higher', omegaBig };
}

// ---------------------------------------------------------------------------
// Euler-Maclaurin Analytic Continuation of zeta(s) and eta(s) (DLMF §25.2.9)
// ---------------------------------------------------------------------------

/** Exact B_{2k} / (2k)! for k = 1..10 (up to B_20 / 20!). */
const BERNOULLI_OVER_FACTORIAL: readonly number[] = [
  1 / 6 / 2, // k=1: B2/2! = 1/12
  -1 / 30 / 24, // k=2: B4/4! = -1/720
  1 / 42 / 720, // k=3: B6/6! = 1/30240
  -1 / 30 / 40320, // k=4: B8/8! = -1/1209600
  5 / 66 / 3628800, // k=5: B10/10!
  -691 / 2730 / 479001600, // k=6: B12/12!
  7 / 6 / 87178291200, // k=7: B14/14!
  -3617 / 510 / 20922789888000, // k=8: B16/16!
  43867 / 798 / 6402373705728000, // k=9: B18/18!
  -174611 / 330 / 2.43290200817664e18, // k=10: B20/20!
];

/**
 * Computes zeta(s) and eta(s) across C:
 * - ONLY exact s = 1 + 0i is classified as pole_s1 (zeta = null, eta(1) = ln 2 exact).
 * - In the punctured neighborhood 0 < |s - 1| < 1e-4, uses the 4-term Stieltjes-Laurent
 *   expansion for zeta(1+w) and cancellation-free series for eta(1+w) = (1-2^{-w})zeta(1+w),
 *   keeping both zeta and eta finite and accurate without 0/0 cancellation.
 * - Everywhere else (|s - 1| >= 1e-4), uses Euler-Maclaurin (NIST DLMF §25.2.9) with M = 8
 *   and adaptive N, providing the rigorous analytic remainder bound
 *     |R_{N,M}(s)| <= (1 + |s + 2M + 1| / (sigma + 2M + 1)) * |T_{M+1}(s)|
 *   strictly separated from the heuristic IEEE-754 rounding estimate.
 */
export function evaluateZetaAnalytic(s: Complex, viewPartialN?: number): ZetaContinuationResult {
  const w = cSub(s, c(1, 0));
  const poleDistance = cAbs(w);

  // Denominator 1 - 2^{1-s} = 1 - exp(-w * ln 2)
  const u = cScale(w, LN_2);
  const etaDenominator =
    poleDistance < 1e-2
      ? cMul(u, oneMinusExpNegOverU(u))
      : cSub(c(1, 0), cPowRealBase(2, cSub(c(1, 0), s)));
  const etaDenominatorAbs = cAbs(etaDenominator);

  const nearestK = Math.max(1, Math.round(Math.abs(s.im) / REMOVABLE_PERIOD_T));
  const nearestRemovableT = (s.im < 0 ? -1 : 1) * nearestK * REMOVABLE_PERIOD_T;

  const M = 8;
  const sAbs = cAbs(s);
  const emN = Math.min(280, Math.max(24, Math.ceil(1.6 * sAbs + 20)));

  const computeViewPartial = (): Complex | null => {
    if (typeof viewPartialN !== 'number' || viewPartialN < 1) return null;
    let re = 0;
    let im = 0;
    for (let n = 1; n <= viewPartialN; n++) {
      const term = dirichletTerm(n, s);
      re += term.re;
      im += term.im;
    }
    return { re, im };
  };

  // 1. Exact pole ONLY at s = 1 + 0i
  if (s.re === 1 && s.im === 0) {
    let headRe = 0;
    let headIm = 0;
    for (let n = 1; n < emN; n++) {
      headRe += 1 / n;
    }
    return {
      s,
      zeta: null,
      eta: c(LN_2, 0),
      etaDenominator: c(0, 0),
      etaDenominatorAbs: 0,
      singularity: 'pole_s1',
      singularityNote:
        'Polo simples genuíno em s = 1 (resíduo 1): ζ(s) diverge como 1/(s−1) + γ + O(s−1); η(1) = ln 2 é exata e regular.',
      evaluationMethod: 'exact-pole',
      poleDistance: 0,
      nearestRemovableT,
      laurentPrincipal: null,
      emN,
      emM: M,
      analyticRemainderBound: 0,
      heuristicRoundingEstimate: Number.EPSILON,
      partialHead: { re: headRe, im: headIm },
      continuationBridge: null,
    };
  }

  // 2. Punctured neighborhood 0 < |s - 1| < 1e-4: Stieltjes-Laurent + cancellation-free eta(1+w)
  if (poleDistance < 1e-4) {
    const w2 = cMul(w, w);
    const w3 = cMul(w2, w);
    // Regular part g(w) = gamma_0 - gamma_1 w + (gamma_2/2) w^2 - (gamma_3/6) w^3
    const regPart = cAdd(
      cAdd(c(STIELTJES_GAMMA[0], 0), cScale(w, -STIELTJES_GAMMA[1])),
      cAdd(cScale(w2, STIELTJES_GAMMA[2] / 2), cScale(w3, -STIELTJES_GAMMA[3] / 6))
    );
    const invW = cDiv(c(1, 0), w);
    const zeta = cAdd(invW, regPart);
    const laurentPrincipal = cAdd(invW, c(EULER_GAMMA, 0));

    // eta(1+w) = ln(2) * ((1 - e^{-w ln 2})/(w ln 2)) * (1 + w * g(w)) — zero 0/0 cancellation!
    const sincExp = oneMinusExpNegOverU(u);
    const onePlusWg = cAdd(c(1, 0), cMul(w, regPart));
    const eta = cScale(cMul(sincExp, onePlusWg), LN_2);

    // Rigorous Cauchy remainder bound for g(w) = zeta(1+w) - 1/w = 1 - (1+w) * \int_1^\infty {x} x^{-2-w} dx,
    // holomorphic on Re(w) > -1 (with removable singularity at w = 0).
    // On |w| = 1/2, Re(w) >= -1/2 => |g(w)| <= 1 + (3/2)/(1/2) = 4, so |a_k| <= 4 * 2^k by Cauchy's inequality.
    // Hence for |w| < 1/2 the degree-3 Taylor remainder satisfies rigorously:
    //   |R_3(w)| <= sum_{k>=4} 4 * (2|w|)^k = 4 * (2|w|)^4 / (1 - 2|w|).
    const twoW = 2 * poleDistance;
    const analyticRemainderBound = (4 * Math.pow(twoW, 4)) / (1 - twoW);
    // Heuristic floating-point estimate reflecting both output magnitude and 1/|w|^2 input sensitivity
    const heuristicRoundingEstimate =
      Number.EPSILON * (8 * Math.max(1, cAbs(zeta)) + 1 / (poleDistance * poleDistance));

    const viewS = computeViewPartial();
    return {
      s,
      zeta,
      eta,
      etaDenominator,
      etaDenominatorAbs,
      singularity: 'near_pole_s1',
      singularityNote: `Vizinhança perfurada do polo s = 1 (0 < |s−1| = ${poleDistance.toExponential(2)} < 10⁻⁴): ζ(s) é finita e avaliada via expansão de Laurent–Stieltjes; η(s) usa série sem cancelamento 0/0 (distinta de η(1) = ln 2).`,
      evaluationMethod: 'stieltjes-laurent',
      poleDistance,
      nearestRemovableT,
      laurentPrincipal,
      emN: 0,
      emM: 0,
      analyticRemainderBound,
      heuristicRoundingEstimate,
      partialHead: viewS ?? c(0, 0),
      continuationBridge: viewS ? cSub(zeta, viewS) : null,
    };
  }

  // 3. General complex plane (|s - 1| >= 1e-4): Euler-Maclaurin (NIST DLMF §25.2.9)
  let sumRe = 0;
  let sumIm = 0;
  let absSum = 0;
  for (let n = 1; n < emN; n++) {
    const term = dirichletTerm(n, s);
    sumRe += term.re;
    sumIm += term.im;
    absSum += Math.hypot(term.re, term.im);
  }
  const partialHead: Complex = { re: sumRe, im: sumIm };

  const nPowNegS = dirichletTerm(emN, s);
  const nPowOneMinusS = cScale(nPowNegS, emN);
  const integralTerm = cDiv(nPowOneMinusS, w);
  const halfTerm = cScale(nPowNegS, 0.5);

  let zRe = sumRe + integralTerm.re + halfTerm.re;
  let zIm = sumIm + integralTerm.im + halfTerm.im;
  let condScale = absSum + cAbs(integralTerm) + cAbs(halfTerm);

  const invN2 = 1 / (emN * emN);
  let risingProd: Complex = { re: s.re, im: s.im }; // (s)_1
  let nPowShift: Complex = cScale(nPowNegS, 1 / emN); // N^{-(s+1)}

  for (let k = 1; k <= M; k++) {
    const coeff = BERNOULLI_OVER_FACTORIAL[k - 1];
    const term = cScale(cMul(risingProd, nPowShift), coeff);
    zRe += term.re;
    zIm += term.im;
    condScale += cAbs(term);

    // Advance risingProd from (s)_{2k-1} to (s)_{2k+1} and nPowShift from N^{-(s+2k-1)} to N^{-(s+2k+1)}
    const f1: Complex = { re: s.re + (2 * k - 1), im: s.im };
    const f2: Complex = { re: s.re + 2 * k, im: s.im };
    risingProd = cMul(cMul(risingProd, f1), f2);
    nPowShift = cScale(nPowShift, invN2);
  }

  const zeta: Complex = { re: zRe, im: zIm };
  const eta: Complex = cMul(etaDenominator, zeta);

  // Rigorous Euler-Maclaurin remainder bound (NIST DLMF §25.2.9):
  // Splitting R_{N,M}(s) = T_{M+1}(s) + R_{N,M+1}(s), where
  // |R_{N,M+1}(s)| <= (|s + 2M + 1| / (sigma + 2M + 1)) * |T_{M+1}(s)| for sigma + 2M + 1 > 0:
  // |R_{N,M}(s)| <= (1 + |s + 2M + 1| / (sigma + 2M + 1)) * |T_{M+1}(s)|.
  // Here risingProd === (s)_{2M+1} and nPowShift === N^{-(s + 2M + 1)}.
  const denomReal = s.re + 2 * M + 1;
  let analyticRemainderBound: number;
  if (denomReal > 0) {
    const nextTermMag =
      Math.abs(BERNOULLI_OVER_FACTORIAL[M]) * cAbs(risingProd) * cAbs(nPowShift);
    const tailRatio = Math.hypot(s.re + 2 * M + 1, s.im) / denomReal;
    analyticRemainderBound = (1 + tailRatio) * nextTermMag;
  } else {
    analyticRemainderBound = Number.POSITIVE_INFINITY;
  }

  // Strictly separated heuristic IEEE-754 rounding estimate (NOT a formal theorem bound)
  const heuristicRoundingEstimate = 4 * Math.sqrt(emN) * Number.EPSILON * Math.max(1, condScale);

  let singularity: SingularityKind = 'regular';
  let singularityNote =
    'Região regular: continuação analítica via Euler–Maclaurin (DLMF §25.2.9) com cota analítica rigorosa |R_{N,M}(s)| separada da estimativa heurística de arredondamento.';
  let laurentPrincipal: Complex | null = null;

  if (poleDistance < 0.12) {
    singularity = 'near_pole_s1';
    laurentPrincipal = cAdd(cDiv(c(1, 0), w), c(EULER_GAMMA, 0));
    singularityNote = `Proximidade do polo simples s = 1 (0 < |s−1| = ${poleDistance.toExponential(2)}): ζ(s) permanece finita e dominada por 1/(s−1) + γ.`;
  } else if (etaDenominatorAbs < 0.08) {
    singularity = 'removable_eta_singularity';
    singularityNote = `Singularidade removível de (1 − 2^{1−s})⁻¹ próxima a s = 1 + i·2πk/ln 2 (|1 − 2^{1−s}| = ${etaDenominatorAbs.toExponential(2)}): Euler–Maclaurin evita cancelamento 0/0 mantendo precisão completa.`;
  }

  const viewS = computeViewPartial();
  const continuationBridge = viewS ? cSub(zeta, viewS) : null;

  return {
    s,
    zeta,
    eta,
    etaDenominator,
    etaDenominatorAbs,
    singularity,
    singularityNote,
    evaluationMethod: 'euler-maclaurin',
    poleDistance,
    nearestRemovableT,
    laurentPrincipal,
    emN,
    emM: M,
    analyticRemainderBound,
    heuristicRoundingEstimate,
    partialHead,
    continuationBridge,
  };
}

// ---------------------------------------------------------------------------
// Classical Euler-Maclaurin Geometric Reference Layer (DLMF §25.2)
// S_N(s) - zeta(s) = N^{1-s}/(1-s) + O_s(N^{-sigma})
// ---------------------------------------------------------------------------

/**
 * Computes the classical Euler-Maclaurin asymptotic spiral reference around zeta(s):
 *   S_N(s) = zeta(s) + N^{1-s}/(1 - s) + O_s(N^{-sigma})   (s != 1),
 * including continuous spiral points u -> zeta(s) + u^{1-s}/(1 - s) for u in [1, N],
 * theoretical radius R_th = N^{1-sigma}/|1-s|, discrete deviation, radial factor
 * per full turn k = exp(2*pi*(1 - sigma)/|t|), and regime diagnostics.
 */
export function buildEulerMaclaurinSpiral(
  s: Complex,
  N: number,
  analyticRes?: ZetaContinuationResult
): EulerMaclaurinSpiralAnalysis {
  const safeN = Math.max(2, Math.floor(N));
  const res = analyticRes ?? evaluateZetaAnalytic(s, safeN);

  // Direct partial sum S_N(s) = sum_{n=1}^N n^{-s}
  let pRe = 0;
  let pIm = 0;
  for (let n = 1; n <= safeN; n++) {
    const term = dirichletTerm(n, s);
    pRe += term.re;
    pIm += term.im;
  }
  const partialSum: Complex = { re: pRe, im: pIm };
  const referenceScaleNSigma = Math.pow(safeN, -s.re);
  const absT = Math.abs(s.im);
  const isRealAxis = s.im === 0;
  const turnsCompleted = (absT * Math.log(safeN)) / TWO_PI;

  // Exact pole s = 1 + 0i
  if (res.singularity === 'pole_s1' || !res.zeta) {
    const harmonicEstimateAtPole = Math.log(safeN) + EULER_GAMMA + 1 / (2 * safeN);
    return {
      s,
      N: safeN,
      regime: 'pole_s1',
      regimeTitle: 'Polo simples s = 1 (σ = 1, t = 0) — divergência harmônica',
      regimeExplanation:
        'Em s = 1 o termo N^{1−s}/(1−s) degenera no polo simples de ζ(s) (resíduo 1). Por Euler–Maclaurin (DLMF §25.2), a soma parcial é a série harmônica H_N = ln N + γ + 1/(2N) + O(N⁻²), divergindo logaritmicamente no eixo real sem centro finito nem rotação.',
      center: null,
      partialSum,
      asymptoticTerm: null,
      asymptoticEndpoint: null,
      theoreticalRadius: null,
      actualRadius: null,
      deviation: null,
      referenceScaleNSigma,
      deviationRatio: null,
      radialFactorPerTurn: null,
      logRadialFactorPerTurn: null,
      turnsCompleted: 0,
      spiralPoints: [],
      harmonicEstimateAtPole,
    };
  }

  const center = res.zeta;
  const oneMinusS = cSub(c(1, 0), s);
  const nPowOneMinusS = cPowRealBase(safeN, oneMinusS);
  const asymptoticTerm = cDiv(nPowOneMinusS, oneMinusS);
  const asymptoticEndpoint = cAdd(center, asymptoticTerm);
  const theoreticalRadius = cAbs(asymptoticTerm);
  const actualRadius = cAbs(cSub(partialSum, center));
  const deviation = cAbs(cSub(partialSum, asymptoticEndpoint));
  const deviationRatio =
    referenceScaleNSigma > 0 ? deviation / referenceScaleNSigma : null;

  // Radial factor per full 2*pi rotation: k = exp(2*pi*(1 - sigma)/|t|)
  let logRadialFactorPerTurn: number | null = null;
  let radialFactorPerTurn: number | null = null;
  if (!isRealAxis) {
    logRadialFactorPerTurn = (TWO_PI * (1 - s.re)) / absT;
    radialFactorPerTurn =
      logRadialFactorPerTurn > 700
        ? Number.POSITIVE_INFINITY
        : Math.exp(logRadialFactorPerTurn);
  }

  // Classify geometric regime with exact equalities (s.re === 1, s.im === 0)
  // so no point with small nonzero t (e.g. s = 1 + 1e-10i) or sigma != 1 is mislabeled.
  let regime: SpiralRegimeKind;
  let regimeTitle: string;
  let regimeExplanation: string;

  if (isRealAxis) {
    if (s.re > 1) {
      regime = 'real_convergent';
      regimeTitle = 'Eixo real t = 0, σ > 1 — aproximação radial convergente';
      regimeExplanation = `Com t = 0 não há rotação (fator por volta k não se aplica). Os termos n⁻σ somam-se positivamente no eixo real, aproximando-se monotonicamente de ζ(${s.re.toFixed(2)}) por baixo com resto negativo N^{1−σ}/(1−σ) → 0.`;
    } else {
      regime = 'real_divergent';
      regimeTitle = 'Eixo real t = 0, σ < 1 — divergência radial no eixo real';
      regimeExplanation = `Com t = 0 não há rotação (fator por volta k não se aplica). A soma parcial S_N(${s.re.toFixed(2)}) cresce monotonicamente para +∞ como N^{1−σ}/(1−σ), afastando-se do valor finito da continuação analítica ζ(${s.re.toFixed(2)}) ≈ ${center.re.toFixed(4)}.`;
    }
  } else if (s.re === 1) {
    regime = 'critical_circle';
    regimeTitle = 'Fronteira σ = 1 (t ≠ 0) — circunferência assintótica (k = 1)';
    regimeExplanation = `Em σ = 1 com t ≠ 0, o fator radial por volta é k = exp(0) = 1: a espiral degenera em uma circunferência assintótica de raio constante R = 1/|t| = ${(1 / absT).toFixed(4)} centrada em ζ(1 + it), com erro O(N⁻¹). A série oscila indefinidamente sem convergir nem divergir em módulo.`;
  } else if (s.re > 1) {
    regime = 'contractive';
    regimeTitle = 'Regime σ > 1 (t ≠ 0) — espiral logarítmica contrativa (0 < k < 1)';
    regimeExplanation = `Como 1 − σ < 0, o raio teórico R(N) = N^{1−σ}/|1−s| decai para 0 e cada volta completa (u ↦ u·e^{2π/|t|}) contrai o raio pelo fator k = exp(2π(1−σ)/|t|) < 1: a trajetória discreta S_N(s) espirala convergentemente para o centro ζ(s).`;
  } else {
    regime = 'expansive';
    regimeTitle =
      s.re === 0.5
        ? 'Regime σ = 1/2 < 1 (t ≠ 0) — espiral expansiva na reta crítica (k > 1)'
        : 'Regime σ < 1 (t ≠ 0) — espiral logarítmica expansiva (k > 1)';
    regimeExplanation = `Como 1 − σ > 0, o fator por volta satisfaz k = exp(2π(1−σ)/|t|) > 1 e o raio teórico cresce como N^{1−σ}/|1−s| (∝ √N na reta crítica σ = 1/2). Apesar da divergência da soma parcial, a espiral permanece centrada em ζ(s) — nos zeros de ζ, o centro coincide com a origem 0.`;
  }

  // Sample smooth continuous spiral u -> zeta(s) + u^{1-s}/(1 - s) uniformly in ln(u) in [0, ln(N)]
  const logN = Math.log(safeN);
  const sampleCount = isRealAxis
    ? 60
    : Math.max(160, Math.min(900, Math.ceil(absT * logN * 10) + 80));
  const spiralPoints: Complex[] = [];
  for (let i = 0; i <= sampleCount; i++) {
    const tau = (i / sampleCount) * logN; // ln(u)
    const rad = Math.exp((1 - s.re) * tau);
    const ang = -s.im * tau;
    const uPowOneMinusS: Complex = {
      re: rad * Math.cos(ang),
      im: rad * Math.sin(ang),
    };
    const pt = cAdd(center, cDiv(uPowOneMinusS, oneMinusS));
    if (Number.isFinite(pt.re) && Number.isFinite(pt.im)) {
      spiralPoints.push(pt);
    }
  }

  return {
    s,
    N: safeN,
    regime,
    regimeTitle,
    regimeExplanation,
    center,
    partialSum,
    asymptoticTerm,
    asymptoticEndpoint,
    theoreticalRadius,
    actualRadius,
    deviation,
    referenceScaleNSigma,
    deviationRatio,
    radialFactorPerTurn,
    logRadialFactorPerTurn,
    turnsCompleted,
    spiralPoints,
    harmonicEstimateAtPole: null,
  };
}

// ---------------------------------------------------------------------------
// Oscillator Grid & Tip-to-Tail Walks
// ---------------------------------------------------------------------------

export function buildOscillators(
  N: number,
  s: Complex,
  mode: ObservatoryMode
): OscillatorTerm[] {
  const count = Math.max(2, Math.min(120, Math.floor(N)));
  const items: OscillatorTerm[] = [];

  for (let n = 1; n <= count; n++) {
    const factors = factorizePositiveInt(n);
    const { kind, omegaBig } = classifyArithmeticKind(n, factors);
    const factorizationLabel = formatFactorization(n, factors);
    const frequency = Math.log(n);
    const amplitude = n === 1 ? 1 : Math.exp(-s.re * frequency);
    const rawPhase = -s.im * frequency;
    const wrappedPhase = wrapAngle(rawPhase);
    const sign: 1 | -1 = mode === 'eta' && n % 2 === 0 ? -1 : 1;
    const rawTerm: Complex =
      n === 1
        ? { re: 1, im: 0 }
        : {
            re: amplitude * Math.cos(rawPhase),
            im: amplitude * Math.sin(rawPhase),
          };
    const term: Complex = sign === -1 ? { re: -rawTerm.re, im: -rawTerm.im } : rawTerm;
    const effectivePhase = sign === -1 ? wrapAngle(rawPhase + Math.PI) : wrappedPhase;
    const activeInMode =
      mode !== 'prime-semiprime' || kind === 'prime' || kind === 'semiprime';

    items.push({
      n,
      kind,
      omegaBig,
      factors,
      factorizationLabel,
      frequency,
      amplitude,
      rawPhase,
      wrappedPhase,
      sign,
      effectivePhase,
      term,
      rawTerm,
      activeInMode,
    });
  }

  return items;
}

export function buildTipToTailWalk(oscillators: OscillatorTerm[]): {
  vertices: WalkVertex[];
  resultant: Complex;
} {
  let acc: Complex = { re: 0, im: 0 };
  const vertices: WalkVertex[] = [
    {
      index: 0,
      n: 0,
      kind: 'origin',
      from: { re: 0, im: 0 },
      to: { re: 0, im: 0 },
      delta: { re: 0, im: 0 },
    },
  ];

  for (let i = 0; i < oscillators.length; i++) {
    const osc = oscillators[i];
    const next = cAdd(acc, osc.term);
    vertices.push({
      index: i + 1,
      n: osc.n,
      kind: osc.kind,
      from: acc,
      to: next,
      delta: osc.term,
    });
    acc = next;
  }

  return { vertices, resultant: acc };
}

export function buildPrimeSemiprimeDecomposition(
  oscillators: OscillatorTerm[]
): PrimeSemiprimeDecomposition {
  const primes = oscillators.filter((o) => o.kind === 'prime');
  const semiprimes = oscillators.filter((o) => o.kind === 'semiprime');
  const highers = oscillators.filter((o) => o.kind === 'higher');
  const unit = oscillators.find((o) => o.kind === 'unit');

  const pWalk = buildTipToTailWalk(primes);
  const bWalk = buildTipToTailWalk(semiprimes);
  const hWalk = buildTipToTailWalk(highers);
  const unitSum = unit ? unit.rawTerm : { re: 0, im: 0 };

  const combinedPB = cAdd(pWalk.resultant, bWalk.resultant);
  const contrastPB = cSub(pWalk.resultant, bWalk.resultant);
  const totalAll = cAdd(cAdd(unitSum, combinedPB), hWalk.resultant);

  const relativePhaseRad = wrapAngle(cArg(pWalk.resultant) - cArg(bWalk.resultant));
  const coherenceCos =
    cAbs(pWalk.resultant) > 1e-12 && cAbs(bWalk.resultant) > 1e-12
      ? Math.cos(relativePhaseRad)
      : 0;

  return {
    primeWalk: pWalk.vertices,
    semiprimeWalk: bWalk.vertices,
    higherWalk: hWalk.vertices,
    primeSum: pWalk.resultant,
    semiprimeSum: bWalk.resultant,
    higherSum: hWalk.resultant,
    unitSum,
    combinedPB,
    contrastPB,
    totalAll,
    primeCount: primes.length,
    semiprimeCount: semiprimes.length,
    higherCount: highers.length,
    relativePhaseRad,
    coherenceCos,
  };
}

// ---------------------------------------------------------------------------
// Composite Prime-Factor Rotation Composition
// ---------------------------------------------------------------------------

/**
 * Constructs the exact step-by-step multiplicative rotation & radial scaling
 * composition of n^{-s} = prod_{j} p_j^{-s} from the prime factors of n.
 */
export function buildCompositePhaseDecomposition(
  n: number,
  s: Complex
): CompositePhaseDecomposition {
  const safeN = Math.max(1, Math.floor(n));
  const factors = factorizePositiveInt(safeN);
  const { kind } = classifyArithmeticKind(safeN, factors);
  const factorizationLabel = formatFactorization(safeN, factors);

  const expandedPrimes: number[] = [];
  for (const { p, exp } of factors) {
    for (let k = 0; k < exp; k++) {
      expandedPrimes.push(p);
    }
  }

  const steps: CompositeRotationStep[] = [];
  let prod = 1;
  let cumAngle = 0;
  let cumAmp = 1;
  let cumVec: Complex = { re: 1, im: 0 };
  let sumFreq = 0;

  for (let i = 0; i < expandedPrimes.length; i++) {
    const p = expandedPrimes[i];
    const pFreq = Math.log(p);
    const pAmp = Math.exp(-s.re * pFreq);
    const pAngle = -s.im * pFreq;
    const pVec: Complex = {
      re: pAmp * Math.cos(pAngle),
      im: pAmp * Math.sin(pAngle),
    };

    const nextProd = prod * p;
    const nextAngle = cumAngle + pAngle;
    const nextAmp = cumAmp * pAmp;
    const nextVec = cMul(cumVec, pVec);

    steps.push({
      stepIndex: i + 1,
      prime: p,
      primeFrequency: pFreq,
      primeAmplitude: pAmp,
      primeAngle: pAngle,
      primeWrappedAngle: wrapAngle(pAngle),
      primeVector: pVec,
      productBefore: prod,
      productAfter: nextProd,
      cumulativeAngleBefore: cumAngle,
      cumulativeAngleAfter: nextAngle,
      cumulativeWrappedAngle: wrapAngle(nextAngle),
      cumulativeAmplitude: nextAmp,
      cumulativeVector: nextVec,
    });

    prod = nextProd;
    cumAngle = nextAngle;
    cumAmp = nextAmp;
    cumVec = nextVec;
    sumFreq += pFreq;
  }

  const directVector = dirichletTerm(safeN, s);
  const compositionError = cAbs(cSub(cumVec, directVector));

  return {
    n: safeN,
    kind,
    factors,
    factorizationLabel,
    expandedPrimes,
    steps,
    finalVector: cumVec,
    directVector,
    compositionError,
    totalFrequency: Math.log(safeN),
    sumPrimeFrequencies: sumFreq,
    totalUnwrappedAngle: -s.im * Math.log(safeN),
    totalWrappedAngle: wrapAngle(-s.im * Math.log(safeN)),
    finalAmplitude: safeN === 1 ? 1 : Math.exp(-s.re * Math.log(safeN)),
  };
}

/** Formats a complex number cleanly for scientific telemetry readouts. */
export function formatComplex(z: Complex | null, digits = 4): string {
  if (!z || !Number.isFinite(z.re) || !Number.isFinite(z.im)) {
    return '∞ (polo)';
  }
  const sign = z.im >= 0 ? '+' : '−';
  return `${z.re.toFixed(digits)} ${sign} ${Math.abs(z.im).toFixed(digits)}i`;
}
