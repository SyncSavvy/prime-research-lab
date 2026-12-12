# CHANGELOG.md

Todas as alterações relevantes do **Prime Research Lab** são registradas em ordem cronológica preservando integralmente o histórico científico e técnico.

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
