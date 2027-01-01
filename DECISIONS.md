# DECISIONS.md — Registro de Decisões Arquiteturais e Científicas

## DEC-0039 · Consistência científica · SES-0065 · 28/12/2026

O registro define os enunciados e hipóteses. Conferir versões de publicação pelo procedimento em research/PUBLICATION.md. A atualização local do manifesto exige revisão do diff e não certifica equivalência matemática.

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

## DEC-0010 — Tarifação Específica por Modelo e Contexto Matemático Rico no Orquestrador
- **Data:** 2026-12-12 (`SES-0003`, em resposta à auditoria `INB-0003`)
- **Decisão:** Substituir a constante fixa de custo em `OpenAICompatibleProvider` por um catálogo configurável por modelo (`agents/orchestrator/pricing.ts`, suportando `DEFAULT_MODEL_PRICING`, casamento por prefixo de snapshots versionados, sobrescrita via `modelPricing` ou `AGENT_MODEL_PRICING_JSON` e fallback conservador explicitamente sinalizado), e introduzir `agents/orchestrator/context.ts` para injetar contratos de papel (`agents/prompts/<role>.md`), enunciados, hipóteses, dependências resolvidas, contraexemplos, referências, demonstrações anteriores e código Lean nos prompts dos agentes.
- **Justificativa:** Tarifas fixas distorcem o controle real de orçamento entre modelos com ordens de grandeza distintas (ex.: `gpt-4o-mini` vs `gpt-4o` / `claude-3-7-sonnet`), e prompts reduzidos a uma linha impedem rigor científico na investigação assistida.

## DEC-0011 — Governança de Merge na `main` (Branch Protection / Rulesets) e Alerta de Filtros `paths:`
- **Data:** 2026-12-12 (`SES-0003`)
- **Decisão:** Documentar em `CONTRIBUTING.md` e `agents-and-protocol.mdx` a configuração administrativa obrigatória na branch `main` (PR + aprovação humana de Mateus Nunes + `Do not allow bypassing the above settings` + checks obrigatórios `Registry, Lean Policy, Security, Tests & Astro Build`, `Lake Build, Sorry-Free Policy & Transitive Axiom Audit` e `Compile LaTeX Papers (latexmk)`), registrando explicitamente o risco de deadlock quando workflows com filtro `paths:` são marcados como obrigatórios sem tratamento por Ruleset ou job agregador.
- **Justificativa:** No PR #2, o merge ocorreu mesmo com o workflow Lean `49024193594` reprovado. Como proteção de branch exige privilégios administrativos no repositório GitHub, a configuração manual deve ser aplicada por Mateus Nunes e preservada como regra permanente.

## DEC-0012 — Reprodutibilidade Lean 4 (`lake-manifest.json`), LF em Scripts (`.gitattributes`) e Honestidade na Promoção Formal
- **Data:** 2026-12-12 (`SES-0003`)
- **Decisão:** Versionar `formal/lake-manifest.json` fixado em Mathlib `v4.14.0` (`4bbdccd9c5f862bf90ff12f0a9e2c8be032b9a84`), adicionar `.gitattributes` impondo `eol=lf` para `*.mjs`, `*.lean`, `*.sh` e `*.toml` (prevenindo falhas de shebang CRLF no Vitest em Windows), e manter todos os itens em `formalizationStatus: "IN_PROGRESS"` até a aprovação efetiva de `ci-lean.yml` no Pull Request e conclusão das lacunas semânticas catalogadas em `REV-0003`.
- **Justificativa:** Garante builds Lean determinísticos em Linux/CI e Windows/WSL, elimina divergência de fins de linha entre Windows e CI e preserva a integridade do gate `FORMALLY_VERIFIED`.

## DEC-0013 — Linguagem Visual de Observatório Matemático Vivo & Camada de Explicação Humana
- **Data:** 2026-12-12 (`SES-0004`)
- **Decisão:** Evoluir a interface Starlight preservando integralmente a arquitetura de navegação, as visualizações interativas e os componentes matemáticos, adicionando painéis canônicos derivados ao vivo de `research/registry.json` + `STATE.json` (`LabStatePanel`, `RecentDiscoveries`, `HowToReadLab`), cards de investigação, diferenciação visual automática entre `Questão de Investigação` (`QST-XXXX`) e `Problema em Aberto` (`OPN-XXXX`), chips clicáveis de dependências e tipografia/contraste refinados para leitura matemática em tema claro e escuro.
- **Justificativa:** Torna o laboratório imediatamente compreensível para visitantes humanos — distinguindo visualmente investigação ativa, revisão informal, formalização Lean em curso e problemas abertos — sem estética sci-fi artificial e sem fabricar estatísticas fora da fonte canônica.

