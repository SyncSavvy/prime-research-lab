/**
 * Prime Research Lab — Issue Classifier, Deduplicator & Conflict Detector (Issue #21)
 *
 * Classifies GitHub Issues into operational tracks ([SCI], [ENG], [PUB], [OPS]),
 * priorities (P0-P3), and operational states (ready/in-progress/blocked/review/done),
 * deduplicates against active PRs/duplicates, and detects concurrent file overlaps.
 */

import type {
  OpenPrSummary,
  OperationalState,
  OperationalTask,
  RawGitHubIssue,
  TaskPriority,
  TaskTrack,
} from './types';

function normalizeLabels(labels: RawGitHubIssue['labels']): string[] {
  if (!labels) return [];
  return labels
    .map((l) => (typeof l === 'string' ? l : l?.name ?? ''))
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
}

/**
 * Classifies an issue into SCI, ENG, PUB, or OPS.
 * Priority of signals:
 *  1. Explicit title prefix: [SCI], [ENG], [PUB], [OPS]
 *  2. Explicit track label: track:sci / sci, track:eng / eng, track:pub / pub, track:ops / ops
 *  3. Conventional / semantic domain cues (e.g. Issue #15 ChatGPT/INV/QST -> SCI,
 *     Issue #16 feat(publisher)/catálogo -> PUB, bug/UI -> ENG, dispatcher/ops -> OPS)
 */
export function classifyIssueTrack(title: string, body = '', labels: string[] = []): TaskTrack {
  const prefixMatch = title.match(/^\s*\[(SCI|ENG|PUB|OPS)\]/i);
  if (prefixMatch) {
    return prefixMatch[1].toUpperCase() as TaskTrack;
  }

  const labelSet = new Set(labels.map((l) => l.toLowerCase()));
  if (labelSet.has('sci') || labelSet.has('track:sci')) return 'SCI';
  if (labelSet.has('eng') || labelSet.has('track:eng')) return 'ENG';
  if (labelSet.has('pub') || labelSet.has('track:pub')) return 'PUB';
  if (labelSet.has('ops') || labelSet.has('track:ops')) return 'OPS';

  const combined = `${title}\n${body}`.toLowerCase();

  // Explicit publisher / human-facing catalog / diary cues (e.g. Issue #16)
  if (
    /feat\(publisher\)|cat[aá]logo|di[aá]rio cient[ií]fico|resumo humano|\bpub\b/.test(title.toLowerCase())
  ) {
    return 'PUB';
  }

  // Scientific research / ChatGPT ingestion / Lean / Registry ID cues (e.g. Issue #15, #8)
  if (
    /\[chatgpt\]|\b(inv|thm|lem|def|con|qst|exp)-\d{4}\b|teoria dos|espectro|momentos geom[eé]tricos|lean\s*4/.test(
      combined
    )
  ) {
    return 'SCI';
  }

  // Operational / governance / dispatcher cues (e.g. Issue #21)
  if (/dispatcher|governan[cç]a|protocolo|workflow|scheduler/.test(title.toLowerCase())) {
    return 'OPS';
  }

  // Engineering / UI / bug / visualization cues (e.g. Issues #18, #19, #20)
  if (
    labelSet.has('bug') ||
    /overflow|grafo|visualiza|ui\b|css|layout|eixos primos|zoom|pan|responsiv|infra/.test(combined)
  ) {
    return 'ENG';
  }

  return 'SCI';
}

export function parsePriority(title: string, labels: string[] = []): TaskPriority {
  const titleMatch = title.match(/\[(P[0-3])\]/i);
  if (titleMatch) {
    return titleMatch[1].toUpperCase() as TaskPriority;
  }
  for (const lbl of labels) {
    const m = lbl.match(/^(?:priority[:/-])?(p[0-3])$/i);
    if (m) return m[1].toUpperCase() as TaskPriority;
  }
  return 'P2';
}

