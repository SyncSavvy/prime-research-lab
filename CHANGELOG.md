# CHANGELOG.md

## [0.1.8] — 2026-12-13 (`research/inv-0005-spectral-arithmetic` / `SES-0009` — Geometria Espectral da Aritmética, PR independente)
- **Nova Investigação (`INV-0005`, `INB-0007`, `REV-0007`, `DEC-0019`):** Conecta `INV-0001`, `INV-0003` e `INV-0004` em PR independente sem colisões com o PR #12 (31 → 42 registros: `INV-0005`, `DEF-0009`–`DEF-0010`, `LEM-0009`, `THM-0013`–`THM-0017`, `QST-0006`, `EXP-0006`).
- **Revisão Matemática & Fronteiras:** Enquadramento na literatura do gás de Riemann (Julia 1990, Spector 1990, Bakas–Bowick 1991, Bost–Connes 1995), isometrias $T_p$, prova functorial de $C(s)$ e $F_k(s)$, fatoração unitária $W$ dando $C^*(s) = \frac{1}{2}(\zeta(s)^2/\zeta(2s)+1)$, cancelamento em $s = -2j$ pares, polos em $s = -(2j-1)$, equivalência estritamente condicional com a RH (sem validar provas recentes) e distinção frente a Hilbert–Pólya.
- **Experimento Reproduzível (`EXP-0006`):** `experiments/python/spectral_arithmetic_exp.py` → `experiments/results/exp-0006-spectral-arithmetic.json` (0 discrepâncias exatas em $N \le 10.000$ e 10.000 pares de momentos, mais checagem numérica de traços e polos).
- **Lean 4 (`formal/PrimeLab/Spectral/ArithmeticSpectrum.lean`):** 13 teoremas finitos sem `sorry` auditados em `AuditAxioms.lean` (mantidos em `IN_PROGRESS` até aprovação do CI no PR).
- **Visualização, MDX & LaTeX:** `src/lib/spectral.ts`, `SpectralExplorer.tsx`, `spectral-arithmetic.mdx`, `inv-0005-spectral-arithmetic.mdx`, `papers/spectral-arithmetic/main.tex` (incluído em `ci-latex.yml`) e `tests/spectral.test.ts`.

## [0.1.5] — 2026-12-12 (SES-0006, proposta)
- Frente de acessibilidade prima: definição de reticulado e custo, três provas propostas e QST-0003.
- EXP-0003 executado em Python, resultados exatos e script reproduzível; novo dossiê ligado a INV-0002.


## [0.1.4] — 2026-12-12 (SES-0005, proposta)
- Evidência real do CI Lean no commit `219e565c3ba9482beec37252c90f24d006c398e9` (run 49038362059); promoção proposta de THM-0001 e THM-0002 com REV-0003, SHA e axiomas auditados.
- Sincronização de STATE, contexto, fila, roadmap, painel e teste de contagem; preservadas todas as lacunas formais.
- CI Lean e LaTeX passam a executar em todo PR/push na main, sem alterar gates; proteção administrativa e revisão humana ainda necessárias.


Todas as alterações relevantes do **Prime Research Lab** são registradas em ordem cronológica preservando integralmente o histórico científico e técnico.

## [0.1.3] — 2026-12-12 (`feat/observatory-interface-redesign` / `SES-0004` — Interface de Observatório Matemático Vivo)

### Adicionado e Aprimorado
- **Camada de Explicação Humana e Observatório Vivo (`src/components/research/`):**
  - Criados `LabStatePanel.astro` (*Estado do Laboratório* com 4 pilares científicos e barras de progresso derivados ao vivo de `research/registry.json` + `STATE.json`), `RecentDiscoveries.astro` (*Descobertas e Avanços Recentes*) e `HowToReadLab.astro` (*Como Ler Este Laboratório*, legenda visual de status e 3 trilhas de leitura).
  - Adicionados `getLabState()`, `getObservatorySnapshot()`, `REVIEW_LABELS`, `ORIGINALITY_LABELS` e `TYPE_LABELS` em `src/lib/registry.ts` (com teste unitário em `tests/registry.test.ts`).
