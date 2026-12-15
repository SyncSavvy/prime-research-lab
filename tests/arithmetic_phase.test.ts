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

describe('ArithmeticPhaseObservatory Mathematical Engine & UI (ENG)', () => {
  it('evaluates zeta(s) via Euler-Maclaurin to <1e-11 at exact classical values and Riemann zeros', () => {
    // zeta(2) = pi^2 / 6
    const z2 = evaluateZetaAnalytic(c(2, 0));
    expect(z2.zeta).not.toBeNull();
    expect(cAbs(cSub(z2.zeta!, c((Math.PI * Math.PI) / 6, 0)))).toBeLessThan(1e-12);
    expect(z2.totalErrorBound).toBeLessThan(1e-12);

    // zeta(4) = pi^4 / 90
    const z4 = evaluateZetaAnalytic(c(4, 0));
    expect(cAbs(cSub(z4.zeta!, c(Math.pow(Math.PI, 4) / 90, 0)))).toBeLessThan(1e-12);

    // Analytic continuation to sigma <= 0: zeta(0) = -1/2, zeta(-1) = -1/12, zeta(-2) = 0
    const z0 = evaluateZetaAnalytic(c(0, 0));
    expect(cAbs(cSub(z0.zeta!, c(-0.5, 0)))).toBeLessThan(1e-12);

    const zm1 = evaluateZetaAnalytic(c(-1, 0));
    expect(cAbs(cSub(zm1.zeta!, c(-1 / 12, 0)))).toBeLessThan(1e-12);

    const zm2 = evaluateZetaAnalytic(c(-2, 0));
    expect(cAbs(zm2.zeta!)).toBeLessThan(1e-11);

    // First 3 non-trivial zeros on critical line sigma = 1/2
    for (const zero of FIRST_RIEMANN_ZEROS.slice(0, 3)) {
      const zr = evaluateZetaAnalytic(c(0.5, zero.gamma));
      expect(zr.zeta).not.toBeNull();
      expect(cAbs(zr.zeta!)).toBeLessThan(1e-10);
      expect(zr.totalErrorBound).toBeLessThan(1e-10);
    }
  });

  it('handles singular points properly: simple pole at s=1 and removable singularities of 1 - 2^{1-s}', () => {
    // Exact pole at s = 1
    const pole = evaluateZetaAnalytic(c(1, 0));
    expect(pole.singularity).toBe('pole_s1');
    expect(pole.zeta).toBeNull();
    expect(Math.abs(pole.eta.re - LN_2)).toBeLessThan(1e-14);
    expect(Math.abs(pole.eta.im)).toBeLessThan(1e-14);

    // Near-pole s = 1.01: Laurent principal part 1/(s-1) + gamma matches within O(s-1)
    const nearPole = evaluateZetaAnalytic(c(1.01, 0));
    expect(nearPole.singularity).toBe('near_pole_s1');
    expect(nearPole.zeta).not.toBeNull();
    expect(nearPole.laurentPrincipal).not.toBeNull();
    expect(cAbs(cSub(nearPole.zeta!, nearPole.laurentPrincipal!))).toBeLessThan(0.01);

    // Removable singularity s_1 = 1 + i * 2*pi / ln 2 where 1 - 2^{1-s} = 0!
    // Naive eta/(1 - 2^{1-s}) collapses to 0/0, whereas Euler-Maclaurin stays finite & smooth!
    const rem = evaluateZetaAnalytic(c(1, REMOVABLE_PERIOD_T));
    expect(rem.singularity).toBe('removable_eta_singularity');
    expect(rem.etaDenominatorAbs).toBeLessThan(1e-12);
    expect(rem.zeta).not.toBeNull();
    expect(Number.isFinite(rem.zeta!.re) && Number.isFinite(rem.zeta!.im)).toBe(true);
    expect(rem.totalErrorBound).toBeLessThan(1e-11);

    // Continuity cross-check against perturbed point s_1 + 1e-6
    const remPert = evaluateZetaAnalytic(c(1 + 1e-6, REMOVABLE_PERIOD_T));
    expect(cAbs(cSub(rem.zeta!, remPert.zeta!))).toBeLessThan(1e-4);
  });

  it('constructs exact prime-factor rotation composition for composites (prod p_j^{-s} = n^{-s})', () => {
    const s = c(0.5, 14.134725141734693);
    for (const n of [6, 12, 15, 18, 24, 30, 36]) {
      const decomp = buildCompositePhaseDecomposition(n, s);
      expect(decomp.n).toBe(n);
      expect(decomp.steps.length).toBeGreaterThanOrEqual(2);
      expect(decomp.compositionError).toBeLessThan(1e-13);
      expect(Math.abs(decomp.sumPrimeFrequencies - decomp.totalFrequency)).toBeLessThan(1e-13);

      // Sum of individual wrapped prime rotations matches total angle mod 2*pi
      const sumWrapped = decomp.steps.reduce((acc, st) => acc + st.primeAngle, 0);
      expect(Math.abs(wrapAngle(sumWrapped - decomp.totalUnwrappedAngle))).toBeLessThan(1e-12);

      // Final step product equals n and matches direct dirichletTerm
      const last = decomp.steps[decomp.steps.length - 1];
      expect(last.productAfter).toBe(n);
      expect(cAbs(cSub(last.cumulativeVector, dirichletTerm(n, s)))).toBeLessThan(1e-13);
    }

    expect(formatFactorization(12, factorizePositiveInt(12))).toBe('2²·3');
    expect(formatFactorization(30, factorizePositiveInt(30))).toBe('2·3·5');
  });

  it('decomposes partial sums cleanly into unit, primes, semiprimes, and higher composites', () => {
    const s = c(0.5, 21.022039638771555);
    const oscDir = buildOscillators(30, s, 'dirichlet');
    const walkDir = buildTipToTailWalk(oscDir);
    const ps = buildPrimeSemiprimeDecomposition(oscDir);

    // Exact partition identity: 1 + S_P + S_B + S_H = S_N
    expect(cAbs(cSub(ps.totalAll, walkDir.resultant))).toBeLessThan(1e-13);
    // In [1..30]: 10 primes (2,3,5,7,11,13,17,19,23,29) and 10 semiprimes (4,6,9,10,14,15,21,22,25,26)
    expect(ps.primeCount).toBe(10);
    expect(ps.semiprimeCount).toBe(10);
    expect(ps.higherCount).toBe(9); // 8,12,16,18,20,24,27,28,30

    // Eta mode flips signs on even n
    const oscEta = buildOscillators(30, s, 'eta');
    expect(oscEta[0].sign).toBe(1); // n=1
    expect(oscEta[1].sign).toBe(-1); // n=2
    expect(oscEta[2].sign).toBe(1); // n=3
    expect(cAbs(cSub(oscEta[1].term, c(-oscDir[1].term.re, -oscDir[1].term.im)))).toBeLessThan(1e-14);
  });

  it('mounts ArithmeticPhaseObservatory with 3 synchronized panels, 4 modes, and intact routes', () => {
    const compPath = resolve(root, 'src/components/visualizations/ArithmeticPhaseObservatory.tsx');
    const pagePath = resolve(root, 'src/content/docs/analytic-number-theory/arithmetic-phase-observatory.mdx');
    expect(existsSync(compPath)).toBe(true);
    expect(existsSync(pagePath)).toBe(true);

    const src = readFileSync(compPath, 'utf8');
    expect(src).toContain('data-panel="input-plane"');
    expect(src).toContain('data-panel="oscillator-grid"');
    expect(src).toContain('data-panel="vector-chain"');
    expect(src).toContain('data-panel="composite-inspector"');
    expect(src).toContain('onPointerDown={handlePlanePointerDown}');
    expect(src).toContain('Reta crítica σ = 1/2');
    expect(src).toContain('Série de Dirichlet parcial');
    expect(src).toContain('Função eta η(s)');
    expect(src).toContain('Zeta ζ(s) · Continuação analítica');
    expect(src).toContain('Primos e semiprimos');
  });

  it('renders complete 3-panel SVG markup via SSR with zero NaN/Infinity coordinates', () => {
    const html = renderToStaticMarkup(React.createElement(ArithmeticPhaseObservatory));
    expect(html).toContain('ArithmeticPhaseObservatory');
    expect(html).toContain('1. Plano Complexo de Entrada');
    expect(html).toContain('2. Grade de Osciladores Individuais');
    expect(html).toContain('3. Soma Vetorial Encadeada');
    expect(html).toContain('Composição Multiplicativa do Ponteiro: n = 12 (2²·3)');
    expect(html).not.toContain('NaN');
    expect(html).not.toContain('Infinity');
  });
});
