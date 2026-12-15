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
 *    - 'zeta': Analytic continuation via Euler-Maclaurin with certified remainder bound
 *              and explicit handling of s = 1 (simple pole) and s_k = 1 + i*2*pi*k/ln(2)
 *              (removable singularities of (1 - 2^{1-s})^{-1});
 *    - 'prime-semiprime': Separate prime (Omega=1) and semiprime (Omega=2) chains & interference;
 * 4. Step-by-step multiplicative rotation composition for any composite integer n = prod p_j.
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
  zeta: Complex | null; // null only right on the pole |s - 1| < 1e-6
  eta: Complex; // always finite (eta(1) = ln 2)
  etaDenominator: Complex; // 1 - 2^{1-s}
  etaDenominatorAbs: number;
  singularity: SingularityKind;
  singularityNote: string;
  poleDistance: number;
  nearestRemovableT: number;
  laurentPrincipal: Complex | null; // 1/(s-1) + gamma when near s = 1
  emN: number; // Euler-Maclaurin cutoff N
  emM: number; // Euler-Maclaurin Bernoulli order M
  analyticRemainderBound: number; // certified |R_{N,M}(s)|
  roundingErrorBound: number; // conservative IEEE-754 summation bound
  totalErrorBound: number;
  partialHead: Complex; // sum_{n=1}^{N-1} n^{-s}
  continuationBridge: Complex | null; // zeta(s) - S_N_view(s)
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
  contrastPB: Complex; // S_P - S_B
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
// Euler-Maclaurin Analytic Continuation of zeta(s) and eta(s)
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
 * Computes zeta(s) via Euler-Maclaurin analytic continuation across all s != 1,
 * together with eta(s) = (1 - 2^{1-s})*zeta(s) (and exact limit eta(1) = ln 2),
 * explicit singular-point detection (s = 1 pole and s_k = 1 + i*2*pi*k/ln(2) removable
 * singularities of 1 - 2^{1-s}), and a certified numerical error bound!
 */
