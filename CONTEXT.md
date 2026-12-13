# CONTEXT.md — Memória Cumulativa de Continuidade

## SES-0009 — Geometria Espectral da Aritmética (`INV-0005`, `research/inv-0005-spectral-arithmetic`, PR independente)
- Branch independente criada via Git worktree a partir de `origin/main` (`d18adda`) sem interferir no PR consolidado #12 (`1691ee6`, 3 checks verdes, aberto) nem no worktree de redesign visual.
- **Alocação sem colisões com PR #12 (`DEC-0019`):** reservadas todas as faixas do PR #12 (`DEF-0008`, `THM-0006`–`0012`, `LEM-0007`–`0008`, `QST-0004`–`0005`, `EXP-0004`–`0005`, `SES-0007`–`0008`, `DEC-0016`–`0018`); criados `INB-0007`, `REV-0007` e 11 novos registros canônicos (31 → **42 itens** nesta branch): `INV-0005`, `DEF-0009`–`DEF-0010`, `LEM-0009`, `THM-0013`–`THM-0017`, `QST-0006` e `EXP-0006`.
- **Revisão independente e literatura (`REV-0007`):** enquadramento rigoroso na literatura do gás de Riemann/primons (Julia 1990; Spector 1990; Bakas–Bowick 1991; Bost–Connes 1995); clarificação de que $T_p$ é isometria limitada ($\|T_p\|=1$, $T_p^*T_p=I$, $T_pT_p^*=P_{\{a_p \ge 1\}} \neq I$, distinta de $a_p^\dagger$) preservando $\mathcal{D}(H)$; demonstração functorial de $C(s)$ e $F_k(s) = \operatorname{Tr}(R^k e^{-s K_{\mathrm{sim}}})$ ($\operatorname{Re}(s) > 2k+1$); fatoração unitária $W : \mathcal{H} \widehat{\otimes} \mathcal{H}_{\mathrm{sim}}^* \xrightarrow{\sim} \mathcal{H}_{\mathrm{sim}}$ dando $C^*(s) = \frac{1}{2}(\zeta(s)^2/\zeta(2s)+1)$ e $F_k^*(s) = F_k(s)/\zeta(2s-2k)$; classificação completa de polos de $C^*(s)$ (polo duplo em $s=1$, singularidades removíveis em $s=-2j$ pares, polos simples em $s=-(2j-1)$ ímpares, equivalência estritamente condicional com a RH via descida em $\gamma_0$ mínimo). Distinção explícita frente a Hilbert–Pólya e nenhuma alegação recente de prova da RH considerada validada.
- **Experimento reproduzível (`EXP-0006`):** `experiments/python/spectral_arithmetic_exp.py` → `experiments/results/exp-0006-spectral-arithmetic.json` (Python 3.13, 0 dependências externas): 0 discrepâncias exatas em $1 \le n \le 10.000$ e 10.000 pares $(n, k)$ de fatoração coprima de momentos, mais verificações numéricas de traços, cancelamento em $s=-2, -4$, resíduos em $s=-1, -3$ e polos em $\rho_1/2, \rho_2/2$.
- **Formalização finita Lean 4 (`formal/PrimeLab/Spectral/ArithmeticSpectrum.lean`):** 13 teoremas sem `sorry` nem axiomas artificiais cobrindo deslocamento $\ln(pn)-\ln n = \ln p$, multiplicidades $\tau(n)$ e $c(n)$, fórmula exata $\tau^*(n) = 2^{\omega(n)}$, fronteiras $c^*(1)=1$ e $c^*(p^\alpha)=1$ e fatoração canônica `specMoment_decomp` / `sym_card_decomp`; todos mantidos em `IN_PROGRESS` até aprovação de `ci-lean.yml` no PR.
- **Documentação, módulo visual e LaTeX:** criados `src/lib/spectral.ts`, `src/components/visualizations/SpectralExplorer.tsx`, `src/content/docs/analytic-number-theory/spectral-arithmetic.mdx`, `src/content/docs/investigations/inv-0005-spectral-arithmetic.mdx`, `papers/spectral-arithmetic/main.tex` (e passo adicionado a `ci-latex.yml`) e `tests/spectral.test.ts`.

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
