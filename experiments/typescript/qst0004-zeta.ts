/** EXP-0019. Pass a local Zeta Lab checkout's src/math/layerRotation.ts.
 * Run with node --import tsx. This script imports only the file supplied.
 */
import { strict as assert } from 'node:assert';
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const source = process.argv[2];
if (!source) throw new Error('Expected a path to layerRotation.ts');
const { layerDials, layerVectorPath, compareLayerChains } = await import(pathToFileURL(source).href);
const reference = JSON.parse(readFileSync(new URL('../results/qst0004_layer_clocks.json', import.meta.url), 'utf8'));
const limit = reference.arrivals[1];
const composite = new Uint8Array(limit + 1);
for (let p = 2; p * p <= limit; p++) {
  if (!composite[p]) for (let k = p * p; k <= limit; k += p) composite[k] = 1;
}
type Step = { from: { x: number; y: number }; to: { x: number; y: number } };
const south = (s: Step) => s.to.y - s.from.y === -1;
const moving = (dials: unknown): Step[] => layerVectorPath(dials, 'chain', 'born', true).steps;
const keys = ['last_local_180_before', 'last_local_270_before',
              'last_moving_270_before', 'old_last_moving_270_after'];
const signals = keys.map(() => ({ hits: 0, false_alarms: 0, misses: 0 }));
let previous = layerDials(1).dials;
let old = moving(previous);
let births = 0, rigid = 0, sum = 0;
for (let k = 2; k <= limit; k++) {
  const a = old.length;
  const dials = layerDials(k).dials;
  const current = moving(dials);
  const report = compareLayerChains(k);
  const birth = current.length > a;
  assert.equal(birth, Math.floor(Math.sqrt(k)) > a, String(k));
  assert.equal(report.birth, birth, String(k));
  assert.equal(report.D === 0, !composite[k], String(k));
  let cost = Number(birth);
  let turns = 0;
  for (let j = 2; j <= a; j++) {
    if (k % j === 0) {
      assert.equal(report.joints[turns], j, String(k));
      turns++;
    }
    cost += [0, 2, 4, 2][turns % 4];
  }
  assert.equal(report.joints.length, turns, String(k));
  assert.equal(report.D, cost, String(k));
  const held = previous[a - 1].k % 4;
  [held === 2, held === 3, south(old[a - 1]), south(current[a - 1])].forEach((signal, i) => {
    if (signal) signals[i][birth ? 'hits' : 'false_alarms']++;
    else if (birth) signals[i].misses++;
  });
  if (birth) {
    const { from, to } = current[a];
    assert.ok(to.x === from.x + 1 && to.y === from.y, String(k));
  }
  if (k === 14 || k === 713) assert.ok(report.sameTip && report.D > 0);
  births += Number(birth);
  rigid += Number(report.D === 0);
  sum += report.D;
  previous = dials;
  old = current;
}
keys.forEach((key, i) => assert.deepEqual(signals[i], reference.tests_for_birth[key]));
assert.deepEqual([births, rigid, sum], [reference.births, reference.rigid, reference.sum_D]);
console.log({ limit, births, rigid, sum, signals });
