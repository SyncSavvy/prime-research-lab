import fs from 'node:fs';
import path from 'node:path';
import type { RegistryItem } from '../../src/lib/registry';
import type { AgentRole, MathematicalTaskContext } from './types';

const MAX_EXCERPT_CHARS = 1800;

function readBoundedExcerpt(rootDir: string, relPath: string | null | undefined, maxChars = MAX_EXCERPT_CHARS): string | null {
  if (!relPath) return null;
  const fullPath = path.resolve(rootDir, relPath);
  if (!fs.existsSync(fullPath) || !fs.statSync(fullPath).isFile()) return null;
  const raw = fs.readFileSync(fullPath, 'utf8').trim();
  if (raw.length <= maxChars) return raw;
  return `${raw.slice(0, maxChars)}\n... [trecho truncado em ${maxChars} caracteres; consulte ${relPath}]`;
}

/**
 * Loads the repository role contract prompt from `agents/prompts/<role>.md`.
 */
export function loadRolePrompt(role: AgentRole, rootDir = process.cwd()): string {
  const promptPath = path.join(rootDir, 'agents', 'prompts', `${role}.md`);
  if (!fs.existsSync(promptPath)) {
    return `Papel '${role}' do Prime Research Lab (contrato padrão).`;
  }
  return fs.readFileSync(promptPath, 'utf8').trim();
}

/**
 * Builds rich, structured mathematical context for a scientific task from the
 * canonical registry, prior proof documents, Lean formalization files, logical
 * dependencies, counterexamples, and bibliographic references.
 */
export function buildMathematicalContext(
  item: RegistryItem,
  byId: Map<string, RegistryItem>,
  rootDir = process.cwd()
): MathematicalTaskContext {
  const dependencies = item.dependencies.map((depId) => {
    const dep = byId.get(depId);
    if (!dep) {
      return {
        id: depId,
        type: 'unknown',
        title: '(não encontrado no registro)',
        status: 'BLOCKED',
        formalizationStatus: 'NOT_APPLICABLE',
        statement: '',
        formalDeclaration: null,
      };
    }
    return {
      id: dep.id,
      type: dep.type,
      title: dep.title,
      status: dep.status,
      formalizationStatus: dep.formalizationStatus,
      statement: dep.statement,
      formalDeclaration: dep.formalization?.declaration ?? null,
    };
  });

  const thematicLinks = (item.thematicLinks ?? []).map((linkId) => {
    const linked = byId.get(linkId);
    return {
      id: linkId,
      title: linked?.title ?? '(não encontrado)',
      status: linked?.status ?? 'OPEN',
    };
  });

  const proofSourcePath = item.proofPath ?? item.docPath ?? null;
  const priorProofExcerpt = readBoundedExcerpt(rootDir, proofSourcePath);
  const formalCodeExcerpt = item.formalization?.file
    ? readBoundedExcerpt(rootDir, item.formalization.file)
    : null;
  const reviewExcerpt = item.formalization?.semanticReviewRef
    ? readBoundedExcerpt(rootDir, item.formalization.semanticReviewRef, 1200)
    : null;

  return {
    itemId: item.id,
    type: item.type,
    title: item.title,
    domain: item.domain,
    status: item.status,
    formalizationStatus: item.formalizationStatus,
    reviewStatus: item.reviewStatus,
    originalityAssessment: item.originalityAssessment,
    statement: item.statement,
    assumptions: [...item.assumptions],
    sourceRefs: [...item.sourceRefs],
    nextSteps: [...item.nextSteps],
    counterexamples: (item.counterexamples ?? []).map((ce) => ({
      summary: ce.summary,
      witness: ce.witness,
      recordPath: ce.recordPath ?? null,
    })),
    dependencies,
    thematicLinks,
    proofPath: proofSourcePath,
    priorProofExcerpt,
    formalization: item.formalization
      ? {
          file: item.formalization.file,
          declaration: item.formalization.declaration,
          state: item.formalization.state,
          axioms: [...item.formalization.axioms],
          notes: item.formalization.notes ?? null,
        }
      : null,
    formalCodeExcerpt,
    reviewExcerpt,
  };
}

