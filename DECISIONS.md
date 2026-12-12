# DECISIONS.md — Registro de Decisões Arquiteturais e Científicas

## DEC-0001 — Stack Web: Astro Starlight + React + TypeScript + MDX + KaTeX
- **Data:** 2026-12-12
- **Decisão:** Adotar Astro 5 + `@astrojs/starlight` + `@astrojs/react` + `remark-math` + `rehype-katex` com `src/content.config.ts`.
- **Justificativa:** Alinhado à preferência explícita da Seção 2 de `prompt.txt`, entrega busca local, tema claro/escuro, navegação por capítulos, zero runtime JS em páginas puramente matemáticas e ilhas React apenas para visualizações interativas (`MultiplicativeSpace`, `DivisorGeometry`, `PrimeFactorization`, `DependencyGraph`).
- **Alternativas rejeitadas:** Next.js/Docusaurus (maior sobrecarga de bundle para documentação estática matemática); MathJax runtime (menor desempenho inicial comparado a KaTeX pré-renderizado no build).

## DEC-0002 — Registro Canônico Único em `research/registry.json` + Validação DAG
- **Data:** 2026-12-12
- **Decisão:** Centralizar metadados, status científicos/editoriais/formais e dependências em `research/registry.json`, consumido diretamente por `src/lib/registry.ts`, componentes Astro/React, `agents/orchestrator/` e `scripts/validate-registry.mjs`.
- **Justificativa:** Elimina cópias divergentes entre documentação, grafo e agentes; permite validar aciclicidade das dependências lógicas (`dependencies`) separadamente de ligações temáticas (`thematicLinks`).

## DEC-0003 — Precisão Algébrica: Monoide Comutativo Livre vs. Espaço Vetorial
- **Data:** 2026-12-12
- **Decisão:** Definir $M = \mathbb{N}^{(\mathbb{P})}$ rigorosamente como **monoide comutativo livre de suporte finito** (`DEF-0002`), proibindo chamá-lo de espaço vetorial sobre um corpo.
- **Justificativa:** $\mathbb{N}$ não possui inversos aditivos nem multiplicativos; rigor algébrico exigido pela Seção 9A de `prompt.txt` e indispensável para tradução fiel em Lean (`ℕ →₀ ℕ`).

## DEC-0004 — Honestidade Formal em Lean 4 (Sem `FORMALLY_VERIFIED` sem `lake build`)
- **Data:** 2026-12-12
- **Decisão:** Fixar `leanprover/lean4:v4.14.0` e Mathlib `v4.14.0`, escrever provas sem `sorry` em `formal/PrimeLab/`, mas manter todos os itens em `formalizationStatus: "IN_PROGRESS"` enquanto `lake build` não for executado em ambiente com `elan` (local ou via `ci-lean.yml`).
- **Justificativa:** O validador (`validate-registry.mjs`) bloqueia promoção para `FORMALLY_VERIFIED` sem `verifiedCommit` e `lastCheckedAt` reais, impedindo falsas certificações.

## DEC-0005 — Orquestrador de Agentes em Modo Dry-Run/Mock por Padrão
- **Data:** 2026-12-12
- **Decisão:** Implementar o orquestrador (`agents/orchestrator/`) com `DryRunProvider`, `MockProvider` e `ExternalProviderGuard` bloqueando execuções pagas sem `AGENT_API_KEY` + `AGENT_ALLOW_PAID_RUN=true`, e configurar `.github/workflows/research-orchestrator.yml` apenas com `workflow_dispatch`.
- **Justificativa:** Cumpre a Seção 6 e Seção 7 de `prompt.txt`: zero chaves no código, zero gastos autônomos sem autorização e nenhum agente capaz de autoaprovar provas.

## DEC-0006 — Reclassificação de `CON-0001` para Questão de Investigação (`QST-0001`)
- **Data:** 2026-12-12 (`SES-0002`, após auditoria `INB-0002`)
- **Decisão:** Introduzir o tipo canônico `research_question` (prefixo `QST-XXXX`), marcar `CON-0001` como `SUPERSEDED` (`supersededBy: "QST-0001"`) sem apagar nem reutilizar seu ID, e reservar `CON-XXXX` estritamente para proposições matemáticas precisas e falsificáveis.
- **Justificativa:** O enunciado original de `CON-0001` era exploratório ("investiga-se o crescimento..."), não uma conjectura falsificável.

## DEC-0007 — Auditoria Automatizada de Axiomas Lean e Gate de Correspondência Semântica
- **Data:** 2026-12-12 (`SES-0002`)
- **Decisão:** Criar `formal/PrimeLab/AuditAxioms.lean` + `scripts/audit-lean-axioms.mjs` (whitelist estrita `propext`, `Classical.choice`, `Quot.sound`), integrá-lo ao `ci-lean.yml` e exigir em `scripts/validate-registry.mjs` tanto `verifiedCommit` (SHA) quanto `semanticMatchVerified: true`, `reviewStatus: "APPROVED"` e existência real do símbolo declarado no arquivo Lean.
- **Justificativa:** Impede promoções indevidas a `FORMALLY_VERIFIED`, detecta axiomas ocultos (`sorryAx`, `Lean.trustCompiler`, axiomas customizados) e garante correspondência real entre o registro e o código Lean.

## DEC-0008 — Orquestrador com Dependências Verificadas, Orçamento Prévio, Persistência e Adaptador IA com Trava Dupla
- **Data:** 2026-12-12 (`SES-0002`)
- **Decisão:** Adicionar `agents/orchestrator/governance.ts` (`assertRoleSeparation`, `evaluateDependencyReadiness`), reserva de orçamento anterior à execução (`BudgetTracker.reserve`), pool de concorrência limitada, persistência de relatórios em JSON (`--persist`) e `OpenAICompatibleProvider` exigindo trava dupla (`AGENT_ALLOW_PAID_RUN=true` + `--allow-paid-run` + `AGENT_API_KEY`).
- **Justificativa:** Garante que tarefas com pré-requisitos não verificados ou custo previsto acima do teto sejam bloqueadas antes da execução, mantendo a integração com provedores reais pronta mas estritamente desativada até autorização humana explícita.

## DEC-0009 — Endurecimento de Segurança em Workflows e Ingestão Externa (`ingest-chatgpt.mjs`)
- **Data:** 2026-12-12 (`SES-0002`)
- **Decisão:** Adicionar `persist-credentials: false` em todos os workflows, eliminar interpolação direta de `${{ inputs.* }}` em comandos shell (usando `env:` + regex de validação), verificar ausência de arquivos `.env` versionados no CI e equipar `scripts/ingest-chatgpt.mjs` com scanner automático anti-segredos/PII + fronteiras de conteúdo não confiável.
- **Justificativa:** Mitiga injeção de comandos em GitHub Actions, vazamento acidental de chaves/e-mails em `research/inbox/` e ataques de prompt injection a partir de texto externo.
