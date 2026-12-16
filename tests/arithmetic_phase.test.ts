import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { ArithmeticPhaseObservatory } from '../src/components/visualizations/ArithmeticPhaseObservatory';
import {
  FIRST_RIEMANN_ZEROS,
  LN_2,
  REMOVABLE_PERIOD_T,
  buildCompositePhaseDecomposition,
  buildEulerMaclaurinSpiral,
  buildOscillators,
  buildPrimeSemiprimeDecomposition,
  buildTipToTailWalk,
  c,
  cAbs,
  cSub,
  dirichletTerm,
  evaluateZetaAnalytic,
  factorizePositiveInt,
  formatFactorization,
  wrapAngle,
} from '../src/lib/arithmeticPhase';

const root = resolve(process.cwd());

/**
 * Independent 50-digit multiprecision reference mesh generated via Python mpmath (dps=50),
 * covering sigma > 1, punctured pole neighborhood 0 < |s-1| < 1e-6, removable singularity
 * 1 + i*2*pi/ln 2, line sigma = 1, critical line sigma = 1/2, and sigma <= 0.
 */
const MPMATH_REFERENCE_MESH = [
  {
    name: 's=2',
    s: c(2, 0),
    zeta: c(1.6449340668482264, 0),
    eta: c(0.8224670334241132, 0),
    tolZeta: 1e-12,
    tolEta: 1e-12,
  },
  {
    name: 's=1.5+10i',
    s: c(1.5, 10),
    zeta: c(1.2783911664347597, -0.09572405598670885),
    eta: c(0.5986986032156046, 0.5040605338128798),
    tolZeta: 1e-12,
    tolEta: 1e-12,
  },
  {
    name: 'near_pole_real_dyadic (1 + 2^-24)',
    s: c(1 + 1 / 16777216, 0),
    zeta: c(16777216.577215669, 0),
    eta: c(0.6931471900888744, 0),
    tolZeta: 1e-8,
    tolEta: 1e-13,
  },
  {
    name: 'near_pole_imag (1 + 1e-7 i)',
    s: c(1, 1e-7),
    zeta: c(0.5772156649015329, -9999999.999999993),
    eta: c(0.6931471805599456, 1.5986890374243096e-8),
    tolZeta: 1e-7,
    tolEta: 1e-13,
  },
  {
    name: 'removable_s1 (1 + i*2pi/ln 2, verified via LHopital +eta_prime/ln2 at 120 dps)',
    s: c(1, REMOVABLE_PERIOD_T),
    zeta: c(1.346579542836317, 0.10988313679626964),
    eta: c(0, 0),
    tolZeta: 1e-13,
    tolEta: 1e-13,
  },
  {
    name: 'line1_t20',
    s: c(1, 20),
    zeta: c(0.699684899895985, -0.6725464961960005),
    eta: c(1.1576280119175873, 0.18312041028101267),
    tolZeta: 1e-11,
    tolEta: 1e-11,
  },
  {
    name: 'crit_t5',
    s: c(0.5, 5),
    zeta: c(0.7018123711656866, 0.23103800839141993),
    eta: c(1.7467035125745774, 0.22464786828496986),
    tolZeta: 1e-12,
    tolEta: 1e-12,
  },
  {
    name: 'crit_zero1',
    s: c(0.5, FIRST_RIEMANN_ZEROS[0].gamma),
    zeta: c(0, 0),
    eta: c(0, 0),
    tolZeta: 1e-10,
    tolEta: 1e-10,
  },
  {
    name: 'crit_t45',
    s: c(0.5, 45),
    zeta: c(2.7135255356308153, 1.8000551514008348),
    eta: c(-0.461622083304768, -1.535402292365772),
    tolZeta: 1e-10,
    tolEta: 1e-10,
  },
  {
    name: 'zero_t10',
    s: c(0, 10),
    zeta: c(1.756468592974963, -0.10151198543617117),
    eta: c(-0.9211723281709604, 2.1815091495039698),
    tolZeta: 1e-11,
    tolEta: 1e-11,
  },
  {
    name: 'neg1_t15',
    s: c(-1, 15),
    zeta: c(-2.3923371999351934, 1.7948321654824981),
    eta: c(-1.8507209240435144, 13.745641690230138),
    tolZeta: 1e-10,
    tolEta: 1e-9,
  },
  {
    name: 'neg2_t30',
    s: c(-2, 30),
    zeta: c(-46.675067801817626, 7.506879031028488),
    eta: c(-239.01811256550685, -318.12899906725874),
    tolZeta: 1e-8,
    tolEta: 1e-7,
  },
] as const;

