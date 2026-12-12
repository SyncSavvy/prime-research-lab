#!/usr/bin/env node
/**
 * Prime Research Lab — Canonical Scientific Registry Validator
 *
 * Enforces Section 4 & Section 7 gates from prompt.txt:
 *  1. Strict JSON Schema Draft 2020-12 conformance (Ajv + formats)
 *  2. Unique permanent IDs & prefix-type consistency
 *  3. Resolution of all logical dependencies & thematic links
 *  4. Acyclicity (DAG check) of logical proof dependencies (thematicLinks may cycle)
 *  5. Existence of all referenced repository paths (docPath, proofPath, formalization.file, experiments, inboxPath)
 *  6. Anti-forgery coherence: forbids FORMALLY_VERIFIED unless formalization.state === VERIFIED
 *     AND verifiedCommit is present AND formal file contains no sorry/admit/sorryAx.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import Ajv2020 from 'ajv/dist/2020.js';
import addFormats from 'ajv-formats';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

const SCHEMA_PATH = path.join(ROOT, 'research', 'schemas', 'registry.schema.json');
const REGISTRY_PATH = path.join(ROOT, 'research', 'registry.json');

const TYPE_TO_PREFIX = {
  definition: 'DEF',
  theorem: 'THM',
  lemma: 'LEM',
  conjecture: 'CON',
  research_question: 'QST',
  open_problem: 'OPN',
  investigation: 'INV',
  experiment: 'EXP',
};

const ALLOWED_LEAN_AXIOMS = new Set(['propext', 'Classical.choice', 'Quot.sound']);

export function validateRegistry(rootDir = ROOT) {
  const errors = [];
  const warnings = [];

  const schemaPath = path.join(rootDir, 'research', 'schemas', 'registry.schema.json');
  const registryPath = path.join(rootDir, 'research', 'registry.json');

  if (!fs.existsSync(schemaPath)) {
    return { ok: false, errors: [`Schema ausente: ${schemaPath}`], warnings, stats: null };
  }
  if (!fs.existsSync(registryPath)) {
    return { ok: false, errors: [`Registro ausente: ${registryPath}`], warnings, stats: null };
  }

  let schema;
  let registry;
  try {
    schema = JSON.parse(fs.readFileSync(schemaPath, 'utf8'));
    registry = JSON.parse(fs.readFileSync(registryPath, 'utf8'));
  } catch (err) {
    return { ok: false, errors: [`Erro de parsing JSON: ${err.message}`], warnings, stats: null };
  }

  const ajv = new Ajv2020({ allErrors: true, strict: false });
  addFormats(ajv);
  const validate = ajv.compile(schema);
  const valid = validate(registry);
  if (!valid) {
    for (const e of validate.errors ?? []) {
      errors.push(`Schema error em ${e.instancePath || '/'}: ${e.message}`);
    }
    return { ok: false, errors, warnings, stats: null };
  }

  const items = registry.items;
  const byId = new Map();

  // 1. Unique IDs & prefix consistency
  for (const item of items) {
    if (byId.has(item.id)) {
      errors.push(`ID duplicado detectado: ${item.id}`);
    } else {
      byId.set(item.id, item);
    }

    const expectedPrefix = TYPE_TO_PREFIX[item.type];
    if (expectedPrefix && !item.id.startsWith(`${expectedPrefix}-`)) {
      errors.push(`Prefixo incompatível em ${item.id}: tipo '${item.type}' exige prefixo '${expectedPrefix}-'.`);
    }
  }

  // 2. Dependencies, thematic links, existing file paths, and status coherence
  const checkFileExists = (relPath, context) => {
    if (!relPath) return;
    const full = path.join(rootDir, relPath);
    if (!fs.existsSync(full)) {
      errors.push(`Caminho inexistente (${context}): ${relPath}`);
    }
  };

  for (const item of items) {
    for (const depId of item.dependencies) {
      if (depId === item.id) {
        errors.push(`Auto-dependência lógica proibida em ${item.id}`);
      } else if (!byId.has(depId)) {
        errors.push(`Dependência lógica não resolvida em ${item.id}: '${depId}' não existe no registro.`);
      }
    }

    for (const linkId of item.thematicLinks ?? []) {
      if (!byId.has(linkId)) {
        errors.push(`Ligação temática não resolvida em ${item.id}: '${linkId}' não existe no registro.`);
      }
    }

    checkFileExists(item.docPath, `${item.id}.docPath`);
    checkFileExists(item.proofPath, `${item.id}.proofPath`);
    checkFileExists(item.origin?.inboxPath, `${item.id}.origin.inboxPath`);
    for (const expPath of item.experiments ?? []) {
      checkFileExists(expPath, `${item.id}.experiments`);
    }
    for (const ce of item.counterexamples ?? []) {
      checkFileExists(ce.recordPath, `${item.id}.counterexamples`);
    }
    if (item.formalization) {
      checkFileExists(item.formalization.file, `${item.id}.formalization.file`);
      checkFileExists(item.formalization.semanticReviewRef, `${item.id}.formalization.semanticReviewRef`);
      if (item.formalization.state !== item.formalizationStatus) {
        errors.push(
          `Incoerência em ${item.id}: formalizationStatus='${item.formalizationStatus}' difere de formalization.state='${item.formalization.state}'.`
        );
      }
      // Verify that the referenced Lean declaration symbol actually exists in the Lean file
      const leanFull = path.join(rootDir, item.formalization.file);
      if (fs.existsSync(leanFull) && item.formalization.declaration) {
        const src = fs.readFileSync(leanFull, 'utf8');
        const shortName = item.formalization.declaration.split('.').pop();
        const declRegex = new RegExp(`\\b(?:def|abbrev|theorem|lemma|structure|inductive)\\s+${shortName}\\b`);
        if (shortName && !declRegex.test(src)) {
          errors.push(
            `Declaração Lean não encontrada em ${item.id}: '${item.formalization.declaration}' ausente em ${item.formalization.file}.`
          );
        }
      }
      // Check axiom whitelist whenever axioms are listed
      for (const ax of item.formalization.axioms ?? []) {
        if (!ALLOWED_LEAN_AXIOMS.has(ax)) {
          errors.push(`Axioma não permitido em ${item.id}: '${ax}' fora da whitelist oficial.`);
        }
      }
    }

    // Strict anti-forgery gate: FORMALLY_VERIFIED requires verified Lean evidence tied to commit + semantic review
    if (item.status === 'FORMALLY_VERIFIED') {
      const commitValid =
        typeof item.formalization?.verifiedCommit === 'string' &&
        /^[0-9a-f]{7,40}$/i.test(item.formalization.verifiedCommit);
      if (
        item.formalizationStatus !== 'VERIFIED' ||
        !item.formalization ||
        item.formalization.state !== 'VERIFIED' ||
        !commitValid ||
        !item.formalization.lastCheckedAt ||
        item.formalization.semanticMatchVerified !== true ||
        item.reviewStatus !== 'APPROVED'
      ) {
        errors.push(
          `GATE VIOLADO em ${item.id}: status='FORMALLY_VERIFIED' exige formalization.state='VERIFIED', verifiedCommit (SHA), lastCheckedAt, semanticMatchVerified=true e reviewStatus='APPROVED'.`
        );
      } else {
        const leanFull = path.join(rootDir, item.formalization.file);
        if (fs.existsSync(leanFull)) {
          const src = fs.readFileSync(leanFull, 'utf8');
          if (/\b(sorry|admit|sorryAx)\b/.test(src)) {
            errors.push(
              `GATE VIOLADO em ${item.id}: arquivo formal ${item.formalization.file} contém sorry/admit/sorryAx.`
            );
          }
        }
      }
    }

    if (item.status === 'SUPERSEDED' && !item.supersededBy) {
      errors.push(`Item ${item.id} marcado como SUPERSEDED mas sem campo 'supersededBy'.`);
    }
    if (item.status === 'REFUTED' && (!item.counterexamples || item.counterexamples.length === 0)) {
      warnings.push(`Item ${item.id} está REFUTED sem contraexemplo estruturado anexado.`);
    }
  }

  // 3. Cycle detection on logical dependencies (3-color DFS)
  const WHITE = 0;
  const GRAY = 1;
  const BLACK = 2;
  const color = new Map(items.map((it) => [it.id, WHITE]));
  const stack = [];

  const dfs = (id) => {
    color.set(id, GRAY);
    stack.push(id);
    const node = byId.get(id);
    for (const dep of node?.dependencies ?? []) {
      const c = color.get(dep);
      if (c === GRAY) {
        const cycleStart = stack.indexOf(dep);
        const cyclePath = [...stack.slice(cycleStart), dep].join(' -> ');
        errors.push(`Ciclo de dependência lógica detectado: ${cyclePath}`);
      } else if (c === WHITE) {
        dfs(dep);
      }
    }
    stack.pop();
    color.set(id, BLACK);
  };

  for (const item of items) {
    if (color.get(item.id) === WHITE) dfs(item.id);
  }

  const byStatus = {};
  const byType = {};
  for (const it of items) {
    byStatus[it.status] = (byStatus[it.status] ?? 0) + 1;
    byType[it.type] = (byType[it.type] ?? 0) + 1;
  }

  return {
    ok: errors.length === 0,
    errors,
    warnings,
    stats: { total: items.length, byStatus, byType },
  };
}

// CLI execution
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const res = validateRegistry(ROOT);
  if (res.warnings.length > 0) {
    console.warn('Avisos do registro:');
    for (const w of res.warnings) console.warn(`  [WARN] ${w}`);
  }
  if (!res.ok) {
    console.error('FALHA na validação do registro científico:');
    for (const e of res.errors) console.error(`  [ERR] ${e}`);
    process.exit(1);
  }
  console.log(
    `[OK] Registro científico validado: ${res.stats.total} itens, 0 ciclos lógicos, todos os caminhos e gates íntegros.`
  );
}
