/**
 * Prime Research Lab — Antigravity Task Dispatcher CLI (Issue #21)
 *
 * Usage:
 *   npm run dispatch -- --mode=AUTO              (dry-run by default)
 *   npm run dispatch -- --mode=ENG               (only ENG tasks)
 *   npm run dispatch -- --mode=SCI               (only SCI tasks)
 *   npm run dispatch -- --mode=PUB               (only PUB tasks)
 *   npm run dispatch -- --mode=AUTO --prioritize-issues=18,19,20 --execute-local
 */

import { runDispatcher } from './index';
import type { DispatchMode, TaskTrack } from './types';

function getFlagValue(args: string[], name: string): string | undefined {
  const prefix = `--${name}=`;
  const eq = args.find((a) => a.startsWith(prefix));
  if (eq) return eq.slice(prefix.length);
  const idx = args.indexOf(`--${name}`);
  if (idx !== -1 && idx + 1 < args.length && !args[idx + 1].startsWith('--')) {
    return args[idx + 1];
  }
  return undefined;
}

async function main() {
  const args = process.argv.slice(2);
  const rawMode = (getFlagValue(args, 'mode') ?? 'AUTO')
    .toUpperCase()
    .replace(/^ENG[\/+,]PUB$/, 'ENG_PUB');
  if (!['SCI', 'ENG', 'PUB', 'ENG_PUB', 'AUTO'].includes(rawMode)) {
    console.error(`Modo inválido: '${rawMode}'. Use SCI, ENG, PUB, ENG_PUB ou AUTO.`);
    process.exit(1);
  }
  const mode = rawMode as DispatchMode;
  const executeLocal = args.includes('--execute-local');
  const dryRun = !executeLocal || args.includes('--dry-run');
  const asJson = args.includes('--json');

  const sourceArg = getFlagValue(args, 'source') as 'github' | 'local' | 'file' | undefined;
  const inputFilePath = getFlagValue(args, 'input');
  const statePath = getFlagValue(args, 'state');
  const maxSteps = Number(getFlagValue(args, 'max-steps') ?? 12);
  const maxMinutes = Number(getFlagValue(args, 'max-minutes') ?? 30);
  const preferTrackRaw = getFlagValue(args, 'prefer-track')?.toUpperCase();
  const preferTrack =
    preferTrackRaw && ['SCI', 'ENG', 'PUB', 'OPS'].includes(preferTrackRaw)
      ? (preferTrackRaw as TaskTrack)
      : undefined;

  const prioritizeRaw = getFlagValue(args, 'prioritize-issues');
  const prioritizeIssues = prioritizeRaw
    ? prioritizeRaw
        .split(',')
        .map((s) => Number(s.trim()))
        .filter((n) => Number.isInteger(n) && n > 0)
    : [];

  const recoverArg = getFlagValue(args, 'recover') as 'resume' | 'requeue' | undefined;

  const result = await runDispatcher({
    mode,
    dryRun,
    source: sourceArg ?? 'github',
    inputFilePath,
    statePath,
    prioritizeIssues,
    preferTrack,
    maxSteps,
    maxMinutes,
    recoverAction: recoverArg,
    allowPaidApi: args.includes('--allow-paid-api'),
    bypassHumanReview: args.includes('--bypass-human-review'),
    autoApproveProof: args.includes('--auto-approve-proof'),
    enableScheduler: args.includes('--enable-scheduler'),
  });

  if (asJson) {
    console.log(JSON.stringify(result, null, 2));
    return;
  }

  const { plan, queueSource, warning, recoveredCheckpoint } = result;
  console.log('=== Prime Research Lab — Antigravity Task Dispatcher (Issue #21) ===');
  console.log(
    `Run: ${plan.runId} | Mode: ${plan.mode} | DryRun: ${plan.dryRun} | Source: ${queueSource} | Budget: 1 task, ${plan.budget.maxSteps} steps, ${plan.budget.maxMinutes} min`
  );
  if (warning) console.log(`[WARN] ${warning}`);
  if (recoveredCheckpoint) {
    console.log('[RECOVERY] Checkpoint anterior detectado e recuperado.');
  }
  console.log(
    `Alternância SCI/ENG: ${plan.alternationApplied ? 'aplicada' : 'não necessária'} (última faixa: ${plan.lastExecutedTrackBefore ?? 'nenhuma'})`
  );

  if (plan.selected) {
    console.log('\n[TAREFA SELECIONADA — 1 UNIDADE POR CICLO]');
    console.log(`  ID:        ${plan.selected.id}`);
    console.log(`  Faixa:     [${plan.selected.track}] | Prioridade: ${plan.selected.priority} | Estado: ${plan.selected.state}`);
    console.log(`  Título:    ${plan.selected.title}`);
    if (plan.selected.url) console.log(`  URL:       ${plan.selected.url}`);
    console.log(`  Branch:    ${plan.suggestedBranch}`);
    console.log('\n[PLANO CURTO DO CICLO]');
    for (const s of plan.stepsChecklist) console.log(`  ${s}`);
  } else {
    console.log('\n[NENHUMA TAREFA ELEGÍVEL]');
    console.log('  Nenhuma tarefa no estado ready atende aos filtros e dependências do modo selecionado.');
  }

  if (plan.skipped.length > 0) {
    console.log(`\n[TAREFAS IGNORADAS / BLOQUEADAS / EM REVISÃO (${plan.skipped.length})]`);
    for (const sk of plan.skipped) {
      console.log(`  - ${sk.taskId} [${sk.track}/${sk.priority}]: ${sk.reason}`);
    }
  }
}

main().catch((err) => {
  console.error(`[DISPATCHER ERROR] ${err instanceof Error ? err.message : String(err)}`);
  process.exit(1);
});
