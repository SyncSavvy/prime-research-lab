# Fila de Pendências Científicas e Técnicas (`research/pending`)

Esta fila reflete `STATE.json` e `research/registry.json` após a sessão `SES-0003` (`INB-0003`).

| Prioridade | ID | Tarefa | Estado / Pré-requisito |
| :--- | :--- | :--- | :--- |
| P0 | `CI-LEAN-PR` | Abrir PR de `research/inv-0002-lean-build-fixes` → `main` e confirmar aprovação real de `ci-lean.yml` (`lake build` + `audit-lean-axioms`) no GitHub Actions | `READY` (nenhum item promovido a `FORMALLY_VERIFIED` antes do CI verde) |
| P0 | `MAIN-PROTECTION` | Ativar proteção de branch (`Rulesets` / `Branch protection rules`) em `main` no GitHub exigindo PR, revisão humana e workflows obrigatórios sem bypass | `WAITING_HUMAN_ADMIN` (documentado em `CONTRIBUTING.md`) |
| P1 | `LEM-0002` | Elevar partes (2)–(3) diretamente ao nível `transportedAdd` ($a = g + a'$, $b = g + b'$) em `TransportedAddition.lean` (`REV-0003`) | `READY` |
| P1 | `QST-0002` | Estudar previsibilidade das coordenadas primas sob $a \oplus b$ e distribuição de saltos $\Delta_p = (a \oplus b)_p - a_p$ quando $a_p = b_p$ (`INV-0002`) | `READY` (critério base formalizado em `expVec_add_jump_iff` e `expVec_add_two_strict_jump`) |
| P1 | `QST-0001` (ex-`CON-0001`) | Expandir `EXP-0001` em pares $S$-suaves até formular desigualdade quantitativa falsificável | `READY` |
| P1 | `THM-0003` / `LEM-0003` | Formalizar paridade de $\tau(n)$ para quadrados (`THM-0003` parte 1) e bijeção completa de conjuntos finitos em `k² − h² = 4n` (`LEM-0003`) (`REV-0003`) | `PENDING` |
| P2 | `THM-0004` | Formalizar identidade de Dirichlet $\sum c(n)n^{-s} = (\zeta(s)^2 + \zeta(2s))/2$ em Lean/Mathlib | `PENDING` (depende de módulos `LSeries` do Mathlib4) |
