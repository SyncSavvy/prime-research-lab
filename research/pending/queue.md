# Fila de Pendências Científicas e Técnicas (`research/pending`)

Esta fila reflete `STATE.json` e `research/registry.json` após a sessão `SES-0009` (`INV-0005` — Geometria Espectral da Aritmética, PR independente sem colisões com o PR #12).

| Prioridade | ID | Tarefa | Estado / Pré-requisito |
| :--- | :--- | :--- | :--- |
| P0 | `CI-LEAN-PR` | CI Lean na main do PR #4: run 49038362059, 26 declarações auditadas | `CONCLUÍDO` |
| P0 | `LEAN-PROMOTION` | THM-0001 e THM-0002: promoção registrada nesta branch, evidência REV-0004 | `INTEGRADO` (PR #6, CI aprovado) |
| P0 | `MAIN-PROTECTION` | Ativar proteção de branch (`Rulesets` / `Branch protection rules`) em `main` no GitHub exigindo PR, revisão humana e workflows obrigatórios sem bypass | `WAITING_HUMAN_ADMIN` (documentado em `CONTRIBUTING.md`) |
| P0 | `INV-0005-REVIEW` | Revisão independente externa (ChatGPT + Mateus) do PR `research/inv-0005-spectral-arithmetic` (`DEF-0009`–`0010`, `LEM-0009`, `THM-0013`–`0017`, `EXP-0006`, `ArithmeticSpectrum.lean`) e aprovação dos 3 workflows de CI | `WAITING_REVIEW` |
| P1 | `THM-0015-LINK-PR12` | Após merge do PR consolidado #12 (`1691ee6`), conectar explicitamente `DEF-0008`, `THM-0006` e `THM-0007` às dependências lógicas de `THM-0015` | `PENDING` (aguarda merge PR #12) |
| P1 | `QST-0006` | Classificar os polos dos momentos primitivos $F_k^*(s) = F_k(s)/\zeta(2s - 2k)$ ($k \ge 1$) e estudar os resíduos de $C^*(s)$ em $\rho/2$ preservando distinção frente a Hilbert–Pólya | `READY` (`OPEN`) |
| P1 | `LEM-0002` | Elevar partes (2)–(3) diretamente ao nível `transportedAdd` ($a = g + a'$, $b = g + b'$) em `TransportedAddition.lean` (`REV-0003`) | `READY` |
| P1 | `QST-0002` | Estudar previsibilidade das coordenadas primas sob $a \oplus b$ e distribuição de saltos $\Delta_p = (a \oplus b)_p - a_p$ quando $a_p = b_p$ (`INV-0002`) | `READY` (critério base formalizado em `expVec_add_jump_iff` e `expVec_add_two_strict_jump`) |
| P1 | `QST-0001` (ex-`CON-0001`) | Expandir `EXP-0001` em pares $S$-suaves até formular desigualdade quantitativa falsificável | `READY` |
| P1 | `QST-0003` | Revisar `LEM-0004`/`0005`/`0006` e reproduzir `EXP-0003`; estudar distribuição de custo mínimo $B_S(p)$ | `READY` |
| P1 | `THM-0003` / `LEM-0003` | Formalizar paridade de $\tau(n)$ para quadrados (`THM-0003` parte 1) e bijeção completa de conjuntos finitos em `k² − h² = 4n` (`LEM-0003`) (`REV-0003`) | `PENDING` |
| P2 | `THM-0004` / `THM-0014` | Formalizar identidades analíticas de séries de Dirichlet ($C(s)$, $C^*(s)$, $F_k(s)$) em Lean/Mathlib via `LSeries` | `PENDING` (depende de módulos `LSeries` do Mathlib4) |