/**
 * Formats a `MathematicalTaskContext` into a clear, structured prompt payload
 * ready to be supplied to an AI agent role.
 */
export function formatMathematicalPrompt(
  taskId: string,
  role: Exclude<AgentRole, 'orchestrator'>,
  reason: string,
  dependencyNote: string,
  ctx?: MathematicalTaskContext
): string {
  const lines: string[] = [
    `# Tarefa ${taskId} — Papel: ${role}`,
    `Objetivo: ${reason}`,
    `Estado de Dependências: ${dependencyNote}`,
  ];

  if (!ctx) return lines.join('\n');

  lines.push(
    '',
    `## Item Canônico: ${ctx.itemId} (${ctx.type}) — ${ctx.title}`,
    `Domínio: ${ctx.domain} | Status: ${ctx.status} | Formalização: ${ctx.formalizationStatus} | Revisão: ${ctx.reviewStatus} | Originalidade: ${ctx.originalityAssessment}`,
    '',
    '### Enunciado Matemático',
    ctx.statement
  );

  if (ctx.assumptions.length > 0) {
    lines.push('', '### Hipóteses e Domínio');
    for (const a of ctx.assumptions) lines.push(`- ${a}`);
  }

  if (ctx.dependencies.length > 0) {
    lines.push('', '### Dependências Lógicas Diretas');
    for (const d of ctx.dependencies) {
      const leanTag = d.formalDeclaration ? ` | Lean: ${d.formalDeclaration}` : '';
      lines.push(`- **${d.id}** (${d.type}, ${d.status} / formal: ${d.formalizationStatus}${leanTag}): ${d.title}`);
      if (d.statement) lines.push(`  Enunciado: ${d.statement}`);
    }
  }

  if (ctx.thematicLinks.length > 0) {
    lines.push('', '### Ligações Temáticas Relacionadas');
    for (const l of ctx.thematicLinks) {
      lines.push(`- ${l.id} (${l.status}): ${l.title}`);
    }
  }

  if (ctx.counterexamples.length > 0) {
    lines.push('', '### Contraexemplos e Casos de Fronteira Registrados');
    for (const ce of ctx.counterexamples) {
      lines.push(`- ${ce.summary} | Testemunha: ${ce.witness}${ce.recordPath ? ` (${ce.recordPath})` : ''}`);
    }
  }

  if (ctx.sourceRefs.length > 0) {
    lines.push('', '### Referências e Fontes');
    for (const ref of ctx.sourceRefs) lines.push(`- ${ref}`);
  }

  if (ctx.nextSteps.length > 0) {
    lines.push('', '### Próximos Passos Registrados');
    for (const step of ctx.nextSteps) lines.push(`- ${step}`);
  }

  if (ctx.priorProofExcerpt) {
    lines.push('', `### Demonstração / Documentação Anterior (${ctx.proofPath})`, ctx.priorProofExcerpt);
  }

  if (ctx.formalization) {
    lines.push(
      '',
      `### Formalização Lean Existente (${ctx.formalization.file} :: ${ctx.formalization.declaration})`,
      `Estado: ${ctx.formalization.state} | Axiomas: ${ctx.formalization.axioms.join(', ') || '(não auditados)'}`,
      ...(ctx.formalization.notes ? [`Notas: ${ctx.formalization.notes}`] : [])
    );
    if (ctx.formalCodeExcerpt) {
      lines.push('```lean', ctx.formalCodeExcerpt, '```');
    }
  }

  if (ctx.reviewExcerpt) {
    lines.push('', '### Revisão Independente Anterior', ctx.reviewExcerpt);
  }

  return lines.join('\n');
}
