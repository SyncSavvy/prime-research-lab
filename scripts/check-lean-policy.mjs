#!/usr/bin/env node
/**
 * Prime Research Lab — Lean 4 Certification Policy Checker
 *
 * Scans the certified Lean library (`formal/PrimeLab/**`) to ensure that
 * NO `sorry`, `admit`, `sorryAx`, or custom `axiom` declarations enter the
 * certified core. Incomplete sketches must live in `formal/Sketches/` and be
 * explicitly labeled as unverified.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

function walkLeanFiles(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walkLeanFiles(full, out);
    } else if (entry.isFile() && entry.name.endsWith('.lean')) {
      out.push(full);
    }
  }
  return out;
}

function stripLeanComments(source) {
  // Remove block comments /- ... -/ and line comments -- ...
  let cleaned = source.replace(/\/-[\s\S]*?-\//g, '');
  cleaned = cleaned
    .split('\n')
    .map((line) => line.replace(/--.*$/, ''))
    .join('\n');
  return cleaned;
}

export function checkLeanPolicy(rootDir = ROOT) {
  const formalDir = path.join(rootDir, 'formal');
  const certifiedTargets = [
    path.join(formalDir, 'PrimeLab.lean'),
    ...walkLeanFiles(path.join(formalDir, 'PrimeLab')),
  ].filter((p) => fs.existsSync(p));

  const violations = [];
  const forbiddenPatterns = [
    { name: 'sorry', regex: /\bsorry\b/g },
    { name: 'admit', regex: /\badmit\b/g },
    { name: 'sorryAx', regex: /\bsorryAx\b/g },
    { name: 'custom axiom', regex: /^\s*axiom\s+/gm },
  ];

  for (const filePath of certifiedTargets) {
    const raw = fs.readFileSync(filePath, 'utf8');
    const code = stripLeanComments(raw);
    const rel = path.relative(rootDir, filePath);

    for (const rule of forbiddenPatterns) {
      if (rule.regex.test(code)) {
        violations.push(`${rel}: uso proibido de '${rule.name}' na biblioteca certificada.`);
      }
      rule.regex.lastIndex = 0;
    }
  }

  return {
    ok: violations.length === 0,
    filesChecked: certifiedTargets.length,
    violations,
  };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const res = checkLeanPolicy(ROOT);
  if (!res.ok) {
    console.error('FALHA na política de formalização Lean 4:');
    for (const v of res.violations) console.error(`  [ERR] ${v}`);
    process.exit(1);
  }
  console.log(
    `[OK] Política Lean verificada em ${res.filesChecked} arquivo(s) certificados: 0 ocorrências de sorry/admit/sorryAx/axiom.`
  );
}
