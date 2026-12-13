# CONTEXT.md — Memória Cumulativa de Continuidade

## SES-0007 — Teoria dos Momentos Geométricos dos Divisores (Issue #8 / `research/inv-0003-divisor-moments`)
- Base `main` sincronizada em `d18adda` (PRs #5, #6 e #7 integrados; `THM-0001` e `THM-0002` em `FORMALLY_VERIFIED`).
- Ingerida a [GitHub Issue #8](https://github.com/SyncSavvy/prime-research-lab/issues/8) em `research/inbox/2026-12-12-INB-0005.md` e revisada independentemente em `research/reviews/2026-12-12-REV-0005.md` (incluindo notação $D_\le(n)$, contraexemplo de não-multiplicatividade $M_1(4)M_1(3) = 250 \neq 210 = M_1(12)$, nitidez $G_k(n) = (2n)^k \iff n = p^2$, recuperação $n = \sqrt{q_{\max}-1}$ via Newton e fórmula exata $M_k(n) = \frac{n^k}{2}\sum_j \binom{k}{j} H_{k-2j}(n) + \frac{(2n)^k}{2} I_\square(n)$).
- Registro canônico ampliado de 31 para **40 itens** (`DEF-0008`, `THM-0006`..`THM-0009`, `LEM-0007`, `LEM-0008`, `QST-0004`, `EXP-0004`), vinculados a `INV-0003` e `INV-0004`.
- Experimento Wolfram reproduzido em Python 3.13 com aritmética exata (`experiments/python/divisor_moments_exp.py` → `experiments/results/exp-0004-divisor-moments.json`): 14.000 comparações exatas ($1 \le n \le 2000$, $0 \le k \le 6$), 0 discrepâncias; script Wolfram opcional versionado em `experiments/wolfram/divisor_moments.wl` sem dependência no CI.
- Identidades finitas formalizadas sem `sorry` em `formal/PrimeLab/Geometry/DivisorMoments.lean` (9 teoremas novos); `lake build` + `audit-lean-axioms.mjs` aprovados localmente com **35 / 35 declarações** usando apenas `propext`, `Classical.choice`, `Quot.sound`. Todos os novos itens formais permanecem em `IN_PROGRESS` até aprovação efetiva do CI no PR.
- Visualização interativa `DivisorGeometry.tsx` ampliada com seletor $n$ e ordem $k$, circunferências diferenciadas, tabela de contribuições exatas em `BigInt`, sequência de momentos e coeficientes de Newton; nova página MDX `src/content/docs/divisor-geometry/divisor-moments.mdx` + seção LaTeX em `papers/divisor-geometry/main.tex` + correção do watcher Vite em `astro.config.mjs`.
- Proposta explícita de evolução do protocolo permanente v1.1 (GitHub Issues + experimentos Wolfram opcionais) registrada em `research/pending/protocol-v1.1-proposal.md` e `DEC-0017` (conforme Seção 12 de `prompt.txt`, aguardando aprovação de Mateus Nunes em PR dedicado).

## SES-0006 — Acessibilidade prima (proposta)
- PR #6 integrado em 251e3f6331da6e45eb4cfb89cc012f6e049d8cd3; três checks aprovados.
- INB-0004 introduz DEF-0007, LEM-0004/0005/0006 (provas propostas), QST-0003 e EXP-0003 (executado localmente, revisão pendente).
- Reticulado L_r e classe χ_r⁻¹(−1); densidade local de saltos via ordem de H_r; custo mínimo B_S(p). S={2,3,5,7}, 1026 acessíveis dentre 1061 primos entre 1000 e 10000, todos alcançados com B≤11.
- Nenhuma alegação de originalidade ou certificação nova; próxima etapa revisão independente e literatura.


## SES-0005 — Evidência formal e governança (proposta em PR)
- Base main observada: `544221fb94ad59a11c38f50e9e7fe8e8f658da29` (PR #5 integrado); seu CI web 49044615674 foi aprovado.
- CI Lean na main do PR #4, commit `219e565c3ba9482beec37252c90f24d006c398e9`, passou: build e auditoria de 26 declarações, somente axiomas permitidos. Evidência: https://github.com/SyncSavvy/prime-research-lab/actions/runs/49038362059 e `research/reviews/2026-12-12-REV-0004.md`.
- Registro desta branch promove exclusivamente THM-0001 e THM-0002, com revisão semântica REV-0003 preexistente; a integração na main exige revisão humana. Outros itens parciais não foram promovidos.
- Removidos filtros de caminhos dos workflows Lean e LaTeX para que os três checks possam ser exigidos em todo PR. Não se alteraram comandos de verificação.
- A configuração administrativa de proteção permanece bloqueada para esta integração (HTTP 403 na leitura clássica; lista de rulesets vazia). Execução paga continua desautorizada.
- A próxima frente científica é LEM-0002 e QST-0001/0002; ver STATE.json e a fila.

## Histórico da SES-0004 (estado anterior à presente proposta)

> Última atualização: 2026-12-12 | Sessão: `SES-0004` | Branch: `feat/observatory-interface-redesign` | Base `main`: `219e565` (PR #4 integrado)

## Estado Atual do Laboratório

Após a integração do PR #4 (`219e565`, correção do build Lean 4.14.0, auditoria de axiomas, custos por modelo, contexto matemático rico e `QST-0002`), a sessão `SES-0004` aprimorou a interface científica do **Prime Research Lab** como um **observatório matemático vivo**, construído por IAs mas acolhedor e imediatamente legível para humanos:

1. **Nova Camada de Explicação Humana e Observatório Vivo (`src/components/research/`):**
   - `LabStatePanel.astro` (*Estado do Laboratório*): painel ao vivo alimentado diretamente por `research/registry.json` e `STATE.json` (via `getObservatorySnapshot()` e `getLabState()` em `src/lib/registry.ts`), exibindo 4 pilares com barras de progresso (*Em Investigação*, *Revisados Informalmente*, *Formalização Lean 4* separando certificados de módulos em curso, e *Em Aberto & Questões*) + foco imediato da fila do laboratório.
   - `RecentDiscoveries.astro` (*Descobertas e Avanços Recentes*): caderno cronológico vinculado aos IDs reais (`QST-0002`, `REV-0003`, `LEM-0002`, `THM-0003` caso $n=1$, `CON-0001 → QST-0001`).
   - `HowToReadLab.astro` (*Como Ler Este Laboratório*): guia acolhedor explicando o método colaborativo Humanos + IAs sem autoaprovação, os códigos permanentes (`DEF`, `THM`, `LEM`, `QST`, `OPN`, `INV`, `EXP`), a legenda visual de status e 3 trilhas de leitura direta.
2. **Hero, Painel de Investigações e Leitura Matemática Refinados:**
   - `src/styles/custom.css`: linguagem visual de observatório em temas claro e escuro (grade sutil no hero e painel principal, contraste editorial sereno, proteção `not-content` contra deslocamento de grids do Starlight, conforto tipográfico em fórmulas KaTeX e caixas matemáticas).
   - `src/content/docs/index.mdx` e `src/content/docs/investigations/index.mdx`: preservada integralmente a navegação, o `DependencyGraph` interativo e as 12 linhas permanentes (agora em grid limpo com `QST-0001`/`QST-0002` sincronizados), integrando cards ricos de investigação e panorama *Revisados vs. Em Formalização vs. Em Aberto*.
   - Todos os componentes matemáticos (`Definition`, `Theorem`, `Lemma`, `Proof`, `Conjecture`, `OpenProblem`, `Counterexample`, `LeanProof`, `ResearchStatus`, `ResearchHistory`) polidos com chips clicáveis de dependências, distinção automática entre `Questão de Investigação` (`QST`) e `Problema em Aberto` (`OPN`), e aviso transparente de integridade Lean 4.
3. **Integridade Científica e Formal Preservada:**
   - Registro canônico permanece com **25 itens** (`research/registry.json`), 0 ciclos lógicos e **0 itens promovidos indevidamente a `FORMALLY_VERIFIED`**.
   - Nova cobertura de teste unitário em `tests/registry.test.ts` validando `getObservatorySnapshot()` e `getLabState()`.

## Pontos Críticos para a Próxima IA

- **Promoção formal (`THM-0001`, `THM-0002`):** Verificar logs de `ci-lean.yml` na `main` (PR #4) antes de promover itens com correspondência semântica completa confirmada em `REV-0003`; manter `LEM-0001`, `LEM-0002`, `THM-0003` e `LEM-0003` em `IN_PROGRESS` até fechar suas lacunas parciais.
- **Proteção da branch `main`:** Etapa administrativa humana documentada em `CONTRIBUTING.md` e `DEC-0011`.
- **Registros canônicos de referência:** `research/registry.json`, `STATE.json`, `DECISIONS.md`, `ROADMAP.md`, `research/reviews/2026-12-12-REV-0003.md`, `research/sessions/2026-12-12-SES-0004.md`.