describe('ArithmeticPhaseObservatory Mathematical Engine, EM Spiral & PR #43 Fixes (ENG)', () => {
  it('matches an independent 12-point 50-digit mpmath reference mesh across C with valid DLMF §25.2.9 bounds', () => {
    for (const pt of MPMATH_REFERENCE_MESH) {
      const res = evaluateZetaAnalytic(pt.s);
      expect(res.zeta, pt.name).not.toBeNull();
      const errZ = cAbs(cSub(res.zeta!, pt.zeta));
      const errE = cAbs(cSub(res.eta, pt.eta));
      expect(errZ, `${pt.name} zeta error`).toBeLessThan(pt.tolZeta);
      expect(errE, `${pt.name} eta error`).toBeLessThan(pt.tolEta);
      // Analytic remainder bound and heuristic rounding estimate are strictly separated and finite
      expect(Number.isFinite(res.analyticRemainderBound)).toBe(true);
      expect(Number.isFinite(res.heuristicRoundingEstimate)).toBe(true);
      expect(res.analyticRemainderBound).toBeGreaterThanOrEqual(0);
      expect(res.heuristicRoundingEstimate).toBeGreaterThan(0);
    }

    // Classical exact negative integer values
    expect(cAbs(cSub(evaluateZetaAnalytic(c(0, 0)).zeta!, c(-0.5, 0)))).toBeLessThan(1e-12);
    expect(cAbs(cSub(evaluateZetaAnalytic(c(-1, 0)).zeta!, c(-1 / 12, 0)))).toBeLessThan(1e-12);
    expect(cAbs(evaluateZetaAnalytic(c(-2, 0)).zeta!)).toBeLessThan(1e-11);
  });

  it('classifies ONLY exact s=1 as pole_s1 and keeps punctured neighborhood finite & cancellation-free', () => {
    // Exact s = 1 is the ONLY pole
    const pole = evaluateZetaAnalytic(c(1, 0));
    expect(pole.singularity).toBe('pole_s1');
    expect(pole.evaluationMethod).toBe('exact-pole');
    expect(pole.zeta).toBeNull();
    expect(Math.abs(pole.eta.re - LN_2)).toBeLessThan(1e-14);

    // Punctured neighborhood 0 < |s - 1| < 1e-6: MUST NOT be classified as pole_s1!
    const nearReal = evaluateZetaAnalytic(c(1 + 1e-7, 0));
    expect(nearReal.singularity).toBe('near_pole_s1');
    expect(nearReal.evaluationMethod).toBe('stieltjes-laurent');
    expect(nearReal.zeta).not.toBeNull();
    // eta(1 + 1e-7) must NOT be falsely clamped to ln 2! Difference is +1.5987e-8
    expect(nearReal.eta.re - LN_2).toBeGreaterThan(1.5e-8);
    expect(nearReal.eta.re - LN_2).toBeLessThan(1.7e-8);

    const nearImag = evaluateZetaAnalytic(c(1, 1e-7));
    expect(nearImag.singularity).toBe('near_pole_s1');
    expect(nearImag.zeta).not.toBeNull();
    expect(Math.abs(nearImag.eta.im - 1.598689e-8)).toBeLessThan(1e-12);
    // Rigorous Cauchy bound: 4 * (2|w|)^4 / (1 - 2|w|) at |w| = 1e-7
    const expectedCauchy = (4 * Math.pow(2e-7, 4)) / (1 - 2e-7);
    expect(nearImag.analyticRemainderBound).toBeCloseTo(expectedCauchy, 35);

    // Removable singularity s_1 = 1 + i * 2*pi/ln 2
    const rem = evaluateZetaAnalytic(c(1, REMOVABLE_PERIOD_T));
    expect(rem.singularity).toBe('removable_eta_singularity');
    expect(rem.etaDenominatorAbs).toBeLessThan(1e-12);
    expect(rem.zeta).not.toBeNull();
  });

  it('computes classical Euler-Maclaurin spiral reference, k = exp(2pi(1-sigma)/|t|), and all 6 regimes', () => {
    const N = 40;

    // 1. Contractive regime: sigma > 1, t != 0 => 0 < k < 1
    const spCon = buildEulerMaclaurinSpiral(c(1.4, 14.135), N);
    expect(spCon.regime).toBe('contractive');
    expect(spCon.radialFactorPerTurn!).toBeGreaterThan(0);
    expect(spCon.radialFactorPerTurn!).toBeLessThan(1);
    expect(spCon.radialFactorPerTurn!).toBeCloseTo(Math.exp((2 * Math.PI * -0.4) / 14.135), 10);
    expect(spCon.theoreticalRadius!).toBeCloseTo(Math.pow(N, -0.4) / Math.hypot(-0.4, 14.135), 10);
    expect(spCon.deviationRatio!).toBeGreaterThan(0.3);
    expect(spCon.deviationRatio!).toBeLessThan(0.8); // asymptotically ~ 0.5
    expect(spCon.spiralPoints.length).toBeGreaterThan(100);

    // 2. Boundary sigma = 1, t != 0 => k = 1, asymptotic circle of radius 1/|t|
    const spCirc = buildEulerMaclaurinSpiral(c(1.0, 20.0), N);
    expect(spCirc.regime).toBe('critical_circle');
    expect(spCirc.radialFactorPerTurn!).toBeCloseTo(1.0, 12);
    expect(spCirc.theoreticalRadius!).toBeCloseTo(1 / 20.0, 12);
    expect(spCirc.deviation!).toBeLessThan(1.5 / N);

    // 3. Expansive regime on critical line sigma = 1/2, t != 0 => k > 1
    const spExp = buildEulerMaclaurinSpiral(c(0.5, FIRST_RIEMANN_ZEROS[0].gamma), N);
    expect(spExp.regime).toBe('expansive');
    expect(spExp.radialFactorPerTurn!).toBeGreaterThan(1);
    expect(cAbs(spExp.center!)).toBeLessThan(1e-10); // centered at origin on rho_1!
    expect(spExp.deviationRatio!).toBeGreaterThan(0.35);
    expect(spExp.deviationRatio!).toBeLessThan(0.75);

    // 4. Real axis t = 0, sigma > 1 => real_convergent, k = null
    const spRealConv = buildEulerMaclaurinSpiral(c(2.0, 0), N);
    expect(spRealConv.regime).toBe('real_convergent');
    expect(spRealConv.radialFactorPerTurn).toBeNull();

    // 5. Real axis t = 0, sigma < 1 => real_divergent, k = null
    const spRealDiv = buildEulerMaclaurinSpiral(c(0.5, 0), N);
    expect(spRealDiv.regime).toBe('real_divergent');
    expect(spRealDiv.radialFactorPerTurn).toBeNull();

    // 6. Simple pole s = 1 => pole_s1, harmonic estimate matches H_N closely
    const spPole = buildEulerMaclaurinSpiral(c(1.0, 0), N);
    expect(spPole.regime).toBe('pole_s1');
    expect(spPole.center).toBeNull();
    expect(spPole.radialFactorPerTurn).toBeNull();
    expect(Math.abs(spPole.partialSum.re - spPole.harmonicEstimateAtPole!)).toBeLessThan(1e-3);

    // 7. Exact equality checks on boundaries: small nonzero t at sigma = 1 MUST be critical_circle (never real_divergent),
    //    and sigma = 1 + 1e-7 with t != 0 MUST be contractive (never critical_circle)
    const spTinyImagAtOne = buildEulerMaclaurinSpiral(c(1.0, 1e-10), N);
    expect(spTinyImagAtOne.regime).toBe('critical_circle');
    expect(spTinyImagAtOne.radialFactorPerTurn!).toBeCloseTo(1.0, 12);

    const spSlightlyAboveOne = buildEulerMaclaurinSpiral(c(1 + 1e-7, 20.0), N);
    expect(spSlightlyAboveOne.regime).toBe('contractive');
    expect(spSlightlyAboveOne.radialFactorPerTurn!).toBeLessThan(1.0);

    const spSlightlyBelowOne = buildEulerMaclaurinSpiral(c(1 - 1e-7, 20.0), N);
    expect(spSlightlyBelowOne.regime).toBe('expansive');
    expect(spSlightlyBelowOne.radialFactorPerTurn!).toBeGreaterThan(1.0);
  });

  it('constructs exact prime-factor rotation composition for composites (prod p_j^{-s} = n^{-s})', () => {
    const s = c(0.5, FIRST_RIEMANN_ZEROS[0].gamma);
    for (const n of [6, 12, 15, 18, 24, 30, 36]) {
      const decomp = buildCompositePhaseDecomposition(n, s);
      expect(decomp.steps.length).toBeGreaterThanOrEqual(2);
      expect(decomp.compositionError).toBeLessThan(1e-13);
      expect(Math.abs(decomp.sumPrimeFrequencies - decomp.totalFrequency)).toBeLessThan(1e-13);
      const sumWrapped = decomp.steps.reduce((acc, st) => acc + st.primeAngle, 0);
      expect(Math.abs(wrapAngle(sumWrapped - decomp.totalUnwrappedAngle))).toBeLessThan(1e-12);
      const last = decomp.steps[decomp.steps.length - 1];
      expect(last.productAfter).toBe(n);
      expect(cAbs(cSub(last.cumulativeVector, dirichletTerm(n, s)))).toBeLessThan(1e-13);
    }

    expect(formatFactorization(12, factorizePositiveInt(12))).toBe('2²·3');
    expect(formatFactorization(30, factorizePositiveInt(30))).toBe('2·3·5');
  });

  it('decomposes partial sums into unit, primes, semiprimes, and higher composites', () => {
    const s = c(0.5, FIRST_RIEMANN_ZEROS[1].gamma);
    const oscDir = buildOscillators(30, s, 'dirichlet');
    const walkDir = buildTipToTailWalk(oscDir);
    const ps = buildPrimeSemiprimeDecomposition(oscDir);
    expect(cAbs(cSub(ps.totalAll, walkDir.resultant))).toBeLessThan(1e-13);
    expect(ps.primeCount).toBe(10);
    expect(ps.semiprimeCount).toBe(10);
    expect(ps.higherCount).toBe(9);

    const oscEta = buildOscillators(30, s, 'eta');
    expect(oscEta[1].sign).toBe(-1);
    expect(cAbs(cSub(oscEta[1].term, c(-oscDir[1].term.re, -oscDir[1].term.im)))).toBeLessThan(1e-14);
  });

  it('renders 3 synchronized panels, Euler-Maclaurin spiral, fixed scale, and DLMF §25.2 notes without NaN/Infinity', () => {
    const compPath = resolve(root, 'src/components/visualizations/ArithmeticPhaseObservatory.tsx');
    const pagePath = resolve(root, 'src/content/docs/analytic-number-theory/arithmetic-phase-observatory.mdx');
    expect(existsSync(compPath)).toBe(true);
    expect(existsSync(pagePath)).toBe(true);

    const html = renderToStaticMarkup(React.createElement(ArithmeticPhaseObservatory));
    expect(html).toContain('ArithmeticPhaseObservatory');
    expect(html).toContain('1. Plano Complexo de Entrada');
    expect(html).toContain('2. Grade de Osciladores Individuais');
    expect(html).toContain('3. Soma Vetorial Encadeada');
    expect(html).toContain('data-panel="euler-maclaurin-reference"');
    expect(html).toContain('data-layer="euler-maclaurin-spiral"');
    expect(html).toContain('Escala fixa');
    expect(html).toContain('Escala automática');
    expect(html).toContain('https://dlmf.nist.gov/25.2');
    expect(html).toContain('Cota analítica rigorosa');
    expect(html).toContain('Estimativa heurística de arredondamento');
    expect(html).toContain('Composição Multiplicativa do Ponteiro: n = 12 (2²·3)');
    expect(html).not.toContain('NaN');
    expect(html).not.toContain('Infinity');

    const mdx = readFileSync(pagePath, 'utf8');
    expect(mdx).toContain('https://dlmf.nist.gov/25.2');
    expect(mdx).toContain('sem reivindicação de originalidade');
    expect(mdx).toContain('INV-0010');
  });
});