export function parseOperationalState(
  issueState: 'open' | 'closed',
  labels: string[] = [],
  hasOpenLinkedPr = false,
  blockedReason?: string
): OperationalState {
  if (issueState === 'closed') return 'done';
  if (blockedReason) return 'blocked';

  const labelSet = new Set(labels.map((l) => l.toLowerCase()));
  if (labelSet.has('done') || labelSet.has('status:done')) return 'done';
  if (labelSet.has('blocked') || labelSet.has('status:blocked')) return 'blocked';
  if (labelSet.has('review') || labelSet.has('in-review') || labelSet.has('status:review')) return 'review';
  if (labelSet.has('in-progress') || labelSet.has('status:in-progress')) return 'in-progress';
  if (hasOpenLinkedPr) return 'review';
  return 'ready';
}

export function extractIssueDependencies(body = ''): number[] {
  const deps = new Set<number>();
  const regex = /(?:depends\s+on|depende\s+de|blocked\s+by|bloqueada\s+por|ap[oó]s)\s+#(\d+)/gi;
  let m: RegExpExecArray | null;
  while ((m = regex.exec(body)) !== null) {
    const n = Number(m[1]);
    if (Number.isInteger(n) && n > 0) deps.add(n);
  }
  return [...deps].sort((a, b) => a - b);
}

export function extractRegistryDependencies(body = ''): string[] {
  const deps = new Set<string>();
  const regex = /(?:depends\s+on|depende\s+de|requer)\s+((?:DEF|THM|LEM|CON|QST|OPN|INV|EXP)-\d{4})/gi;
  let m: RegExpExecArray | null;
  while ((m = regex.exec(body)) !== null) {
    deps.add(m[1].toUpperCase());
  }
  return [...deps].sort();
}

export function extractAffectedPaths(title: string, body = ''): string[] {
  const paths = new Set<string>();
  // Explicit backtick paths in body
  const pathRegex = /`((?:src|agents|formal|research|papers|scripts|tests|\.github)\/[A-Za-z0-9._/-]+)`/g;
  let m: RegExpExecArray | null;
  while ((m = pathRegex.exec(body)) !== null) {
    paths.add(m[1]);
  }
  // Heuristic known UI targets for ENG issues when not explicitly listed in backticks
  const combined = `${title}\n${body}`.toLowerCase();
  if (/cards de investiga|overflow/.test(combined)) {
    paths.add('src/styles/custom.css');
    paths.add('src/content/docs/investigations/index.mdx');
  }
  if (/grafo de depend/.test(combined)) {
    paths.add('src/components/research/DependencyGraph.tsx');
  }
  if (/eixos primos|explora[cç][aã]o interativa a\/b/.test(combined)) {
    paths.add('src/components/visualizations/MultiplicativeSpace.tsx');
  }
  if (/cat[aá]logo/.test(combined)) {
    paths.add('src/content/docs/investigations/index.mdx');
  }
  return [...paths].sort();
}

/**
 * Finds open PRs that already reference or implement a given issue number.
 */
export function findLinkedOpenPrs(issueNumber: number, openPrs: OpenPrSummary[], issueTitle = ''): number[] {
  const linked = new Set<number>();
  const normTitle = normalizeKey(issueTitle);
  for (const pr of openPrs) {
    if (pr.state !== 'open') continue;
    if (pr.linkedIssues?.includes(issueNumber)) {
      linked.add(pr.number);
      continue;
    }
    const prRefRegex = new RegExp(`#${issueNumber}\\b`);
    if (prRefRegex.test(pr.title)) {
      linked.add(pr.number);
      continue;
    }
    // Check strong normalized title overlap (e.g. Issue #16 catalog <-> PR #17 catalog)
    if (normTitle.length >= 16) {
      const prNorm = normalizeKey(pr.title);
      if (
        (normTitle.includes('catalogo') && prNorm.includes('catalogo')) ||
        (normTitle.includes('diario cientifico') && prNorm.includes('scientific diary'))
      ) {
        linked.add(pr.number);
      }
    }
  }
  return [...linked].sort((a, b) => a - b);
}

export function normalizeKey(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\[[^\]]+\]/g, ' ')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

