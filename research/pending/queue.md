# Fila de Pendências Científicas e Técnicas (`research/pending`)

Esta fila reflete `STATE.json` e `research/registry.json` após a auditoria `SES-0002` (`INB-0002`).

| Prioridade | ID | Tarefa | Bloqueio / Pré-requisito |
| :--- | :--- | :--- | :--- |
| P0 | `PR-BOOTSTRAP` | Fazer `git push` e abrir PR de `feat/initial-lab-infrastructure` → `main` para disparar CI real | `BLK-0003`: `gh` CLI ausente e HTTPS externo bloqueado por TLS neste host |
| P0 | `INV-0001` / `THM-0001` / `THM-0002` / `LEM-0001` / `LEM-0002` | Executar `lake build` + `audit-lean-axioms.mjs` no CI (`ci-lean.yml`) e registrar `verifiedCommit` + `semanticMatchVerified` | `BLK-0001`: `elan`/`lake` não instalado neste host Windows |
| P0 | `INV-0003` / `THM-0003` / `LEM-0003` | Validar `DivisorCount.lean` via `ci-lean.yml` + `audit-lean-axioms.mjs` | Idem (`BLK-0001`) |
| P1 | `QST-0001` (ex-`CON-0001`) | Expandir `EXP-0001` em pares $S$-suaves até formular desigualdade quantitativa falsificável | Pronta para execução (`READY`) |
| P2 | `THM-0004` | Formalizar identidade de Dirichlet $\sum c(n)n^{-s} = (\zeta(s)^2 + \zeta(2s))/2$ em Lean/Mathlib | Depende de módulos `LSeries` do Mathlib4 |