## DEC-0014 — Checks universais e evidência formal versionada
- **Data:** 2026-12-12 (SES-0005)
- **Decisão:** remover filtros de caminhos de CI Lean e LaTeX, preservando os comandos e exigindo execução real em cada PR. Custo adicional de CI aceito como proposta para revisão humana; sem skips artificiais. Vincular as duas primeiras certificações à evidência real do commit `219e565c3ba9482beec37252c90f24d006c398e9` e à revisão semântica REV-0003. Não alterar controles de orçamento ou permissões administrativas.
- **Justificativa:** evitar checks obrigatórios ausentes e distinguir build auditado de mera aprovação editorial.

## DEC-0015 — Frente quantitativa de acessibilidade prima
- Data: 2026-12-12 (SES-0006).
- Decisão: priorizar custo mínimo de emergência e classes laterais de reticulados, como subfrente de INV-0002, sem anunciar originalidade nem substituir QST-0001/0002.
- Justificativa: problemas quantitativos precisos, teste reproduzível e conexão com literatura de ordens multiplicativas.

## DEC-0016 — Incorporação da Teoria dos Momentos Geométricos dos Divisores (`INV-0003` / `INV-0004`, Issue #8)
- **Data:** 2026-12-12 (`SES-0007`, após ingestão `INB-0005` e revisão independente `REV-0005`)
- **Decisão:** Incorporar a família $M_k(n) = \sum_{d \mid n,\, d^2 \le n} (d^2 + (n/d)^2)^k$, $G_k(n) = M_k(n) - (1+n^2)^k$, $F_k(s)$ e $H_z(n)$ em `research/registry.json` (`DEF-0008`, `THM-0006`..`THM-0009`, `LEM-0007`, `LEM-0008`, `QST-0004`, `EXP-0004`), formalizar as identidades finitas em `formal/PrimeLab/Geometry/DivisorMoments.lean` (mantidas em `IN_PROGRESS` até aprovação de `ci-lean.yml` no PR), reproduzir o experimento Wolfram integralmente em Python exato (`experiments/python/divisor_moments_exp.py`) e expandir `DivisorGeometry.tsx` com seletor de ordem $k$ e tabela de contribuições.
- **Justificativa:** Estende organicamente `DEF-0005`, `THM-0003` e `THM-0004` mantendo rigor de fronteira ($n = 1$, não-multiplicatividade de $M_k$, sem alegações de eficiência algorítmica ou relação nova com RH).

## DEC-0017 — Proposta de Evolução do Protocolo Permanente v1.1 (GitHub Issues + Experimentos Wolfram Opcionais)
- **Data:** 2026-12-12 (`SES-0007`)
- **Decisão:** Registrar formalmente em `research/pending/protocol-v1.1-proposal.md` a proposta de emenda a `prompt.txt` e `AGENTS.md` para padronizar (a) comunicação científica direta via GitHub Issues sob fronteira de conteúdo não confiável e (b) versionamento opcional de scripts Wolfram Language em `experiments/wolfram/` com exigência de reprodução aberta exata em Python/TypeScript e zero dependência de licença comercial no CI.
- **Justificativa:** Cumpre a Seção 12 de `prompt.txt`, que exige proposta explícita registrada em `DECISIONS.md` e revisão dedicada de Mateus Nunes antes de alterar o protocolo permanente.

## DEC-0018 — Consolidação dos PRs #9 e #10 em Candidato Único (`Issue #11` / `SES-0008`)
- **Data:** 2026-12-12 (`SES-0008`, após ingestão `INB-0006` e auditoria `REV-0006`)
- **Decisão:** Após a dispensa do Claude do fluxo permanente do laboratório, consolidar os PRs #9 (`research/geometric-moments`, `ad8e933`) e #10 (`research/inv-0003-divisor-moments`, `5b57581`) em uma única branch candidata `research/inv-0003-divisor-moments-consolidated` construída sobre a base mais completa do PR #10, preservando o histórico, o mapeamento canônico de IDs (PR #9 `THM-0010`/`THM-0011` ↔ PR #10 `LEM-0007`/`LEM-0008`) e as evidências do PR #9 sem reescrever `SES-0007`. Incorporar todas as correções da Issue #11 (`#issuecomment-7664319129`): (a) separação de nitidez $k \ge 1$ vs $k = 0$ em `THM-0008`, desigualdade $M_k(n) \ge n^{2k}$ em `THM-0007` e contraexemplo livre de quadrados $M_2(2)M_2(3) = 2500 \neq 1538 = M_2(6)$ em `DEF-0008`; (b) eliminação do bug de precisão `BigInt` em `src/lib/math.ts` com validação `Number.isSafeInteger` e regressão para $n = 100000007$; (c) auditoria Lean cobrindo 100% (39/39) das declarações públicas em `AuditAxioms.lean` com teste automatizado, mantendo novos teoremas em `IN_PROGRESS` até aprovação do CI no PR; (d) registro de `THM-0010`–`THM-0012` em estado `PROOF_PROPOSED` (`reviewStatus: "PENDING"`); e (e) registro da injetividade de $M_2$ estritamente como questão aberta (`QST-0005`, `status: "OPEN"`) acompanhada da reprodução exata `EXP-0005` ($1 \le n \le 2.000.000$, 0 colisões). Manter `protocol-v1.1-proposal.md` pendente para PR dedicado e não fazer merge na `main` antes da revisão do ChatGPT e autorização humana.
- **Justificativa:** Elimina a divergência de numeração e implementação entre dois PRs concorrentes, corrige falhas reais de precisão/fronteira/cobertura de auditoria Lean e preserva estritamente os critérios de honestidade e revisão independente do laboratório.

