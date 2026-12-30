import { readFileSync, readdirSync } from "node:fs";
import { test } from "node:test";
import assert from "node:assert/strict";
import { audit } from "./scientific-consistency.mjs";

test("publicação consistente", () => assert.deepEqual(audit().errors, []));
for (const [path, before, after, error] of [
  [
    "registry.json",
    "Convenção dℓ²",
    "Outra hipótese",
    /alteração científica: THM-0018/,
  ],
  [
    "registry.json",
    '"proofPath": "research/theorems/THM-0030.md"',
    '"proofPath": "inexistente.md"',
    /Arquivo ausente/,
  ],
  [
    "AuditAxioms.lean",
    "#print axioms PrimeLab.Geometry.LayerClocks.D_two_iff",
    "",
    /THM-0030 declaração/,
  ],
  ["05-rotacoes", "H_r(X):=", "U_r(X):=", /Cap. 05/],
  [
    "04-circulos",
    "\\pi}\\right| \\le \\sum",
    "\\pi}\\right| < \\sum",
    /Cap. 04/,
  ],
  ["03-divisores", "V(n)=\\min", "V(n)=\\max", /Cap. 03/],
  ["03-divisores", "1 \\le r \\le k", "1 \\le r < k/2", /Cap. 03/],
  ["12-indice", "\\badgeChanges", "", /THM-0024 ajustes/],
  [
    "09-crivo",
    "proposedresult}{THM-0024",
    "formaltheorem}{THM-0024",
    /THM-0024 estado/,
  ],
  [
    "07-geometria",
    "\\resref{LEM-0009}",
    "\\resref{LEM-9999}",
    /referência desconhecida/,
  ],
  [
    "divisor-circles.mdx",
    "THM-0030 · Enunciado canônico verificado formalmente",
    "THM-0030 · Verificado informalmente",
    /THM-0030 estado formal/,
  ],
  [
    "06-cancelamentos",
    "\\cite{ford2008}",
    "\\cite{ausente}",
    /citação ausente/,
  ],
  [
    "phase-cancellations/main.tex",
    "\\frac{17}{64}",
    "\\frac{17}{63}",
    /THM-0027 divergente/,
  ],
  [
    "08-geometria",
    "\\frac{m_\\gamma}{\\gamma^2}\\delta",
    "m_\\gamma\\delta",
    /Cap. 08/,
  ],
  [
    "07-geometria",
    "\\beta_0 < 1",
    "\\beta_0 \\le 1",
    /Cap. 07/,
  ],
  [
    "intrinsic-arithmetic-geometry/main.tex",
    "paralelo $s = s_0$",
    "meridiano $s = s_0$",
    /THM-0018 terminologia/,
  ],
  [
    "phase-cancellations/main.tex",
    "q=2^e",
    "q \\ge 2",
    /THM-0027 divergente/,
  ],
])
  test("rejeita " + before, () => {
    const result = audit((p) => {
      const s = readFileSync(p, "utf8");
      return p.includes(path) ? s.replaceAll(before, after) : s;
    });
    assert.match(result.errors.join("\n"), error);
  });
test("INV-0006: discrepância no extremo fechado em unidades de pi/log p", () => {
  for (let e = 1; e <= 16; e++) {
    const denominator = 4 * (e + 1);
    let maximum = 0;
    for (let i = 0; i <= denominator; i++) {
      const zeros =
        Math.floor(((e + 1) * i) / denominator) - Math.floor(i / denominator);
      maximum = Math.max(maximum, Math.abs(zeros * denominator - e * i));
    }
    assert.equal(maximum, 4 * e);
  }
});
test("THM-0022: d=6 cresce ao introduzir o fator 3", () => {
  function G(q) {
    let count = 0,
      pairs = 0;
    for (let x = 0; x < q; x++) {
      const unit = (n) => n % 2 !== 0 && (q === 2 || n % 3 !== 0);
      if (unit(x)) {
        count++;
        if (unit(x + 6)) pairs++;
      }
    }
    return (q * pairs) / count ** 2;
  }
  assert.deepEqual([G(2), G(6)], [2, 3]);
});
test("THM-0027: R(16) e cancelamentos até 10000, por pares inteiros", () => {
  const re = new Int32Array(10001),
    im = new Int32Array(10001);
  for (let a = 1; a * a <= 10000; a++)
    for (let b = a; a * b <= 10000; b++) {
      const phase = (b - a) % 4;
      re[a * b] += [1, 0, -1, 0][phase];
      im[a * b] += [0, 1, 0, -1][phase];
    }
  assert.deepEqual([re[16], im[16]], [0, -1]);
  assert.equal(re.filter((v, i) => i > 0 && !v && !im[i]).length, 1456);
});
test("THM-0024 parte 2: testemunha Y=(1,1,-1,-1) confirma 6X (J=5/2)", () => {
  const Y = [1, 1, -1, -1];
  const X = 4,
    H = 2,
    K = 2;
  const m = [0, 1, -1, 0];
  let direct = 0;
  for (let start = 1 - H; start < X; start++) {
    let s = 0;
    for (let j = 0; j < H; j++) {
      const idx = start + j;
      if (idx >= 0 && idx < X) s += Y[idx];
    }
    direct += s * s;
  }
  const jDirect = direct / X;
  const sumSq = m[1] ** 2 + m[2] ** 2;
  const outerDiffSq = (m[1] - m[0]) ** 2 + (m[3] - m[2]) ** 2;
  const innerDiffSq = (m[2] - m[1]) ** 2;
  const sumDiffSq = outerDiffSq + innerDiffSq;
  const jRectified6X =
    ((H * H) / K) * sumSq - ((H * (H * H - 1)) / (6 * X)) * sumDiffSq;
  const jOldInternal3X =
    ((H * H) / K) * sumSq -
    ((H * (H * H - 1)) / (6 * X)) * outerDiffSq -
    ((H * (H * H - 1)) / (3 * X)) * innerDiffSq;
  const jOldAll3X =
    ((H * H) / K) * sumSq - ((H * (H * H - 1)) / (3 * X)) * sumDiffSq;
  assert.equal(jDirect, 2.5);
  assert.equal(jRectified6X, 2.5);
  assert.equal(jOldInternal3X, 1.5);
  assert.equal(jOldAll3X, 1);
});

test("identificadores únicos na caixa de entrada científica", () => {
  const seen = new Map();
  for (const name of readdirSync("research/inbox")) {
    const id = name.match(/-(INB-\d+)\.md$/)?.[1];
    if (!id) continue;
    assert.ok(!seen.has(id), [seen.get(id), name].join(" / "));
    seen.set(id, name);
  }
});
