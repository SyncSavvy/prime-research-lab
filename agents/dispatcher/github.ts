/**
 * Prime Research Lab — Read-Only GitHub Operational Queue Loader (Issue #21)
 *
 * Fetches open GitHub Issues and open Pull Requests (with touched files) from the
 * public repository SyncSavvy/prime-research-lab without requiring any secret token.
 */

import type { OpenPrSummary, RawGitHubIssue } from './types';

export interface GitHubQueueSnapshot {
  source: 'github-live' | 'fallback-empty';
  fetchedAt: string;
  issues: RawGitHubIssue[];
  openPrs: OpenPrSummary[];
  warning?: string;
}

const DEFAULT_REPO = 'SyncSavvy/prime-research-lab';

function extractIssueRefsFromText(text = ''): number[] {
  const nums = new Set<number>();
  const re = /#(\d+)\b/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text)) !== null) {
    const n = Number(m[1]);
    if (Number.isInteger(n) && n > 0) nums.add(n);
  }
  return [...nums].sort((a, b) => a - b);
}

export async function fetchGitHubOperationalQueue(
  repo = DEFAULT_REPO,
  opts: { includePrFiles?: boolean; timeoutMs?: number } = {}
): Promise<GitHubQueueSnapshot> {
  const { includePrFiles = true, timeoutMs = 10000 } = opts;
  const headers: Record<string, string> = {
    'User-Agent': 'prime-research-lab-dispatcher',
    Accept: 'application/vnd.github+json',
  };

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const [issuesRes, prsRes] = await Promise.all([
      fetch(`https://api.github.com/repos/${repo}/issues?state=open&per_page=50`, {
        headers,
        signal: controller.signal,
      }),
      fetch(`https://api.github.com/repos/${repo}/pulls?state=open&per_page=30`, {
        headers,
        signal: controller.signal,
      }),
    ]);

    if (!issuesRes.ok || !prsRes.ok) {
      return {
        source: 'fallback-empty',
        fetchedAt: new Date().toISOString(),
        issues: [],
        openPrs: [],
        warning: `GitHub API retornou HTTP ${issuesRes.status}/${prsRes.status}; usando fila local de contingência.`,
      };
    }

    const rawIssues = (await issuesRes.json()) as RawGitHubIssue[];
    const pureIssues = rawIssues.filter((it) => !it.pull_request);

    const rawPrs = (await prsRes.json()) as Array<{
      number: number;
      title: string;
      body?: string | null;
      state: 'open' | 'closed';
      head?: { ref?: string };
    }>;

    const openPrs: OpenPrSummary[] = [];
    for (const pr of rawPrs) {
      let touchedFiles: string[] = [];
      if (includePrFiles) {
        try {
          const filesRes = await fetch(
            `https://api.github.com/repos/${repo}/pulls/${pr.number}/files?per_page=50`,
            { headers, signal: controller.signal }
          );
          if (filesRes.ok) {
            const filesJson = (await filesRes.json()) as Array<{ filename: string }>;
            touchedFiles = filesJson.map((f) => f.filename);
          }
        } catch {
          // Non-fatal: continue without file list if rate-limited
        }
      }
      openPrs.push({
        number: pr.number,
        title: pr.title,
        headRef: pr.head?.ref ?? '',
        state: pr.state,
        linkedIssues: extractIssueRefsFromText(`${pr.title}\n${pr.body ?? ''}`),
        touchedFiles,
      });
    }

    return {
      source: 'github-live',
      fetchedAt: new Date().toISOString(),
      issues: pureIssues,
      openPrs,
    };
  } catch (err) {
    return {
      source: 'fallback-empty',
      fetchedAt: new Date().toISOString(),
      issues: [],
      openPrs: [],
      warning: `Falha ao consultar GitHub API (${err instanceof Error ? err.message : String(err)}); usando fallback seguro.`,
    };
  } finally {
    clearTimeout(timer);
  }
}