export function evaluateZetaAnalytic(s: Complex, viewPartialN?: number): ZetaContinuationResult {
  const poleDiff = cSub(s, c(1, 0));
  const poleDistance = cAbs(poleDiff);

  // Denominator 1 - 2^{1-s}
  const oneMinusS = cSub(c(1, 0), s);
  const twoPowOneMinusS = cPowRealBase(2, oneMinusS);
  const etaDenominator = cSub(c(1, 0), twoPowOneMinusS);
  const etaDenominatorAbs = cAbs(etaDenominator);

  // Nearest nonzero removable singularity k * (2*pi/ln 2)
  const nearestK = Math.max(1, Math.round(Math.abs(s.im) / REMOVABLE_PERIOD_T));
  const nearestRemovableT = (s.im < 0 ? -1 : 1) * nearestK * REMOVABLE_PERIOD_T;

  // Choose adaptive Euler-Maclaurin N and M = 8 (uses B_2..B_16, certified bound uses B_18)
  const M = 8;
  const sAbs = cAbs(s);
  const minNForDecay = Math.ceil(1.6 * sAbs + 20);
  const emN = Math.min(260, Math.max(24, minNForDecay));

  // Direct pole case: |s - 1| < 1e-6
  if (poleDistance < 1e-6) {
    let headRe = 0;
    let headIm = 0;
    for (let n = 1; n < emN; n++) {
      const term = dirichletTerm(n, s);
      headRe += term.re;
      headIm += term.im;
    }
    return {
      s,
      zeta: null,
      eta: c(LN_2, 0),
      etaDenominator,
      etaDenominatorAbs,
      singularity: 'pole_s1',
      singularityNote:
        'Polo simples genuíno em s = 1 (resíduo 1): ζ(s) = 1/(s−1) + γ + O(s−1); η(1) = ln 2 permanece finita e regular.',
      poleDistance,
      nearestRemovableT,
      laurentPrincipal: null,
      emN,
      emM: M,
      analyticRemainderBound: 0,
      roundingErrorBound: 1e-15,
      totalErrorBound: 1e-15,
      partialHead: { re: headRe, im: headIm },
      continuationBridge: null,
    };
  }

  // 1. Finite Dirichlet head: sum_{n=1}^{emN - 1} n^{-s}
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

  // 2. Integral term N^{1-s} / (s - 1) and trapezoidal term (1/2) N^{-s}
  const nPowNegS = dirichletTerm(emN, s);
  const nPowOneMinusS = cScale(nPowNegS, emN);
  const integralTerm = cDiv(nPowOneMinusS, poleDiff);
  const halfTerm = cScale(nPowNegS, 0.5);

  let zRe = sumRe + integralTerm.re + halfTerm.re;
  let zIm = sumIm + integralTerm.im + halfTerm.im;
  let condScale = absSum + cAbs(integralTerm) + cAbs(halfTerm);

  // 3. Bernoulli correction terms: sum_{k=1}^M (B_{2k}/(2k)!) * prod_{j=0}^{2k-2}(s+j) * N^{-(s + 2k - 1)}
  const invN2 = 1 / (emN * emN);
  // Start with risingProd = s (for k=1: j=0..0) and nPow = N^{-(s+1)}
  let risingProd: Complex = { re: s.re, im: s.im };
  let nPowShift: Complex = cScale(nPowNegS, 1 / emN);

  for (let k = 1; k <= M; k++) {
    const coeff = BERNOULLI_OVER_FACTORIAL[k - 1];
    const term = cScale(cMul(risingProd, nPowShift), coeff);
    zRe += term.re;
    zIm += term.im;
    condScale += cAbs(term);

    // Advance risingProd from prod_{j=0}^{2k-2}(s+j) to prod_{j=0}^{2k}(s+j)
    const f1: Complex = { re: s.re + (2 * k - 1), im: s.im };
    const f2: Complex = { re: s.re + 2 * k, im: s.im };
    risingProd = cMul(cMul(risingProd, f1), f2);
    nPowShift = cScale(nPowShift, invN2);
  }

  const zeta: Complex = { re: zRe, im: zIm };
  const eta: Complex = cMul(etaDenominator, zeta);

  // 4. Certified Euler-Maclaurin remainder bound using k = M + 1 (B_{2M+2} / (2M+2)!)
  // |R_{N,M}(s)| <= |s + 2M + 1| / (sigma + 2M + 1) * |B_{2M+2}/(2M+2)!| * |prod_{j=0}^{2M}(s+j)| * N^{-(sigma+2M+1)}
  const denomReal = s.re + 2 * M + 1;
  let analyticRemainderBound: number;
  if (denomReal > 0) {
    const nextCoeffAbs = Math.abs(BERNOULLI_OVER_FACTORIAL[M]);
    const tailFactor = Math.hypot(s.re + 2 * M + 1, s.im) / denomReal;
    // risingProd is ALREADY prod_{j=0}^{2M}(s+j) and nPowShift is N^{-(s + 2M + 1)}!
    analyticRemainderBound = tailFactor * nextCoeffAbs * cAbs(risingProd) * cAbs(nPowShift);
  } else {
    analyticRemainderBound = Number.POSITIVE_INFINITY;
  }

  // Conservative IEEE-754 floating-point condition bound
  const roundingErrorBound = 4 * Math.sqrt(emN) * Number.EPSILON * Math.max(1, condScale);
  const totalErrorBound = analyticRemainderBound + roundingErrorBound;

  // Singularity classification
  let singularity: SingularityKind = 'regular';
  let singularityNote =
    'Região regular: continuação analítica via Euler–Maclaurin com cota de erro certificada |R_{N,M}(s)|.';
  let laurentPrincipal: Complex | null = null;

  if (poleDistance < 0.12) {
    singularity = 'near_pole_s1';
    laurentPrincipal = cAdd(cDiv(c(1, 0), poleDiff), c(EULER_GAMMA, 0));
    singularityNote = `Proximidade do polo simples s = 1 (|s−1| = ${poleDistance.toExponential(2)}): parte principal 1/(s−1) + γ domina a amplitude.`;
  } else if (etaDenominatorAbs < 0.08) {
    singularity = 'removable_eta_singularity';
    singularityNote = `Singularidade removível de (1 − 2^{1−s})⁻¹ próxima a s = 1 + i·2πk/ln 2 (|1 − 2^{1−s}| = ${etaDenominatorAbs.toExponential(2)}): Euler–Maclaurin evita cancelamento 0/0 mantendo precisão completa.`;
  }

  // Optional bridge vector from displayed partial sum S_{viewN}(s) to analytic zeta(s)
  let continuationBridge: Complex | null = null;
  if (typeof viewPartialN === 'number' && viewPartialN >= 1) {
    let viewRe = 0;
    let viewIm = 0;
    for (let n = 1; n <= viewPartialN; n++) {
      const term = dirichletTerm(n, s);
      viewRe += term.re;
      viewIm += term.im;
    }
    continuationBridge = cSub(zeta, { re: viewRe, im: viewIm });
  }

  return {
    s,
    zeta,
    eta,
    etaDenominator,
    etaDenominatorAbs,
    singularity,
    singularityNote,
    poleDistance,
    nearestRemovableT,
    laurentPrincipal,
    emN,
    emM: M,
    analyticRemainderBound,
    roundingErrorBound,
    totalErrorBound,
    partialHead,
    continuationBridge,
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
