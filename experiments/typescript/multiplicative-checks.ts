/**
 * EXP-0001: Exact Integer Verification of Multiplicative Monoid & Transported Addition (⊕)
 *
 * Notice: Finite experiments verify consistency within explicit bounds and search for
 * counterexamples; they NEVER constitute proofs of universal propositions.
 */

import fs from 'node:fs';
import path from 'node:path';
import {
  addExponentVectors,
  applyPrimeTranslation,
  factorize,
  reconstructPhiBigInt,
  transportedAddition,
} from '../../src/lib/math';

export function runMultiplicativeExperiment(maxN = 120) {
  let pairsChecked = 0;
  let homomorphismOk = true;
  let ultrametricOk = true;
  let disjointEmergentCount = 0;
  let disjointTotal = 0;
  let maxEmergentPrime = 0;
  let maxEmergentWitness = '';

  for (let m = 1; m <= maxN; m++) {
    const vm = factorize(m);
    if (reconstructPhiBigInt(vm) !== BigInt(m)) {
      throw new Error(`Falha na reconstrução Phi(v(${m}))`);
    }

    // Check translation conjugation for p in {2, 3, 5, 7}
    for (const p of [2, 3, 5, 7]) {
      const lhs = factorize(p * m);
      const rhs = applyPrimeTranslation(vm, p, 1);
      if (reconstructPhiBigInt(lhs) !== reconstructPhiBigInt(rhs)) {
        throw new Error(`Falha na conjugação T_${p} em m=${m}`);
      }
    }

    for (let n = m; n <= maxN; n++) {
      const vn = factorize(n);
      pairsChecked++;

      // Check v(mn) = v(m) + v(n)
      const prodVec = factorize(m * n);
      const sumVec = addExponentVectors(vm, vn);
      if (reconstructPhiBigInt(prodVec) !== reconstructPhiBigInt(sumVec)) {
        homomorphismOk = false;
      }

      // Check LEM-0002 ultrametric & disjoint support emergence
      const addRes = transportedAddition(vm, vn);
      const allPrimes = new Set<number>([
        ...Object.keys(vm).map(Number),
        ...Object.keys(vn).map(Number),
      ]);
      for (const p of allPrimes) {
        const a = vm[p] ?? 0;
        const b = vn[p] ?? 0;
        const c = addRes.vector[p] ?? 0;
        if (c < Math.min(a, b) || (a !== b && c !== Math.min(a, b))) {
          ultrametricOk = false;
        }
      }

      // Disjoint supports (coprime m, n >= 2)
      const isDisjoint = Object.keys(addRes.preservedGcdSupport).length === 0;
      if (isDisjoint && m >= 2 && n >= 2) {
        disjointTotal++;
        if (addRes.emergentPrimes.length > 0) {
          disjointEmergentCount++;
          const top = addRes.emergentPrimes[addRes.emergentPrimes.length - 1];
          if (top > maxEmergentPrime) {
            maxEmergentPrime = top;
            maxEmergentWitness = `${m} + ${n} = ${m + n} (maior primo emergente: ${top})`;
          }
        }
      }
    }
  }

  return {
    experimentId: 'EXP-0001',
    domainBound: `1 <= m <= n <= ${maxN} (inteiros exatos)`,
    epistemicNote: 'Verificação finita exata; não constitui demonstração universal.',
    pairsChecked,
    homomorphismOk,
    ultrametricOk,
    coprimePairsChecked: disjointTotal,
    coprimeWithEmergentPrime: disjointEmergentCount,
    emergentFraction: disjointTotal > 0 ? Number((disjointEmergentCount / disjointTotal).toFixed(6)) : 0,
    maxEmergentPrime,
    maxEmergentWitness,
    generatedAt: new Date().toISOString(),
  };
}

if (import.meta.url === `file://${process.argv[1]?.replace(/\\/g, '/')}` || process.argv[1]?.endsWith('multiplicative-checks.ts')) {
  const result = runMultiplicativeExperiment(120);
  const outDir = path.resolve(process.cwd(), 'experiments', 'results');
  fs.mkdirSync(outDir, { recursive: true });
  const outFile = path.join(outDir, 'exp-0001-multiplicative.json');
  fs.writeFileSync(outFile, JSON.stringify(result, null, 2) + '\n', 'utf8');
  console.log(`[OK] EXP-0001 concluído (${result.pairsChecked} pares exatos). Resultado salvo em experiments/results/exp-0001-multiplicative.json`);
}
