# CONTEXT.md — Memória Cumulativa de Continuidade

> Última atualização: 2026-12-12 | Sessão: `SES-0001` | Branch: `feat/initial-lab-infrastructure`

## Estado Atual do Laboratório

A infraestrutura inicial completa do **Prime Research Lab** foi implementada conforme a Seção 10 de `prompt.txt`:

1. **Interface Web (Astro Starlight + React + TypeScript + MDX + KaTeX):** configurada na raiz (`package.json`, `astro.config.mjs`), executável por `npm run dev`, com página principal `Investigations`, 14 componentes científicos reutilizáveis (incluindo `MultiplicativeSpace`, `DivisorGeometry`, `PrimeFactorization`, `DependencyGraph`, `LeanProof`) e cobertura de todas as 12 linhas de pesquisa.
2. **Registro Canônico (`research/registry.json`):** 23 unidades atômicas (`DEF-0001`..`DEF-0006`, `THM-0001`..`THM-0005`, `LEM-0001`..`LEM-0003`, `CON-0001`, `OPN-0001`..`OPN-0002`, `INV-0001`..`INV-0004`, `EXP-0001`..`EXP-0002`) validadas por `research/schemas/registry.schema.json` e `scripts/validate-registry.mjs` (esquema, caminhos, DAG acíclico e bloqueio anti-falsificação de `FORMALLY_VERIFIED`).
3. **Formalização Lean 4 + Mathlib (`formal/`):** projeto Lake configurado em `leanprover/lean4:v4.14.0` + Mathlib `v4.14.0` com provas escritas sem `sorry` em `PositiveNaturals.lean`, `ExponentMonoid.lean`, `DivisorCount.lean` e `DirichletBridge.lean`. **Importante:** `elan`/`lake` não estava instalado nesta máquina local, portanto todos os módulos estão honestamente em `formalizationStatus: "IN_PROGRESS"` até execução real de `lake build` (local ou via `.github/workflows/ci-lean.yml`).
4. **Artigos LaTeX (`papers/`):** `bibliography.bib` compartilhada e manuscritos em `multiplicative-geometry/`, `divisor-geometry/` e `riemann-zeta/`.
5. **Experimentos Computacionais (`experiments/`):** `EXP-0001` (TypeScript, pares exatos) e `EXP-0002` (Python, $n \le 10\,000$ e somas parciais de Dirichlet).
6. **Agentes & CI (`agents/`, `.github/`):** 6 papéis independentes, orquestrador manual/dry-run sem credenciais no código, workflows com permissões mínimas e templates de PR/Issue.

## Pontos Críticos para a Próxima IA

- **Não promover a `FORMALLY_VERIFIED` sem `lake build` real** + saída de `#print axioms` + registro de `verifiedCommit`.
- **Preservar o caso de fronteira $n = 1$** (`research/refuted/2026-12-12-edge-case-n1.md`) sempre que $\lfloor 1/c(n) \rfloor$ for usado.
- **Fila prioritária imediata:** consultar `STATE.json` e `research/pending/queue.md`.
- **Registros canônicos de referência:** `research/registry.json`, `research/sessions/2026-12-12-SES-0001.md`, `DECISIONS.md`, `ROADMAP.md`.
