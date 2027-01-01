/**
 * Independent reproducible verification for INB-0050 / SES-0071:
 * Multiplicative Helical Field (QST-0004 / QST-0012 / THM-0030).
 *
 * Run: npx tsx experiments/typescript/qst0004-helical-field.ts
 */

import fs from "node:fs";
import path from "node:path";

const BENCHMARKS = [1, 2, 3, 4, 6, 9, 12, 16, 19, 20, 21, 22, 23, 25, 36, 120];
const SIEVE_LIMIT = 10_000;

function sievePrimes(limit: number): Uint8Array {
  const arr = new Uint8Array(limit + 1);
  arr.fill(1, 2);
  for (let p = 2; p * p <= limit; p++) {
    if (arr[p]) for (let m = p * p; m <= limit; m += p) arr[m] = 0;
  }
  return arr;
}

function isDivisorBigInt(n: number, a: number): boolean {
  return BigInt(n) % BigInt(a) === 0n;
}

function isPrimeBigInt(n: number): boolean {
  if (n < 2) return false;
  const r = Math.floor(Math.sqrt(n));
  const bn = BigInt(n);
  for (let a = 2; a <= r; a++) {
    if (bn % BigInt(a) === 0n) return false;
  }
  return true;
}

// 1. Validate n = 12 acceptance benchmark
const n12 = [1, 2, 3].map((a) => {
  const k = 12 / a - a;
  return { a, k, thetaDeg: 90 * k, z: k / 4, divisor: isDivisorBigInt(12, a) };
});
const n12Ok =
  n12[0].thetaDeg === 990 &&
  n12[0].z === 2.75 &&
  n12[1].thetaDeg === 360 &&
  n12[1].z === 1 &&
  n12[2].thetaDeg === 90 &&
  n12[2].z === 0.25 &&
  n12.every((r) => r.divisor);

// 2. Validate phase offset φ_a - θ_a = πa/2, cylindrical length conservation, no-slip rolling & misalignment
let maxPhaseOffsetErr = 0;
let maxUnrollLengthErr = 0;
let maxRollUnrollIdErr = 0;
let maxMisalignmentInvarianceErr = 0;
let maxNoSlipErr = 0;
let misalignmentLogicErrors = 0;

for (const n of BENCHMARKS) {
  const rMax = Math.floor(Math.sqrt(n));
  for (let a = 1; a <= rMax; a++) {
    const k = n / a - a;
    const theta = (Math.PI * k) / 2;
    const phi = (Math.PI * n) / (2 * a);
    const z = k / 4;
    maxPhaseOffsetErr = Math.max(maxPhaseOffsetErr, Math.abs(phi - theta - (Math.PI * a) / 2));

    for (const R of [1 / Math.sqrt(a), 1, (2 * a) / Math.PI]) {
      const s3d = k * Math.hypot((Math.PI * R) / 2, 0.25);
      const sFlat = Math.hypot(R * theta, z);
      maxUnrollLengthErr = Math.max(maxUnrollLengthErr, Math.abs(s3d - sFlat));
    }

    const rollR = (2 * a) / Math.PI;
    // Exact identity: R_a * theta_a(x) === x - a^2
    maxRollUnrollIdErr = Math.max(maxRollUnrollIdErr, Math.abs(rollR * theta - (n - a * a)));

    // Exact misalignment invariance: sin^2(2 phi_a) === sin^2(2 theta_a) === sin^2(pi x / a)
    const dBase = Math.sin((Math.PI * n) / a) ** 2;
    const dPhi = Math.sin(2 * phi) ** 2;
    const dTheta = Math.sin(2 * theta) ** 2;
    maxMisalignmentInvarianceErr = Math.max(
      maxMisalignmentInvarianceErr,
      Math.abs(dPhi - dBase),
      Math.abs(dTheta - dBase)
    );

    const omega = Math.PI / (2 * a);
    maxNoSlipErr = Math.max(maxNoSlipErr, Math.abs(omega * rollR - 1));

    const div = isDivisorBigInt(n, a);
    const D = div ? 0 : dBase;
    if (div && D !== 0) misalignmentLogicErrors++;
    if (!div && D <= 0) misalignmentLogicErrors++;
  }
}

// 2-adic hierarchy ratio check (a = 1, 2, 3 on [0, 16])
const dyadicPeriods = [1, 2, 3].map((a) => 2 ** (a + 1));
const dyadicArchesIn16 = dyadicPeriods.map((T) => 16 / T);
const dyadicRatioOk =
  dyadicPeriods[0] === 4 &&
  dyadicPeriods[1] === 8 &&
  dyadicPeriods[2] === 16 &&
  dyadicArchesIn16[0] === 4 &&
  dyadicArchesIn16[1] === 2 &&
  dyadicArchesIn16[2] === 1;

// 3. Validate BigInt primality against Sieve of Eratosthenes on [2, 10_000]
const sieve = sievePrimes(SIEVE_LIMIT);
let primeCount = 0;
let sieveMismatches = 0;
for (let n = 2; n <= SIEVE_LIMIT; n++) {
  const p = isPrimeBigInt(n);
  const exp = sieve[n] === 1;
  if (p !== exp) sieveMismatches++;
  if (exp) primeCount++;
}

const summary = {
  experiment: "qst0004-helical-field",
  inboxRef: "INB-0050",
  sessionRef: "SES-0071",
  zetaLabBranch: "feat/multiplicative-helical-field",
  benchmarksTested: BENCHMARKS,
  n12Acceptance: n12,
  n12Ok,
  maxPhaseOffsetErr,
  maxUnrollLengthErr,
  maxRollUnrollIdErr,
  maxMisalignmentInvarianceErr,
  maxNoSlipErr,
  dyadicPeriods,
  dyadicArchesIn16,
  dyadicRatioOk,
  misalignmentLogicErrors,
  sieveRange: [2, SIEVE_LIMIT],
  primeCount,
  expectedPi10000: 1229,
  sieveMismatches,
  allPassed:
    n12Ok &&
    dyadicRatioOk &&
    maxPhaseOffsetErr < 1e-12 &&
    maxUnrollLengthErr < 1e-12 &&
    maxRollUnrollIdErr < 1e-12 &&
    maxMisalignmentInvarianceErr < 1e-12 &&
    maxNoSlipErr < 1e-12 &&
    misalignmentLogicErrors === 0 &&
    primeCount === 1229 &&
    sieveMismatches === 0,
};

const outDir = path.resolve("experiments/results");
fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(
  path.join(outDir, "qst0004-helical-field.json"),
  JSON.stringify(summary, null, 2) + "\n",
  "utf8"
);

console.log(JSON.stringify(summary, null, 2));
if (!summary.allPassed) process.exit(1);