export function classifyGitHubIssue(
  issue: RawGitHubIssue,
  openPrs: OpenPrSummary[] = [],
  blockedReasons: Record<string, string> = {}
): OperationalTask {
  const labels = normalizeLabels(issue.labels);
  const body = issue.body ?? '';
  const track = classifyIssueTrack(issue.title, body, labels);
  const priority = parsePriority(issue.title, labels);
  const taskId = `ISSUE-${issue.number}`;
  const linkedPrNumbers = findLinkedOpenPrs(issue.number, openPrs, issue.title);
  const blockedReason = blockedReasons[taskId];
  const state = parseOperationalState(issue.state, labels, linkedPrNumbers.length > 0, blockedReason);

  return {
    id: taskId,
    issueNumber: issue.number,
    title: issue.title,
    track,
    priority,
    state,
    url: issue.html_url,
    labels,
    dependsOnIssues: extractIssueDependencies(body),
    dependsOnRegistryIds: extractRegistryDependencies(body),
    affectedPaths: extractAffectedPaths(issue.title, body),
    linkedPrNumbers,
    blockedReason,
    source: 'github-issue',
  };
}

/**
 * Deduplicates operational tasks by issueNumber and normalized title key,
 * keeping the earliest / highest-priority canonical task.
 */
export function deduplicateTasks(tasks: OperationalTask[]): {
  unique: OperationalTask[];
  duplicatesRemoved: Array<{ droppedId: string; keptId: string; reason: string }>;
} {
  const byIssue = new Map<number, OperationalTask>();
  const byKey = new Map<string, OperationalTask>();
  const unique: OperationalTask[] = [];
  const duplicatesRemoved: Array<{ droppedId: string; keptId: string; reason: string }> = [];

  for (const task of tasks) {
    if (task.issueNumber !== undefined && byIssue.has(task.issueNumber)) {
      const kept = byIssue.get(task.issueNumber)!;
      duplicatesRemoved.push({
        droppedId: task.id,
        keptId: kept.id,
        reason: `Issue duplicada #${task.issueNumber}`,
      });
      continue;
    }

    const key = normalizeKey(task.title);
    if (key.length >= 10 && byKey.has(key)) {
      const kept = byKey.get(key)!;
      duplicatesRemoved.push({
        droppedId: task.id,
        keptId: kept.id,
        reason: `Título equivalente a ${kept.id}`,
      });
      continue;
    }

    unique.push(task);
    if (task.issueNumber !== undefined) byIssue.set(task.issueNumber, task);
    if (key.length >= 10) byKey.set(key, task);
  }

  return { unique, duplicatesRemoved };
}

/**
 * Detects if a candidate task touches files already modified by an unrelated open PR,
 * enforcing Issue #21 rule: "Não executar PRs concorrentes no mesmo arquivo sem coordenação."
 */
export function detectConcurrentFileConflicts(
  task: OperationalTask,
  openPrs: OpenPrSummary[]
): { conflict: boolean; conflictingPrs: number[]; conflictingFiles: string[] } {
  if (task.affectedPaths.length === 0) {
    return { conflict: false, conflictingPrs: [], conflictingFiles: [] };
  }

  const taskFiles = new Set(task.affectedPaths);
  const conflictingPrs = new Set<number>();
  const conflictingFiles = new Set<string>();

  for (const pr of openPrs) {
    if (pr.state !== 'open') continue;
    // If this PR IS for this issue, it's not an unrelated conflict (already handled by linkedPrNumbers)
    if (task.issueNumber !== undefined && pr.linkedIssues?.includes(task.issueNumber)) {
      continue;
    }
    for (const f of pr.touchedFiles ?? []) {
      if (taskFiles.has(f)) {
        conflictingPrs.add(pr.number);
        conflictingFiles.add(f);
      }
    }
  }

  return {
    conflict: conflictingPrs.size > 0,
    conflictingPrs: [...conflictingPrs].sort((a, b) => a - b),
    conflictingFiles: [...conflictingFiles].sort(),
  };
}