---

## DEC-0020 — Dispatcher Operacional de Tarefas Antigravity (`SCI`, `ENG`, `PUB`, `ENG_PUB`, `AUTO` — `Issue #21` / `SES-0010`)
- **Data:** 2026-12-13 (`SES-0010`, reconciliado em PR #23; reservando `DEC-0019` e `SES-0009` para o PR #13 aberto de Geometria Espectral)
- **Decisão:** Implementar entrada única de despacho local em `agents/dispatcher/` (`npm run dispatch`) e prompt operacional em `agents/prompts/dispatcher.md`, suportando os modos `SCI`, `ENG`, `PUB`, `ENG_PUB` (ciclos exclusivamente de engenharia/publicação sem tocar `SCI`) e `AUTO` com: (a) GitHub Issues como fila operacional (`[SCI]`, `[ENG]`, `[PUB]`, `[OPS]`, `P0`–`P3`, `ready`/`in-progress`/`blocked`/`review`/`done`) e `research/registry.json` + `STATE.json` como fonte única de verdade científica; (b) seleção determinística de exatamente **1 tarefa por ciclo**, com alternância `SCI` ↔ `ENG` em empate de prioridade no modo `AUTO`; (c) deduplicação contra PRs abertos (ex.: Issue #16 ↔ PR #17) e bloqueio por sobreposição de arquivos com PRs concorrentes (`CONCURRENT_PR_FILE_CONFLICT`); (d) orçamento configurável de passos/tempo, checkpoint e recuperação após interrupção em `research/pending/dispatcher-state.json`; (e) modo `--dry-run` por padrão, zero scheduler autônomo instalado, zero API paga, zero autoaprovação e preservação integral da proposta de protocolo v1.1 (`research/pending/protocol-v1.1-proposal.md`).
- **Justificativa:** Cumpre a direção humana de 13/12 (Issue #21 e PR #23 `#issuecomment-7678212446`), separando manutenção/UI/publicação de investigação científica profunda sem enfraquecer nenhum gate de rigor ou governança.

---

## DEC-0021 — Parecer Independente da Issue #22 (`QST-0005`: `LEM-0010`, `LEM-0011`, `EXP-0007`, `SES-0011`)
- **Data:** 2026-12-13
- **Decisão:** Aprovar o núcleo matemático e experimental da proposta da Issue #22 (`QST-0005`) com ajuste explícito da hipótese `$q$ primo ímpar` no corolário de potências do Lema A (`LEM-0010`, contraexemplo composto $q = 1155, e = 2$), atribuindo IDs sem colisão com PR #13 (`SES-0009`/`LEM-0009`/`EXP-0006`/`DEC-0019`) e PR #21 (`SES-0010`/`DEC-0020`), formalizar ambos os lemas em `formal/PrimeLab/Geometry/DivisorMomentCongruences.lean` sem autoaprovação (`formalizationStatus: "IN_PROGRESS"` até `ci-lean.yml`) e preservar `QST-0005` estritamente `OPEN`.
- **Justificativa:** As provas 2-ádicas (mod 32 e mod 16) e a bijeção dos pares mistos são rigorosas e integralmente formalizáveis em Lean 4; registrar a hipótese faltante de primalidade de $q$ protege a correspondência semântica antes da Etapa 2 (reservada ao ChatGPT).

## DEC-0019 — Investigação G (`INV-0005`): Geometria Espectral da Aritmética em PR Independente Sem Colisões
- **Data:** 2026-12-13 (`SES-0009`, branch `research/inv-0005-spectral-arithmetic` via Git worktree a partir de `origin/main` `d18adda`)
- **Decisão:** Abrir frente dedicada `INV-0005` conectando `INV-0001`, `INV-0003` e `INV-0004` via espaço de Hilbert $\mathcal{H} = \ell^2(\mathbb{N}^{(\mathbb{P})}; \mathbb{C})$, Hamiltoniano $H$ (gás de Riemann), isometrias $T_p$, espaço simétrico $\operatorname{Sym}^2(\mathcal{H})$, operador geométrico $R$ e subespaço primitivo coprimo $\mathcal{H}_{\mathrm{sim}}^*$. Para manter o PR 100% independente do PR consolidado #12 (`1691ee6`) e do redesign visual sem colisões de IDs, reservar explicitamente os intervalos já ocupados pelo PR #12 (`DEF-0008`, `THM-0006`–`THM-0012`, `LEM-0007`–`LEM-0008`, `QST-0004`–`QST-0005`, `EXP-0004`–`EXP-0005`, `INB-0005`–`INB-0006`, `REV-0005`–`REV-0006`, `SES-0007`–`SES-0008`, `DEC-0016`–`DEC-0018`) e alocar `INV-0005`, `DEF-0009`–`DEF-0010`, `LEM-0009`, `THM-0013`–`THM-0017`, `QST-0006`, `EXP-0006`, `INB-0007`, `REV-0007`, `SES-0009` e `DEC-0019`. Manter todos os novos teoremas em `PROOF_PROPOSED` (`reviewStatus: "PENDING"`), todos os resultados formais finitos (`PrimeLab.Spectral.ArithmeticSpectrum`) em `IN_PROGRESS` até aprovação do CI, preservar a fronteira conceitual frente ao programa de Hilbert–Pólya e manter toda consequência ligada à Hipótese de Riemann estritamente condicional (sem validar alegações externas recentes).
- **Justificativa:** Garante independência de revisão e merge em paralelo ao PR #12, preserva zero colisões no registro canônico e cumpre rigorosamente as regras de honestidade científica e formal de `prompt.txt` e `AGENTS.md`.

---

## DEC-0025 — Investigação I (`INV-0010` / Issue #42): Energia do Crivo, Correlações CRT e Transferência Global–Local (`SES-0027`)
- **Data:** 2026-12-15 (`SES-0027`, branch `research/issue-42-sieve-energy-correlations`, base `origin/main` `b9c49ec`)
- **Decisão:** Ingerir a Issue #42 em `INB-0019` e alocar IDs estritamente acima da faixa ocupada pelo `PR #41` (`INV-0009`, `DEF-0012`, `THM-0020`, `LEM-0013`, `QST-0007`, `EXP-0008`, `INB-0018`, `REV-0012`, `SES-0026`, `DEC-0024`), criando `INV-0010`, `DEF-0013`, `THM-0021`, `LEM-0014`, `THM-0022`, `QST-0008`, `EXP-0009`, `REV-0013`, `SES-0027` e `DEC-0025`. Manter todos os teoremas em `PROOF_PROPOSED`, `QST-0008` em `OPEN`, e os 12 lemas formais de `SieveEnergyCRT.lean` em `IN_PROGRESS` até aprovação do CI Lean e revisão humana; preservar explicitamente todas as obstruções negativas em `research/refuted/2026-12-15-issue-42-sieve-transfer-obstructions.md`.
- **Justificativa:** Mantém o PR da Issue #42 100% independente e livre de colisões com `PR #41`, distinguindo resultados clássicos de contribuições metodológicas e impedindo promoções prematuras.

---

## DEC-0026 — Aprofundamento Exclusivo em `INV-0010`: Contraste Espectral Primo–Semiprimo (`Issue #42 #7738362107` / `SES-0028`)
- **Data:** 2026-12-15 (`SES-0028`, branch `research/issue-42-prime-semiprime-contrast`, base `research/issue-42-sieve-energy-correlations` `308cccb`)
- **Decisão:** Cumprir rigorosamente a diretriz de foco profundo sem abrir nova frente `INV-XXXX`, alocando exclusivamente dentro de `INV-0010` os IDs sem colisão `INB-0020`, `REV-0014`, `DEF-0014`, `THM-0023`, `EXP-0010`, `QST-0009` e `SES-0028`. Tornar obrigatório o controle estratificado exato $\mathbb{E}_{\mathcal{S}}[J(H)] = J_{\text{het},\mathcal{S}} + J_{\text{fluct},\mathcal{S}}$ em toda análise de contraste espectral (após provar inversão de sinal espúria por deriva espacial de semiprimos em $\alpha = 0{,}40 / 0{,}45$ até $X = 10^8$ e validar contraexemplo sintético de deriva pura), decompor a supressão residual via identidade de polarização $f_P + f_B - f_A$ e cauda CRT `HL_tail`, manter os 15 novos teoremas de `PrimeSemiprimeContrast.lean` em `IN_PROGRESS` e `THM-0023` em `PROOF_PROPOSED` até CI verde e revisão humana, e concentrar a continuidade em uma única questão aberta (`QST-0009`).
- **Justificativa:** Evita falsas reivindicações de assinatura espectral dos primos induzidas por heterogeneidade espacial ou congruências triviais dos primos $p > y$, consolidando todo o avanço teórico, experimental e formal num único PR limpo para revisão do ChatGPT e Mateus Nunes.

---

## DEC-0028 — Continuidade Exclusiva em `QST-0009`: Auditoria `#7753543496`, Teoria do Destendenciamento e Assintótica de `HL_tail` / $R_{\text{res}}$ (`REV-0015` / `SES-0030`)
- **Data:** 2026-12-15 (`SES-0030`, branch `research/issue-42-prime-semiprime-contrast`, reservando `SES-0029` e `DEC-0027` ao PR #43 ENG)
- **Decisão:** Manter foco estritamente científico dentro de `QST-0009` / `INV-0010` (zero nova `INV-XXXX`, zero alteração de UI/Lean/CI, sem merge), arquivando `#issuecomment-7753543496` em `INB-0021`, registrando os resultados incondicionais (obstrução macroscópica global, teoria do destendenciamento contínuo/blocos com largura ótima $W^* \asymp X^{2/3} L$ e decaimento incondicional de `HL_tail` como $\frac{1+k}{2\alpha k}(\frac{\log\log X}{\log X})^2 \to 0$) em `THM-0024` (`PROOF_PROPOSED` / `PENDING`, `derivado`), mantendo a estimativa de $R_{\text{res}}$ sob $\text{HL}_{\text{unif}}$ explicitamente rotulada como condicional em `REV-0015` Seção 4 e `QST-0009` (`OPEN`), e corrigindo os IDs arXiv de Gorodetsky (`arXiv:2111.00853`) e Evans (`arXiv:2102.12297`) com registro explícito das obstruções de hipótese que impedem aplicação direta ao regime cúbico.
- **Justificativa:** Corrige a premissa incorreta anterior de que `HL_tail` seria $\Theta(1)$ em $H = c X^\alpha \log X$, estabelece o método ótimo de destendenciamento sem perda de flutuações ($F_{\text{add}}$, $F^\star$, $F_{\text{loc}}$) e separa rigorosamente teoremas incondicionais de previsões condicionais a Hardy–Littlewood.

## DEC-0027 — Engenharia Visual (ENG): `ArithmeticPhaseObservatory`, Camada Geométrica Euler–Maclaurin e Rigor Numérico no PR #43 (`SES-0029`)
- **Data:** 2026-12-15 (`SES-0029`, branch `feat/arithmetic-phase-observatory` sobre `origin/main` `b9c49ec`, PR #43)
- **Decisão:** Implementar e aperfeiçoar o `ArithmeticPhaseObservatory` estritamente na categoria **ENG** (sem alterar `research/registry.json` nem abrir nova frente `INV-XXXX`), utilizando: (a) continuação analítica via **Euler–Maclaurin** com cota analítica rigorosa segundo NIST DLMF §25.2.9 ($|R_{N,M}(s)| \le (1 + \frac{|s+2M+1|}{\sigma+2M+1}) |T_{M+1}(s)|$) mantida estritamente separada da estimativa heurística de arredondamento IEEE-754; (b) distinção exata entre o polo simples $s = 1 + 0i$ e a vizinhança perfurada $0 < |s - 1| < 10^{-4}$ (avaliada via série de Laurent–Stieltjes com cota rigorosa de Cauchy $|R_3(w)| \le 4(2|w|)^4/(1 - 2|w|)$ para $|w| < 1/2$, derivada de $|g(w)| \le 4$ em $|w| = 1/2$, sem colapso $0/0$ em $\eta(1+w)$); (c) sobreposição geométrica da espiral logarítmica assintótica $S_N(s) - \zeta(s) = N^{1-s}/(1-s) + O_s(N^{-\sigma})$ com escala fixa/automática e classificação exata (`s.re === 1`, `s.im === 0`) dos regimes ($\sigma > 1$, $\sigma = 1$, $\sigma < 1$, $t = 0$, $s = 1$), documentada explicitamente como consequência clássica de Euler–Maclaurin ([NIST DLMF §25.2](https://dlmf.nist.gov/25.2)) sem reivindicação de originalidade; (d) distinção explícita entre $S_P - S_B$ (não normalizada, frequências $\ln n$) e o campo normalizado $F(n)$ de `INV-0010`. Reservar `SES-0027`/`SES-0028` e `DEC-0025`/`DEC-0026` às branches científicas concorrentes de `INV-0010`. Encerrar a etapa ENG com PR #43 pronto para revisão humana, sem merge automático.
- **Justificativa:** Fecha integralmente todas as ressalvas matemáticas do PR #43 com validação em malha independente de 12 pontos multiprecisão (`mpmath`, 50/120 dígitos), garante comparabilidade geométrica real via escala fixa e preserva integralmente todas as visualizações e registros científicos existentes.

## DEC-0022 — Investigação H (`INV-0008`): Geometria Intrínseca do Espectro Aritmético Infinito, Problema Inverso e Stieltjes–Hankel (`SES-0021`)
- **Data:** 2026-12-14 (`SES-0021`, branch `research/intrinsic-arithmetic-geometry`, base `origin/main` `57c6a0f`)
- **Decisão:** Registrar a frente `INV-0008` com alocação livre de colisões em relação a `main` e a todos os PRs/branches abertos (`PR #29`, `PR #33` `INV-0006`, `PR #34`, `PR #35`, `PR #36` `INV-0007`, `feat/ui-observatory-polish` `SES-0019`, `research/issue-37-divisor-wave-review` `INB-0014`/`REV-0009`/`SES-0020`), atribuindo `INV-0008`, `INB-0015`, `REV-0010`, `DEF-0011`–`DEF-0012`, `LEM-0012`–`LEM-0013`, `THM-0018`–`THM-0020`, `QST-0007`, `EXP-0008`, `SES-0021` (ciência) e `SES-0022` (engenharia do Observatório). Manter todos os novos teoremas em `PROOF_PROPOSED` (`IN_REVIEW`), `QST-0007` em `OPEN`, todos os 18 lemas algébricos finitos em `IntrinsicArithmeticGeometry.lean` em `IN_PROGRESS` até aprovação do CI Lean no PR (sem alegar formalização analítica completa nem prova da Hipótese de Riemann), e separar a camada visual interativa (Fase 8) na branch independente `feat/intrinsic-geometry-observatory`.
- **Justificativa:** Cumpre integralmente a separação ciência/engenharia, impede colisões de IDs com PRs concorrentes, preserva todos os resultados negativos/contraexemplos e mantém rigor epistêmico máximo sobre a linha crítica.

---

## DEC-0031 — Revisão Independente, Densidade Exata $17/64$ e Formalização Lean 4 da Issue #58 (`INV-0003` / `QST-0004` / `SES-0049`)
- **Data:** 2026-12-23 (`SES-0049`, branch `research/issue-58-phase-cancellations` sobre `origin/main` `96c7eaa`)
- **Decisão:** Aprofundar exclusivamente `INV-0003` e `QST-0004` sem abrir nova investigação `INV-XXXX`, reservando IDs estritamente acima de todos os 11 PRs abertos (`INB-0035`, `REV-0018`, `SES-0049`, `DEC-0031`, `THM-0027`, `EXP-0014`). Registrar a demonstração incondicional da densidade assintótica exata $\lim_{N\to\infty} Z(N)/N = 17/64$ (via identidade de banda para $p \equiv 3 \pmod 4$ + Erdős–Tenenbaum–Ford) em `REV-0018` e `THM-0027` (`PROOF_PROPOSED`/`PENDING`), acompanhada da ampliação experimental exata até $N = 10^7$ (`EXP-0014`) e dos 19 teoremas finitos em `formal/PrimeLab/Geometry/PhaseCancellations.lean` (mantidos em `IN_PROGRESS` até aprovação de `ci-lean.yml` e revisão humana).
- **Justificativa:** Fecha a questão aberta da densidade exata dos cancelamentos de $R(n)$ sem presumir independência estatística ou RH, explica a convergência lenta observada até $10^7$ e preserva rigor total de governança e zero colisões de IDs.

## DEC-0033 · 24/12/2026 · Critérios de coincidência na cadeia móvel

Em INV-0003 / QST-0004, comparar estados finais com todas as camadas nascidas e fases locais retidas. D mede desvios de vetores por índice. Os giros próprios das articulações, a igualdade das pontas e a igualdade dos conjuntos de segmentos não orientados são observáveis distintos. A comparação desconta o giro comum. THM-0030 e THM-0031 ficam em prova proposta e revisão pendente.

## DEC-0034 · 25/12/2026 · Referenciais e instante de observação

Na QST-0004, registrar a fase exata, a seta retida e a seta herdada em colunas distintas. O índice de partida é $n$ e o custo $D$ é indexado pela chegada. A comparação da seta antiga conserva o mesmo índice nos dois instantes. Um nascimento altera o tamanho da cadeia, mesmo quando todas as antigas giram juntas. A previsão por esperas se restringe a $1\le h<B$ e o próprio quadrado é avaliado separadamente. Ver THM-0034 e REV-0019.

## DEC-0035 · 25/12/2026 · Notação da deformação

Em QST-0004, manter D para o custo da cadeia completa, chamado de energia E na interface. Reservar E na pesquisa para a ponta de THM-0032. THM-0035 é uma derivação de THM-0030, sem nova investigação ou alegação de prioridade.

## DEC-0036 · 26/12/2026 · Consolidação Científica, Separação Formal/Analítica e Artigo Unificado (`SES-0057` / `REV-0020`)
- **Data:** 2026-12-26 (`SES-0057`, branch `research/consolidacao-provas-qst0004` sobre `52eca46`)
- **Decisão:** (1) Padronizar a notação sem colisões em toda a documentação e manuscritos: $\mathcal{D}(n)$ para o conjunto de divisores (`DEF-0005`), $D(n)$ para a energia de deformação da cadeia móvel (`THM-0030`–`THM-0035`), $E(n)$ para o deslocamento quadrático da ponta (`THM-0032`) e $D_{\chi_4}(u) = \sum_{d \mid u} \chi_4(d)$ (`THM-0027`). (2) Após auditoria independente multi-agente (`REV-0020`: Agentes A–E sobre os SHAs fixos `1bc0d85`, `b69b7b4`, `52eca46`), promover `THM-0027`, `THM-0029`–`THM-0035` e `EXP-0014`, `EXP-0016`–`EXP-0020` para `VERIFIED_INFORMALLY` (`reviewStatus: "APPROVED"`), mantendo rigorosamente **zero** novas promoções a `FORMALLY_VERIFIED` até aprovação de `ci-lean.yml` remoto e revisão humana de Mateus Nunes. (3) Fechar integralmente em Lean 4 `THM-0030` (nível 2) e `THM-0035` (`LayerDeformation.lean`, 27 teoremas) e 100% do núcleo finito/algébrico de `THM-0027` (`PhaseCancellationsBridge.lean`, 16 teoremas), documentando explicitamente que o limite analítico $17/64$ depende de Mertens, Landau–Ramanujan e Erdős–Tenenbaum–Ford (ausentes no Mathlib v4.14.0) e não deve ser promovido a `FORMALLY_VERIFIED`. (4) Consolidar o artigo científico `papers/arithmetic-rotations/main.tex` separando explicitamente a teoria das rotações (`THM-0029`–`THM-0035`) do resultado analítico complementar de cancelamentos de fases (`THM-0027`), e integrá-lo ao workflow `.github/workflows/ci-latex.yml`.
- **Justificativa:** Eleva o rigor matemático, formal e bibliográfico do bloco `INV-0003` / `QST-0004` / `QST-0012` sem abrir novas frentes especulativas nem enfraquecer qualquer critério de certificação.

## DEC-0037 · 27/12/2026 · Promoção Formal Exclusiva de `THM-0030`, `THM-0034` e `THM-0035` (`REV-0023` / `SES-0062`)
- **Data:** 2026-12-27 (`SES-0062`, branch `research/formal-promotion-qst0004` reconciliada sobre `31514dc98b34975b0f2eebcca4f92cc211c337aa`)
- **Decisão:** Após auditoria semântica cláusula a cláusula (`REV-0023`) de `REV-0021` e da declaração `D_mul_two_prime_ne_gap` (PR #65), execução local de `lake build` + `AuditAxioms.lean` (232/232 declarações, 0 violações, somente `[propext, Classical.choice, Quot.sound]`) sobre o commit auditado `b6b964b3d44af518ef4213164ca9371b85ea4db0` (ajuste exclusivo de 1 linha de comentário `/-!` em `LayerDeformation.lean:23` preservando `validate-registry.mjs` intacto) e conferência dos workflows remotos verdes na `main` (`52058879272`, `52055096942`, `52053745681`), propor em PR exclusivo a promoção a `FORMALLY_VERIFIED` (`verifiedCommit = b6b964b3d44af518ef4213164ca9371b85ea4db0`, `semanticMatchVerified = true`) exclusivamente de `THM-0030`, `THM-0034` e `THM-0035`, preservando integralmente a Biblioteca de Provas do PR #69 (`SES-0063`). Manter explicitamente fora da promoção `THM-0029`, `THM-0027` e `THM-0031`–`THM-0033`. Reservar `REV-0023`, `SES-0062` e `DEC-0037` sem colisão com `main` e todos os PRs abertos, aguardando aprovação humana para merge.
- **Justificativa:** Separa estritamente autoria de código formal, revisão semântica e deliberação de promoção, garantindo certificação integral sem concessões e compatibilidade plena com a Biblioteca de Provas.

## DEC-0038 · 27/12/2026 · Aprovação do protocolo v1.1 e reconciliação factual de governança

- **Decisão:** aplicar as duas emendas autorizadas de DEC-0017 em PR dedicado de governança, sem mudar workflows e sem autorização de gasto/merge automático. Registrar o Ruleset Main Protection [#29389691](https://github.com/SyncSavvy/prime-research-lab/rules/29389691) como ativo, com checks estritos, PR obrigatório, resolução de conversas, ausência de bypass e bloqueio de force push/exclusão. Não confundir ativação com conformidade integral: `required_approving_review_count=0` e `dismiss_stale_reviews_on_push=false` ainda divergem do alvo de DEC-0011. Não alterar configuração administrativa nesta sessão.
- **Justificativa:** substituir a informação obsoleta de Rulesets vazios por evidência direta, mantendo a exigência de aprovação humana e prevenindo falsa alegação de conformidade. A aplicação normativa de v1.1 na main depende de CI e integração manual; nenhum estado científico é modificado neste PR.

- **Complemento de execução:** A promoção restrita foi integrada pelo mantenedor no PR #70 (`a3a871a`); autorização explícita posterior permite executar, em seu nome, merges pontuais de PRs já revisados e com todos os checks aprovados, um por vez, sem auto-merge habilitado, sem gasto, sem modificar proteções ou ampliar escopo científico.

## DEC-0030 — Revisão Independente, Formalização Lean 4 e Consolidação de `QST-0004` / PR #49 (`REV-0017` / `SES-0038`)
- **Data:** 2026-12-19 (`SES-0038`, branch `research/qst-0004-circulos-fases`, sobre `9382a08`)
- **Decisão:** Aprofundar exclusivamente `INV-0003` e `QST-0004` sem abrir nova investigação `INV-XXXX` e sem modificar a branch do PR #47 (`9698c0e`, auditada separadamente na Seção 8 de `REV-0017`). Para evitar colisões com PR #46 (`LEM-0015`, `EXP-0011`, `INV-0011`) e com a branch concorrente `research/qst-0009-slow-wave-spectral-suppression` (`REV-0016`, `SES-0036`, `DEC-0029`, `THM-0025`, `EXP-0012`), alocar `REV-0017`, `SES-0038`, `DEC-0030`, `THM-0026` (`PROOF_PROPOSED`/`PENDING`/`IN_PROGRESS`) e `EXP-0013` (`UNDER_REVIEW`/`PENDING`), mantendo `QST-0004` estritamente `OPEN`. Formalizar os 22 teoremas finitos (geometria, tangência interna em quadrados, emparelhamento de multiplicidade máxima, reconstrução algébrica $m \ge 3$ e $m = 2$, contraexemplos $n = 66$ e $n = 360$, núcleo algébrico de $W_n(u)$ e identidade de fase coprima) em `formal/PrimeLab/Geometry/DiagonalCircles.lean` (`lake build` + `AuditAxioms.lean`: 149/149 declarações, 0 violações), mantendo `formalizationStatus: "IN_PROGRESS"` até aprovação efetiva de `ci-lean.yml` e revisão humana.
- **Justificativa:** Consolida os resultados de `SES-0037` com revisão adversarial independente, acrescenta reconstrução inteira para $m = 2$ e contraexemplo de multiplicidade espúria 3 em $n = 360$, valida paridade exata com `SyncSavvy/zeta-lab/src/math/diagonalCircles.ts` e preserva zero colisões de IDs entre PRs concorrentes.

- **Reconciliação posterior (27/12/2026):** PR #47 usa SES-0061/INB-0045. A reserva histórica de SES-0036 para a branch espectral conflita com a sessão já integrada; essa branch deverá renumerá-la antes de qualquer proposta de integração. THM-0025 continua reservado à proposta espectral; a proposta distinta do PR #57 foi renumerada para THM-0036. A contagem 149/149 é evidência histórica da sessão, não a contagem atual.

## DEC-0041 · 01/01/2027 · Triagem, Revisão Adversarial e Núcleo Lean 4 das Issues #87 e #88 (`INV-0003` / `QST-0004` / `SES-0072`)
- **Data:** 2027-01-01 (`SES-0072`, branch `research/inv-0003-staircase-helix-r2`, base `origin/main` `7798b19`)
- **Decisão:** (1) Alocar sem colisões com `main`, PR #80 (`INB-0049`/`SES-0070`/`DEC-0040`/`THM-0037`) e PR #85 (`INB-0050`/`SES-0071`) os identificadores `INB-0051` (Issue #87), `INB-0052` (Issue #88), `REV-0025`, `SES-0072` e `DEC-0041`. (2) Registrar integralmente a nota matemática em fluxo de triagem (`research/open-problems/QST-0004-escada-helice-r2.md`), a revisão adversarial (`research/reviews/2027-01-01-REV-0025.md`), a reprodução exata independente (`experiments/python/qst0004_staircase_helix_r2.py`) e os 15 teoremas formais em `formal/PrimeLab/Geometry/StaircaseHelixR2.lean` (expandindo `AuditAxioms.lean` de `265` para `280` declarações auditadas com `0` violações), **mantendo intactos `research/registry.json`, o volume aprovado *Collected Papers* e `research/publication-lock.json`** conforme exigido explicitamente nas Issues #87 e #88. (3) Incorporar os quatro achados adversariais: restrição obrigatória $a \in \mathbb{Z}$ para $s \ge 0$ (contraexemplo contínuo $n=4, a=6/5 \implies s=-1/5$), necessidade da altura $\Delta z$ da hélice a partir de $n=6$, teorema formalizado de separação estrita dos círculos externos para $c(n) \ge 3$, e contraexemplos de troca de ordem ($-65/32$) e máscara de divisibilidade ($O(\ln m / m) \to 0$).
- **Justificativa:** Fecha rigorosamente a fundamentação das Issues #87 e #88 e da implementação sincronizada no Zeta Lab (Issue #38), sem promover teoremas prematuramente, sem reivindicar ineditismo indevido e preservando 100% da integridade editorial dos volumes já aprovados.


