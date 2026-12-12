#!/usr/bin/env node
/**
 * Prime Research Lab — Safe ChatGPT Contribution Ingestion Helper
 *
 * Usage:
 *   npm run ingest:chatgpt -- --title "Título da contribuição" --source "ChatGPT via Mateus" --file ./nota.txt
 *
 * Archives the contribution in `research/inbox/<YYYY-MM-DD>-INB-XXXX.md` with
 * standardized scientific metadata and reminds the reviewer that AI-generated
 * contributions are hypotheses until critically verified.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const INBOX_DIR = path.join(ROOT, 'research', 'inbox');

function parseArgs(argv) {
  const out = { title: '', source: 'ChatGPT via Mateus', ref: 'N/A', file: '', text: '' };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--title') out.title = argv[++i] ?? '';
    else if (a === '--source') out.source = argv[++i] ?? out.source;
    else if (a === '--ref') out.ref = argv[++i] ?? out.ref;
    else if (a === '--file') out.file = argv[++i] ?? '';
    else if (a === '--text') out.text = argv[++i] ?? '';
  }
  return out;
}

function nextInboxId() {
  fs.mkdirSync(INBOX_DIR, { recursive: true });
  const files = fs.readdirSync(INBOX_DIR);
  let maxNum = 0;
  for (const f of files) {
    const m = f.match(/INB-(\d{4})/);
    if (m) maxNum = Math.max(maxNum, Number(m[1]));
  }
  return `INB-${String(maxNum + 1).padStart(4, '0')}`;
}

const args = parseArgs(process.argv.slice(2));
if (!args.title) {
  console.log(
    'Uso: npm run ingest:chatgpt -- --title "Título" [--source "ChatGPT via Mateus"] [--ref "link/nota"] [--file caminho.md | --text "texto"]'
  );
  process.exit(0);
}

const body = args.file ? fs.readFileSync(path.resolve(args.file), 'utf8') : args.text || '(Cole aqui o enunciado matemático recebido — sem dados pessoais ou segredos.)';
const dateStr = new Date().toISOString().slice(0, 10);
const id = nextInboxId();
const outPath = path.join(INBOX_DIR, `${dateStr}-${id}.md`);

const content = `---
id: ${id}
date: ${dateStr}
origin: "${args.source}"
title: "${args.title}"
linkedIds: []
externalRef: "${args.ref}"
reviewStatus: PENDING
---

# ${id}: ${args.title}

> **Aviso de rigor científico:** Contribuições encaminhadas do ChatGPT são registradas como **hipóteses / propostas em investigação**, nunca como resultados automaticamente comprovados.

## Material Recebido

${body.trim()}

## Triagem Científica Obrigatória

- [ ] Extrair unidades atômicas (definições, lemas, teoremas, conjecturas, experimentos)
- [ ] Deduplicar por conteúdo e dependências contra \`research/registry.json\`
- [ ] Verificar domínio, quantificadores e casos de fronteira ($n = 1$, quadrados, primos)
- [ ] Buscar contraexemplos computacionais (Experimentalist)
- [ ] Avaliar literatura anterior e originalidade (\`conhecido | derivado | reformulacao | potencialmente_novo | nao_avaliado\`)
- [ ] Planejar formalização em Lean 4 quando viável (Formalizer)
`;

fs.writeFileSync(outPath, content, 'utf8');
console.log(`[OK] Contribuição arquivada em ${path.relative(ROOT, outPath)}`);
