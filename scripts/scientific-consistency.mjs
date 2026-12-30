import { readFileSync, writeFileSync, readdirSync } from "node:fs";
import { createHash } from "node:crypto";
import { pathToFileURL } from "node:url";

const book = "papers/collected-papers/";
const lock = "research/publication-lock.json";
const digest = (s) =>
  createHash("sha256").update(s.replaceAll("\r\n", "\n")).digest("hex");
const badges = {
  PROOF_PROPOSED: ["proposedresult", "Proposed"],
  VERIFIED_INFORMALLY: ["informalresult", "Informal"],
  FORMALLY_VERIFIED: ["formaltheorem", "Formal"],
};
// Anchors for multi-result reports written before the canonical IDs existed.
const sections = {
  "THM-0018": "## 1. Auditoria Independente da Construção de Fubini–Study",
  "THM-0019": "## 2. Auditoria do Problema Inverso",
  "THM-0023":
    "## 1. Etapa 1 — Demonstração Independente da Energia de Contraste",
};
const definitions = {
  "03": [
    "o maior raio quadrado",
    "1 \\le r \\le k",
    "$2r\\ne k$",
    "1/12",
    "V(n)=\\min\\{a+b\\mid a,b\\in\\Zpos,\\ ab=n\\}",
  ],
  "04": [
    "\\pi}\\right| \\le \\sum_{p^e",
    "\\omega(n) = 1",
    "8 W_n^{\\mathrm{diag}}",
    "8\\sum_{n=1}",
  ],
  "05": ["H_r(X):=\\#", "c_a(n)\\equiv r\\pmod4"],
  "07": ["1-\\overline{s_0}", "C^*(0) = \\frac{1}{4}", "\\beta_0 < 1"],
  "08": [
    "T_s:=",
    "D_A(s):=",
    "V'^2/(4c^2V)",
    "paralelos $s = s_0$",
    "\\frac{m_\\gamma}{\\gamma^2}\\delta_{\\gamma^{-2}}",
    "\\{0\\} \\cup \\{\\gamma^{-2}\\}",
  ],
  "09": ["y\\ge P^+(d)"],
};
export function audit(
  read = (path) => readFileSync(path, "utf8"),
  update = false,
) {
  const errors = [],
    rows = [],
    fingerprints = {},
    cache = new Map();
  function source(path) {
    if (!cache.has(path)) {
      try {
        cache.set(path, read(path).replaceAll("\r\n", "\n"));
      } catch {
        errors.push("Arquivo ausente: " + path);
        cache.set(path, "");
      }
    }
    return cache.get(path);
  }
  const items = JSON.parse(source("research/registry.json")).items;
  const ids = new Set(items.map((x) => x.id));
  const chapters = {};
  const master = source(book + "Prime_Research_Lab_Collected_Papers.tex");
  for (const [, file] of master.matchAll(/\\input\{(chapters\/[^}]+)\}/g)) {
    const path = book + file + ".tex";
    const tex = source(path).replace(/(?<!\\)%.*$/gm, "");
    chapters[file.slice(9, 11)] = tex;
    fingerprints[path] = digest(tex);
    for (const [, id] of tex.matchAll(
      /\\(?:resref|pageref)\{(?:id:)?([A-Z]+-\d+)\}/g,
    ))
      if (!ids.has(id)) errors.push(path + " referência desconhecida " + id);
    for (const [, figure] of tex.matchAll(/\\input\{(figures\/[^}]+)\}/g))
      source(book + figure + ".tex");
  }
  const index = chapters["12"] ?? "";
  const extras = {
    SUPERSEDED: "Superseded",
    OPEN: "Open",
    INVESTIGATING: "Invest",
    UNDER_REVIEW: "Review",
  };
  for (const { id, status } of items) {
    const rows = index
      .split("\n")
      .filter((l) => l.startsWith("\\resref{" + id + "}"));
    const expected = badges[status]?.[1] ?? extras[status];
    if (!expected || !rows[0]?.includes("\\badge" + expected))
      errors.push(id + " status incorreto no índice");
    if (rows.length !== 1 || !rows[0].includes("\\pageref{id:" + id + "}"))
      errors.push(id + " índice ausente, duplicado ou sem página");
  }
  for (const [num, terms] of Object.entries(definitions))
    for (const term of terms)
      if (!chapters[num]?.includes(term))
        errors.push("Cap. " + num + " definição ou fórmula ausente: " + term);
  const article = "papers/phase-cancellations/main.tex";
  const density = items.find((i) => i.id === "THM-0027");
  if (
    !density?.statement.includes("17/64") ||
    !source(article).includes("\\frac{17}{64}") ||
    !source(article).includes(density.id) ||
    !source(article).includes("q=2^e") ||
    !source(article).includes("Teorema~1(v)")
  )
    errors.push("THM-0027 divergente no preprint");
  const intrinsicPaper = "papers/intrinsic-arithmetic-geometry/main.tex";
  const intrinsicMdx =
    "src/content/docs/investigations/inv-0008-intrinsic-arithmetic-geometry.mdx";
  if (
    !source(intrinsicPaper).includes("paralelo $s = s_0$") ||
    source(intrinsicPaper).includes("meridiano $s = s_0$")
  )
    errors.push("THM-0018 terminologia paralelo/meridiano divergente no paper");
  if (
    !source(intrinsicMdx).includes("paralelos $s = s_0$") ||
    source(intrinsicMdx).includes("meridianos $s = s_0$")
  )
    errors.push("THM-0018 terminologia paralelo/meridiano divergente no MDX");
  for (const file of [
    article,
    intrinsicPaper,
    intrinsicMdx,
    "src/content/docs/analytic-number-theory/intrinsic-geometry-observatory.mdx",
  ])
    fingerprints[file] = digest(source(file));
  const bibliography = source(book + "bibliography.bib");
  const keys = new Set(
    [...bibliography.matchAll(/@\w+\{([^,]+),/g)].map((m) => m[1]),
  );
  for (const [path, body] of cache) {
    if (!path.startsWith(book) || !path.endsWith(".tex")) continue;
    if (path.includes("/figures/")) fingerprints[path] = digest(body);
    for (const [, list] of body
      .replace(/(?<!\\)%.*$/gm, "")
      .matchAll(/\\cite(?:\[[^\]]*\])?\{([^}]+)\}/g))
      for (const key of list.split(","))
        if (!keys.has(key.trim()))
          errors.push(path + " citação ausente: " + key);
    const stack = [];
    for (const [, op, name] of body
      .replace(/(?<!\\)%.*$/gm, "")
      .matchAll(/\\(begin|end)\{([^}]+)\}/g))
      if (op === "begin") stack.push(name);
      else if (stack.pop() !== name)
        errors.push(path + " ambiente incompatível: " + name);
    if (stack.length)
      errors.push(path + " ambiente aberto: " + stack.join(","));
  }
  const checks = new Set(
    [
      ...source("formal/PrimeLab/AuditAxioms.lean").matchAll(
        /^#print axioms\s+(\S+)/gm,
      ),
    ].map((m) => m[1]),
  );
  const all = Object.values(chapters).join("\n");
  for (const [, id] of all.matchAll(/\\begin\{\w+\}\{(THM-\d+)\}/g))
    if (!ids.has(id)) errors.push("Teorema sem cadastro " + id);
  const theoremFiles = readdirSync("research/theorems");
  for (const file of theoremFiles.filter((f) => /^THM-.*\.md$/.test(f)))
    if (!ids.has(file.slice(0, -3))) errors.push("Teorema órfão " + file);
  for (const x of items.filter((i) => i.type === "theorem")) {
    const {
      id,
      status,
      reviewStatus,
      formalization: f,
      formalizationStatus: state,
      docPath,
      proofPath,
    } = x;
    const fail = (msg) => errors.push(id + " " + msg);
    const [env, badge] = badges[status] ?? [];
    const matches = [...all.matchAll(/\\begin\{(\w+)\}\{(THM-\d+)\}/g)].filter(
      (m) => m[2] === id,
    );
    const row =
      index.split("\n").find((l) => l.startsWith("\\resref{" + id + "}")) ?? "";
    if (
      !env ||
      matches.length !== 1 ||
      matches[0][1] !== env ||
      !row.includes("\\badge" + badge)
    )
      fail("estado incompatível no livro ou índice");
    const pending = reviewStatus === "CHANGES_REQUESTED";
    if (
      pending !== row.includes("\\badgeChanges") ||
      (pending && status !== "PROOF_PROPOSED")
    )
      fail("ajustes pendentes");
    if (!x.statement?.trim() || !x.assumptions?.length)
      fail("enunciado ou hipóteses vazios");
    fingerprints[id] = digest(
      JSON.stringify([
        x.statement,
        x.assumptions,
        x.dependencies,
        docPath,
        proofPath,
        status,
        reviewStatus,
        state,
        f?.declaration,
        f?.verifiedCommit,
      ]),
    );
    for (const path of new Set([
      docPath,
      proofPath,
      ...theoremFiles
        .filter((n) => n === id + ".md")
        .map((n) => "research/theorems/" + n),
    ])) {
      if (!path) {
        fail("referência documental ausente");
        continue;
      }
      const body = source(path);
      const anchor = path === proofPath ? (sections[id] ?? id) : id;
      if (!body.includes(anchor))
        fail("sem referência a " + anchor + " em " + path);
      if (
        pending &&
        path === docPath &&
        !body.includes(id + " · Ajustes solicitados")
      )
        fail("aviso de revisão ausente no site");
      if (
        state === "VERIFIED" &&
        /THM-003[045]/.test(id) &&
        path === docPath &&
        !body.includes(id + " · Enunciado canônico verificado formalmente")
      )
        fail("estado formal divergente no site");
      fingerprints[path] = digest(body);
    }
    let lean = [];
    if (f?.declaration) {
      lean = [f.declaration];
      if (
        state !== f.state ||
        !checks.has(f.declaration) ||
        !new RegExp(
          "\\b(?:theorem|lemma|def)\\s+" +
            f.declaration.split(".").at(-1) +
            "\\b",
        ).test(source(f.file))
      )
        fail("declaração Lean ausente ou divergente");
      fingerprints[f.file] = digest(source(f.file));
    } else if (["VERIFIED", "IN_PROGRESS"].includes(state))
      fail("Lean sem declaração");
    if ((status === "FORMALLY_VERIFIED") !== (state === "VERIFIED"))
      fail("certificação incompatível");
    if (state === "VERIFIED") {
      const appendix =
        chapters["10"]
          ?.split("\n")
          .find((l) => l.startsWith("\\resref{" + id + "}")) ?? "";
      if (
        !f?.verifiedCommit ||
        !appendix.includes(f.verifiedCommit.slice(0, 7))
      )
        fail("commit Lean divergente");
      const names = [
        ...appendix
          .replaceAll("\\allowbreak{}", "")
          .replaceAll("\\_", "_")
          .matchAll(/\\texttt\{(\w+_\w+)\}/g),
      ].map((m) => m[1]);
      if (!names.includes(f?.declaration?.split(".").at(-1)))
        fail("declaração canônica ausente do apêndice");
      lean = names.map(
        (n) => f.declaration.slice(0, f.declaration.lastIndexOf(".") + 1) + n,
      );
      for (const name of lean)
        if (!checks.has(name)) fail("ausente da auditoria: " + name);
    }
    const scope = state === "VERIFIED" ? x.statement : (f?.notes ?? "—");
    rows.push([
      id,
      status,
      reviewStatus,
      proofPath,
      state,
      scope.replaceAll("|", "\\|").replaceAll("\n", " "),
      lean.join(", ") || "—",
      f?.verifiedCommit ?? "—",
    ]);
  }
  if (!update) {
    const old = JSON.parse(source(lock));
    for (const key of new Set([
      ...Object.keys(old),
      ...Object.keys(fingerprints),
    ]))
      if (old[key] !== fingerprints[key])
        errors.push("Revisar alteração científica: " + key);
  }
  return { errors, rows, fingerprints };
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  const update = process.argv.includes("--snapshot");
  if (update && process.env.CI) throw Error("Snapshot proibido em CI");
  const { errors, rows, fingerprints } = audit(undefined, update);
  const report =
    [
      "# Cobertura científica",
      "",
      "VERIFIED cobre o enunciado canônico. IN_PROGRESS indica somente a declaração de referência, sem certificação do enunciado completo. O CI Lean verifica os axiomas separadamente.",
      "",
      "|ID|Estado|Revisão|Documento de prova|Lean|Escopo cadastrado|Declarações|Commit|",
      "|---|---|---|---|---|---|---|---|",
      ...rows.map((row) => "|" + row.join("|") + "|"),
    ].join("\n") + "\n";
  if (process.env.GITHUB_STEP_SUMMARY)
    writeFileSync(process.env.GITHUB_STEP_SUMMARY, report, { flag: "a" });
  console.log(report);
  if (errors.length) {
    console.error(errors.join("\n"));
    process.exitCode = 1;
  } else if (update)
    writeFileSync(lock, JSON.stringify(fingerprints, null, 2) + "\n");
}
