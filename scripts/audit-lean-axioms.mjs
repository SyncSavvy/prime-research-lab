#!/usr/bin/env node
/**
 * Prime Research Lab — Automated Lean 4 Transitive Axiom Auditor
 *
 * Runs `lake env lean PrimeLab/AuditAxioms.lean` inside `formal/` when `lake` is available,
 * parses every `#print axioms` output line, and enforces the strict whitelist:
 *   ALLOWED_AXIOMS = ['propext', 'Classical.choice', 'Quot.sound']
 *
 * Blocks `sorryAx`, `Lean.ofReduceBool`, `Lean.trustCompiler`, and any custom axiom.
 * NEVER simulates a passing Lean verification when `lake` is unavailable.
 */

import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

export const ALLOWED_LEAN_AXIOMS = new Set(['propext', 'Classical.choice', 'Quot.sound']);

/**
 * Parses stdout of `lean PrimeLab/AuditAxioms.lean` containing `#print axioms` lines.
 */
export function parsePrintAxiomsOutput(rawOutput) {
  const declarations = [];
  const violations = [];

  // Collapse multi-line wrapped axiom lists (`'Foo' depends on axioms: [propext,\n Classical.choice,\n Quot.sound]`)
  // so long declaration names can never bypass the transitive axiom whitelist.
  const normalized = rawOutput.replace(
    /depends on axioms:\s*\[([\s\S]*?)\]/g,
    (_m, inner) => `depends on axioms: [${inner.replace(/\s+/g, ' ').trim()}]`
  );

  for (const line of normalized.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed) continue;

    // Pattern 1: `'Foo.bar' does not depend on any axioms`
    const noneMatch = trimmed.match(/^'([^']+)'\s+does not depend on any axioms\.?$/);
    if (noneMatch) {
      declarations.push({ declaration: noneMatch[1], axioms: [], ok: true });
      continue;
    }

    // Pattern 2: `'Foo.bar' depends on axioms: [propext, Classical.choice, Quot.sound]`
    const depMatch = trimmed.match(/^'([^']+)'\s+depends on axioms:\s*\[([^\]]*)\]$/);
    if (depMatch) {
      const decl = depMatch[1];
      const axioms = depMatch[2]
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      const forbidden = axioms.filter((ax) => !ALLOWED_LEAN_AXIOMS.has(ax));
      const ok = forbidden.length === 0;
      declarations.push({ declaration: decl, axioms, ok });
      if (!ok) {
        violations.push(`${decl}: axioma(s) proibido(s) detectado(s): ${forbidden.join(', ')}`);
      }
    }
  }

  return {
    ok: declarations.length > 0 && violations.length === 0,
    declarations,
    violations,
  };
}

export function runAxiomAudit(rootDir = ROOT) {
  const formalDir = path.join(rootDir, 'formal');
  const auditFile = path.join(formalDir, 'PrimeLab', 'AuditAxioms.lean');

  if (!fs.existsSync(auditFile)) {
    return { status: 'FAILED', ok: false, reason: `Arquivo ausente: ${auditFile}`, declarations: [], violations: [] };
  }

  const which = spawnSync('lake', ['--version'], { cwd: formalDir, encoding: 'utf8' });
  if (which.error || which.status !== 0) {
    return {
      status: 'NOT_EXECUTED_NO_LAKE',
      ok: false,
      reason: 'Toolchain Lean 4 (`lake`) não disponível neste ambiente; nenhuma verificação foi simulada.',
      declarations: [],
      violations: [],
    };
  }

  const commitRes = spawnSync('git', ['rev-parse', 'HEAD'], { cwd: rootDir, encoding: 'utf8' });
  const commit = commitRes.status === 0 ? commitRes.stdout.trim() : null;

  const leanRun = spawnSync('lake', ['env', 'lean', 'PrimeLab/AuditAxioms.lean'], {
    cwd: formalDir,
    encoding: 'utf8',
    maxBuffer: 10 * 1024 * 1024,
  });

  const combined = `${leanRun.stdout ?? ''}\n${leanRun.stderr ?? ''}`;
  if (leanRun.status !== 0) {
    return {
      status: 'FAILED',
      ok: false,
      commit,
      reason: `lake env lean retornou código ${leanRun.status}`,
      rawOutput: combined,
      declarations: [],
      violations: ['Falha na execução de PrimeLab/AuditAxioms.lean'],
    };
  }

  const parsed = parsePrintAxiomsOutput(combined);
  return {
    status: parsed.ok ? 'PASSED' : 'FAILED',
    ok: parsed.ok,
    commit,
    checkedAt: new Date().toISOString(),
    allowedAxioms: Array.from(ALLOWED_LEAN_AXIOMS),
    declarations: parsed.declarations,
    violations: parsed.violations,
  };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const outIdx = args.indexOf('--out');
  const outFile = outIdx !== -1 ? args[outIdx + 1] : null;
  const allowMissing = args.includes('--allow-missing-lake');

  const res = runAxiomAudit(ROOT);
  if (outFile) {
    fs.writeFileSync(path.resolve(ROOT, outFile), JSON.stringify(res, null, 2) + '\n', 'utf8');
  }

  if (res.status === 'NOT_EXECUTED_NO_LAKE') {
    console.warn(`[NOT_EXECUTED] ${res.reason}`);
    process.exit(allowMissing ? 0 : 2);
  }
  if (!res.ok) {
    console.error(`[FAIL] Auditoria de axiomas Lean falhou: ${res.reason ?? ''}`);
    for (const v of res.violations) console.error(`  [ERR] ${v}`);
    process.exit(1);
  }
  console.log(
    `[OK] Auditoria de axiomas Lean aprovada (${res.declarations.length} declarações verificadas no commit ${res.commit ?? 'N/A'}).`
  );
}
