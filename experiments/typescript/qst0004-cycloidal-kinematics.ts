/**
 * Independent reproducible verification for INB-0049 / SES-0070:
 * Multiplicative Kinematics & Cycloidal Trails (QST-0004 / QST-0012).
 *
 * Run: npx tsx experiments/typescript/qst0004-cycloidal-kinematics.ts
 */

import fs from "node:fs";
import path from "node:path";

const LIMIT = 100_000;

function sievePrimes(limit: number): Uint8Array {
  const isPrime = new Uint8Array(limit + 1);
  isPrime.fill(1, 2);
  for (let p = 2; p * p <= limit; p++) {
    if (isPrime[p]) {
      for (let m = p * p; m <= limit; m += p) isPrime[m] = 0;
    }
  }
  return isPrime;
}

function rigidityM(absN: number): number {
  const r = Math.floor(Math.sqrt(absN));
  let count = 0;
  for (let a = 2; a <= r; a++) {
    if (absN % a === 0) count++;
  }
  return count;
}

function rolling(t: number, a: number, dyadic = false, variable = false) {
  const q = dyadic ? 2 ** (a - 1) : a;
  const r = (2 * q) / Math.PI;
  const theta = (Math.PI * t) / (2 * q);
  const L = variable ? Math.SQRT2 * Math.abs(Math.abs(t) / a - a) : r;
  return {
    q,
    r,
    theta,
    L,
    x: t - L * Math.sin(theta),
    y: r - L * Math.cos(theta),
  };
}

function gcd(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    const t = x % y;
    x = y;
    y = t;
  }
  return x || 1;
}

function lcm(a: number, b: number): number {
  return (Math.abs(a) / gcd(a, b)) * Math.abs(b);
}

// 1. Prime rigidity check over [2, 100_000]
const sieve = sievePrimes(LIMIT);
let primeCount = 0;
let rigidityMismatches = 0;
for (let n = 2; n <= LIMIT; n++) {
  const m = rigidityM(n);
  const expected = sieve[n] === 1;
  if ((m === 0) !== expected) rigidityMismatches++;
  if (expected) primeCount++;
}

// 2. Alignment equivalence over n in [-200, 200], a in [1, 30]
let alignmentChecks = 0;
let alignmentMismatches = 0;
for (let n = -200; n <= 200; n++) {
  for (let a = 1; a <= 30; a++) {
    alignmentChecks++;
    const k = rolling(n, a).theta / (Math.PI / 2);
    const isCardinal = Math.abs(k - Math.round(k)) < 1e-9;
    if (isCardinal !== (n % a === 0)) alignmentMismatches++;
  }
}

// 3. Symmetry & radial collapse checks
let maxSymmetryError = 0;
let maxCollapseError = 0;
for (let a = 1; a <= 16; a++) {
  for (const variable of [false, true]) {
    for (const t of [0.37, 4.25, 12, 29.5]) {
      const pos = rolling(t, a, false, variable);
      const neg = rolling(-t, a, false, variable);
      maxSymmetryError = Math.max(
        maxSymmetryError,
        Math.abs(neg.theta + pos.theta),
        Math.abs(neg.x + pos.x),
        Math.abs(neg.y - pos.y)
      );
    }
  }
  for (const sign of [-1, 1]) {
    const p = rolling(sign * a * a, a, false, true);
    maxCollapseError = Math.max(
      maxCollapseError,
      Math.abs(p.L),
      Math.abs(p.x - sign * a * a),
      Math.abs(p.y - p.r)
    );
  }
}

// 4. LCM synchronization checks
let syncMismatches = 0;
for (let a = 1; a <= 12; a++) {
  for (let b = a + 1; b <= 12; b++) {
    const card = lcm(a, b);
    const full = 4 * card;
    if (card % a !== 0 || card % b !== 0) syncMismatches++;
    if (full % (4 * a) !== 0 || full % (4 * b) !== 0) syncMismatches++;
  }
}

const summary = {
  experiment: "qst0004-cycloidal-kinematics",
  inboxRef: "INB-0049",
  sessionRef: "SES-0070",
  zetaLabRef: "SyncSavvy/zeta-lab#40",
  rangePrimesVerified: [2, LIMIT],
  primeCount,
  expectedPi100000: 9592,
  rigidityMismatches,
  alignmentChecks,
  alignmentMismatches,
  maxSymmetryError,
  maxCollapseError,
  syncMismatches,
  allPassed:
    primeCount === 9592 &&
    rigidityMismatches === 0 &&
    alignmentMismatches === 0 &&
    maxSymmetryError < 1e-12 &&
    maxCollapseError < 1e-12 &&
    syncMismatches === 0,
};

const outDir = path.resolve("experiments/results");
fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(
  path.join(outDir, "qst0004-cycloidal-kinematics.json"),
  JSON.stringify(summary, null, 2) + "\n",
  "utf8"
);

console.log(JSON.stringify(summary, null, 2));
if (!summary.allPassed) process.exit(1);
