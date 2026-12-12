# Fila de Pendências Científicas e Técnicas (`research/pending`)

Esta fila reflete `STATE.json` e `research/registry.json`.

| Prioridade | ID | Tarefa | Bloqueio / Pré-requisito |
| :--- | :--- | :--- | :--- |
| P0 | `INV-0001` / `THM-0002` / `LEM-0001` | Executar `lake build` em `formal/` e inspecionar `#print axioms` | Lean 4 (`elan`/`lake`) não instalado neste host; workflow `ci-lean.yml` pronto para execução no GitHub Actions |
| P0 | `INV-0003` / `THM-0003` / `LEM-0003` | Validar formalização de `cFun` e `k² − h² = 4n` via `lake build` | Idem (`ci-lean.yml`) |
| P1 | `LEM-0002` | Revisão independente e formalização Lean da fatoração de suporte comum em $a \oplus b$ | Revisão pendente (`reviewStatus: PENDING`) |
| P1 | `CON-0001` | Formular hipótese quantitativa testável para emergência de novos primos em $a \oplus b$ | Expandir experimento `EXP-0001` sobre pares $S$-suaves |
| P2 | `THM-0004` | Formalizar identidade de Dirichlet $\sum c(n)n^{-s} = (\zeta(s)^2 + \zeta(2s))/2$ em Lean/Mathlib | Depende de módulos `LSeries` do Mathlib4 |
