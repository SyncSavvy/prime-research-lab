# CHANGELOG.md

Todas as alterações relevantes do **Prime Research Lab** são registradas em ordem cronológica preservando integralmente o histórico científico e técnico.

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