- **Hero, Painel de Investigações e Leitura Matemática (`src/styles/custom.css`, `src/content/docs/`, `src/components/`):**
  - Refinada a atmosfera visual de laboratório/observatório em temas escuro e claro (sem exagero sci-fi), preservando integralmente navegação, visualizações interativas e rigor matemático.
  - Aprimorados `index.mdx` e `investigations/index.mdx` com cards ricos de investigação, panorama *Revisados vs. Em Formalização vs. Em Aberto*, mapa em grid das 12 linhas permanentes (sincronizado com `QST-0001`/`QST-0002`) e proteção `not-content` para alinhamento limpo de grids no Starlight.
  - Polidos todos os componentes matemáticos e formais (`Definition`, `Theorem`, `Lemma`, `Proof`, `Conjecture`, `OpenProblem` diferenciando `QST` de `OPN`, `Counterexample`, `LeanProof`, `ResearchStatus`, `ResearchHistory`) com chips clicáveis de dependências e conforto visual em KaTeX.

## [0.1.2] — 2026-12-12 (`research/inv-0002-lean-build-fixes` / `SES-0003` — Correção Lean 4, Custos por Modelo, Contexto Rico & `QST-0002`)

### Corrigido e Adicionado
- **Compilação Formal Lean 4.14.0 + Mathlib v4.14.0 (`formal/`):**
  - Corrigidos todos os erros do workflow `49024193594`: `DivisorCount.lean:26` (`rfl` redundante removido), `DivisorCount.lean:52` (prova direta com `Finset.eq_of_subset_of_card_le` + `Nat.prime_def`), `ExponentMonoid.lean:22,25` (`noncomputable def` em `basisVec` e `primeTrans`).
  - Corrigidos erros subsequentes reais em `TransportedAddition.lean` (`Nat.support_factorization` e helper `expVec_eq_zero_of_not_prime` no lugar de `Nat.factorization_eq_zero_of_not_prime`), eliminando também avisos de variáveis não utilizadas.
  - Adicionados teoremas sem `sorry`: `expVec_phi`, `transportedAdd_min_le`, `transportedAdd_eq_min_of_ne`, `expVec_add_jump_iff` e `expVec_add_two_strict_jump`, todos auditados em `AuditAxioms.lean` (exclusivamente `propext`, `Classical.choice`, `Quot.sound`).
  - Adicionado `formal/lake-manifest.json` fixado em Mathlib `v4.14.0` e revisão semântica independente `research/reviews/2026-12-12-REV-0003.md`. Nenhum resultado promovido a `FORMALLY_VERIFIED` antes da aprovação efetiva do CI Lean no PR.
