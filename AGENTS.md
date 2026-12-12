# AGENTS.md — Protocolo Operacional do Prime Research Lab

Este arquivo complementa o protocolo permanente em `prompt.txt` e define as regras obrigatórias para qualquer inteligência artificial (Antigravity, agentes internos ou colaboradores) atuando neste repositório (`SyncSavvy/prime-research-lab`).

## 1. Ritual de Abertura Obrigatório

Antes de editar qualquer arquivo:
1. Confirme o repositório (`SyncSavvy/prime-research-lab`), a branch atual e o estado do Git (`git status`, `git log -n 5`). Nunca trabalhe diretamente na `main` após a inicialização; use branches `research/<id>-<slug>` ou `feat/<slug>`.
2. Leia `prompt.txt`, este `AGENTS.md`, `CONTEXT.md`, `STATE.json`, `ROADMAP.md`, `DECISIONS.md` e `research/registry.json`.
3. Inspecione `research/inbox/`, `research/pending/queue.md` e a sessão mais recente em `research/sessions/`.
4. Verifique se existe `AGENTS.md` específico no subdiretório alvo (ex.: `formal/AGENTS.md`).

## 2. Separação de Papéis e Governança Científica

- **Orchestrator** (`agents/orchestrator/`): prioriza fila de tarefas respeitando o DAG de dependências e limites de segurança (`--dry-run` por padrão).
- **Researcher** (`agents/researcher/`): propõe demonstrações, lemas e conjecturas. **Proibido autoaprovar.**
- **Experimentalist** (`agents/experimentalist/`): executa verificações exatas em `experiments/` e busca contraexemplos.
- **Formalizer** (`agents/formalizer/`): formaliza enunciados em Lean 4 + Mathlib (`formal/PrimeLab/`). Zero `sorry`/`admit`/`sorryAx`/axiomas customizados na biblioteca certificada.
- **Reviewer** (`agents/reviewer/`): revisão independente de hipóteses, casos de fronteira, fontes e correspondência semântica Lean ↔ Matemática.
- **Publisher** (`agents/publisher/`): sincroniza documentação MDX, LaTeX, registro e memória persistente.

## 3. Ingestão Crítica de Contribuições do ChatGPT

O ChatGPT (via Mateus) atua como colaborador externo. Para cada material encaminhado:
1. Arquive o texto relevante em `research/inbox/<data>-INB-XXXX.md` (`npm run ingest:chatgpt`), sem segredos nem dados pessoais.
2. Extraia unidades atômicas (`DEF`, `THM`, `LEM`, `CON`, `EXP`, `INV`) e deduplice por conteúdo contra `research/registry.json`.
3. **Nunca aceite afirmações como verdadeiras sem prova:** teste casos de fronteira ($n = 1$, quadrados, primos), busque contraexemplos, consulte a literatura antes de declarar originalidade e preserve tentativas refutadas em `research/refuted/`.

## 4. Gates de Qualidade e Honestidade

- Sempre rode `npm run validate:registry`, `npm run check:lean-policy`, `npm test`, `npm run check` e `npm run build` antes de encerrar uma sessão.
- **Nunca** promova um item a `FORMALLY_VERIFIED` sem execução real de `lake build`, inspeção de `#print axioms` e registro de `verifiedCommit`.
- **Nunca** enfraqueça scripts de validação ou workflows para aprovar seu próprio PR.
- Merge na `main` exige revisão humana de Mateus Nunes.

## 5. Ritual de Encerramento Obrigatório

Antes de concluir toda sessão:
- Crie ou atualize a entrada em `research/sessions/<data>-SES-XXXX.md` com resultados reais, comandos executados, limitações e próximos passos.
- Atualize `CONTEXT.md`, `STATE.json`, `ROADMAP.md` (se prioridades mudaram), `DECISIONS.md` (se houve decisão arquitetural/científica) e `CHANGELOG.md`.
- Entregue ao usuário um **resumo científico curto pronto para ser levado de volta ao ChatGPT** com enunciados exatos, dependências, lacunas e perguntas para a próxima rodada.