- **Nova Direção em `INV-0002` (`QST-0002`, `INB-0003`):** Registrada questão canônica `QST-0002` sobre previsibilidade das coordenadas primas sob $a \oplus b$ e condições necessárias e suficientes para incrementos de valoração quando $a_p = b_p$, sincronizada em `research/registry.json`, `addition-vs-multiplication.mdx` e `inv-0002-transported-addition.mdx`.
- **Orquestrador de Agentes (`agents/orchestrator/`):** Substituída contabilização fixa de custos por configuração específica por modelo (`pricing.ts`, suportando `DEFAULT_MODEL_PRICING`, prefixos de snapshots e `AGENT_MODEL_PRICING_JSON`) e adicionado construtor de contexto matemático rico (`context.ts`), com cobertura de testes unitários em `tests/orchestrator.test.ts`.
- **Governança e Compatibilidade:** Atualizado `STATE.json` (removendo pendências obsoletas do PR #2), confirmada presença de `SES-0002.md` na `main` (via PR #3), documentada proteção de branch `main` em `CONTRIBUTING.md`/`DEC-0011` e adicionado `.gitattributes` para fins de linha LF em `scripts/*.mjs` e `*.lean`.

## [0.1.1] — 2026-12-12 (`feat/initial-lab-infrastructure` / `SES-0002` — Consolidação & Auditoria)

### Alterado e Adicionado
- **Ingestão de Auditoria:** Arquivada em `research/inbox/2026-12-12-INB-0002.md`.
- **Revisão & Formalização de `LEM-0002`:** Revisado independentemente (`research/reviews/2026-12-12-REV-0002.md`, rev 2, corrigindo ambiguidades de subtração no monoide, salto em $a_p = b_p$ e caso $a = b = 0$) e formalizado sem `sorry` em `formal/PrimeLab/Primes/TransportedAddition.lean`.
- **Correções Estáticas em Lean 4 + Auditoria de Axiomas:** Corrigidos `ExponentMonoid.lean` (`Function.iterate_succ_apply'`), `DivisorCount.lean` (`rfl`) e `DirichletBridge.lean` (`import Mathlib.Tactic.NormNum`); adicionados `formal/PrimeLab/AuditAxioms.lean` e `scripts/audit-lean-axioms.mjs` (integrado ao `ci-lean.yml`).
- **Reclassificação Científica:** `CON-0001` preservado como `SUPERSEDED` e substituído por `QST-0001` (`type: "research_question"`); corrigido o limite documentado de `EXP-0001` para `N ≤ 120`.
- **Gates de Registro:** `scripts/validate-registry.mjs` agora verifica existência real do símbolo Lean declarado, whitelist de axiomas e exige `verifiedCommit` (SHA) + `semanticMatchVerified: true` + `reviewStatus: "APPROVED"` para `FORMALLY_VERIFIED`.
- **Orquestrador & Provedor IA:** Adicionados `agents/orchestrator/governance.ts`, reserva de orçamento prévia à execução (`BLOCKED_BUDGET`), bloqueio explícito por dependências não verificadas (`BLOCKED_UNVERIFIED_DEPS`), concorrência controlada, persistência JSON e `OpenAICompatibleProvider` com trava dupla (execução paga desativada por padrão).
- **Segurança:** `scripts/ingest-chatgpt.mjs` equipado com scanner anti-segredos/PII e sanitização YAML; workflows em `.github/workflows/` endurecidos com `persist-credentials: false`, sanitização via `env:` e verificação anti-`.env`.

## [0.1.0] — 2026-12-12 (`feat/initial-lab-infrastructure` / `SES-0001`)

### Adicionado
- **Interface Web Científica:** Astro 5 Starlight + React + TypeScript + MDX + KaTeX com página principal `Investigations`, 12 linhas de pesquisa, 4 dossiês de investigação (`INV-0001`..`INV-0004`) e 14 componentes científicos reutilizáveis (incluindo `MultiplicativeSpace`, `DivisorGeometry`, `PrimeFactorization`, `DependencyGraph`, `LeanProof`).
- **Memória e Registro Canônico:** `research/registry.json` (23 registros com IDs permanentes), `research/schemas/registry.schema.json`, `scripts/validate-registry.mjs` (Schema + caminhos + DAG acíclico + gate anti-falsificação), `scripts/check-lean-policy.mjs`, `scripts/ingest-chatgpt.mjs`.
- **Caso de Fronteira Preservado:** `research/refuted/2026-12-12-edge-case-n1.md` documentando o contraexemplo $n = 1$ no filtro ingênuo $\lfloor 1/c(n) \rfloor$.
- **Lean 4 + Mathlib:** `formal/lean-toolchain`, `formal/lakefile.toml` (`v4.14.0`), `formal/AGENTS.md` e módulos sem `sorry` (`PositiveNaturals.lean`, `ExponentMonoid.lean`, `DivisorCount.lean`, `DirichletBridge.lean`).
- **LaTeX (`papers/`):** `bibliography.bib` compartilhada e manuscritos em `multiplicative-geometry/`, `divisor-geometry/` e `riemann-zeta/`.
- **Experimentos (`experiments/`):** `EXP-0001` (TypeScript) e `EXP-0002` (Python) com resultados reproduzíveis em `experiments/results/`.
- **Agentes & Governança (`agents/`, `.github/`):** 6 papéis independentes, orquestrador manual/dry-run com orçamento/retries/timeout/cancelamento, 4 workflows GitHub Actions e templates de PR/Issue.
- **Documentação de Continuidade:** `AGENTS.md`, `README.md`, `RESEARCH.md`, `CONTEXT.md`, `STATE.json`, `ROADMAP.md`, `DECISIONS.md`, `CONTRIBUTING.md` e registro de sessão `research/sessions/2026-12-12-SES-0001.md`.
