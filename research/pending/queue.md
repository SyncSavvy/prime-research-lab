# Fila de Pendências Científicas e Técnicas (`research/pending`)

Esta fila reflete `STATE.json`, `research/pending/dispatcher-state.json` e `research/registry.json` após a reconciliação do PR #23 com `origin/main` (`0911a4f`, preservando `SES-0011`, PR #14, PR #24 e PR #25) e o ciclo de estabilização ENG/PUB/OPS.

| Prioridade | ID | Tarefa | Estado / Pré-requisito |
| :--- | :--- | :--- | :--- |
| P0 | `CI-LEAN-PR` | CI Lean na main do PR #4: run 49038362059, 26 declarações auditadas | `CONCLUÍDO` |
| P0 | `LEAN-PROMOTION` | THM-0001 e THM-0002: promoção integrada (PR #6, evidência REV-0004) | `INTEGRADO` |
| P0 | `PR-CONSOLIDATION` | PR #12 (`SES-0008` — Momentos Geométricos dos Divisores) integrado na `main` (`a5231dc`) | `INTEGRADO` |
| P0 | `ISSUE-19` / `PR-24` | Grafo de Dependências ampliado e navegável integrado na `main` (`0911a4f`; QA visual ao vivo pendente de `DevToolsActivePort`) | `INTEGRADO` (`QA_BROWSER_PENDING`) |
| P0 | `ISSUE-22` / `PR-25` | `SES-0011` (`REV-0008`, `LEM-0010`, `LEM-0011`, `EXP-0007`, Lean 51/51) integrada na `main` (`5c54880`); `QST-0005` segue `OPEN` | `INTEGRADO` |
| P0 | `MAIN-PROTECTION` | Ativar proteção de branch (`Rulesets` / `Branch protection rules`) em `main` no GitHub exigindo PR, revisão humana e workflows obrigatórios sem bypass | `WAITING_HUMAN_ADMIN` (documentado em `CONTRIBUTING.md`) |
| P0 | `PROTOCOL-V1.1` | Revisar e aprovar `research/pending/protocol-v1.1-proposal.md` (`DEC-0017`) para comunicação via GitHub Issues e experimentos Wolfram opcionais | `WAITING_HUMAN_APPROVAL` |
| P0 | `ISSUE-21` / `PR-23` | PR de governança do Task Dispatcher reconciliado (`feat/task-dispatcher-ops`, modos `SCI`/`ENG`/`PUB`/`ENG_PUB`/`AUTO`) para revisão humana | `WAITING_REVIEW` |
| P1 | `ISSUE-18` | PR dedicado de correção de overflow dos cards/badges (`feat/issue-18-card-overflow-fix`) | `WAITING_REVIEW` |
| P1 | `ISSUE-20` | PR dedicado de exploração interativa A/B ampliada 2D/3D dos eixos primos (`feat/issue-20-prime-axes-explorer`) | `WAITING_REVIEW` |
| P1 | `ISSUE-16` / `PR-17` | PR atualizado do catálogo científico vivo com filtros interativos e 16 resumos versionados (`feat/scientific-results-catalog`) | `WAITING_REVIEW` |
| P1 | `QST-0005` (Etapa 2) | Investigar módulos ímpares e equação diofantina $M_2(n) = (p^2+1)^2$ sobre candidatos sobreviventes (ChatGPT), mantendo `QST-0005` estritamente `OPEN` | `READY` (`OPEN`) |
| P1 | `THM-0006` / `LEM-0010` / `LEM-0011` | Após aprovação de `ci-lean.yml`, avaliar promoção formal de `THM-0006`, `LEM-0010` e `LEM-0011`, e formalizar direção reversa $G_k(n) = (2n)^k \Rightarrow n = p^2$ ($k \ge 1$) em `THM-0008` | `READY` |
| P1 | `THM-0010`..`THM-0012` | Revisão independente (`Reviewer`) dos 3 novos teoremas analíticos propostos (estrutura polar completa de $F_k$, otimalidade $\Omega$ de $E_k(X)$ e expansão suavizada de Mellin para $k = 1$) | `READY` (`PROOF_PROPOSED` / `PENDING`) |
| P1 | `QST-0004` | Estudar distribuição dos ângulos hiperbólicos $t = \ln(b/a)$, divisores próximos de $\sqrt{n}$ e estabilidade numérica de Newton (`LEM-0007`/`LEM-0008`) | `READY` |
| P1 | `QST-0003` | Revisar `LEM-0004`/`0005`/`0006` e reproduzir `EXP-0003`; estudar distribuição de custo mínimo $B_S(p)$ | `READY` |
| P1 | `LEM-0002` | Elevar partes (2)–(3) diretamente ao nível `transportedAdd` ($a = g + a'$, $b = g + b'$) em `TransportedAddition.lean` (`REV-0003`) | `READY` |
| P1 | `QST-0002` | Estudar previsibilidade das coordenadas primas sob $a \oplus b$ e distribuição de saltos $\Delta_p = (a \oplus b)_p - a_p$ quando $a_p = b_p$ (`INV-0002`) | `READY` |
| P1 | `QST-0001` (ex-`CON-0001`) | Expandir `EXP-0001` em pares $S$-suaves até formular desigualdade quantitativa falsificável | `READY` |
| P1 | `THM-0003` / `LEM-0003` | Formalizar bijeção completa de conjuntos finitos em `k² − h² = 4n` (`LEM-0003`) e ligar `divisorMoment_zero_eq_cFun` à paridade em `THM-0003` | `PENDING` |
| P2 | `THM-0004` / `THM-0007` | Formalizar séries de Dirichlet $F_0(s)$ e $F_k(s)$ em Lean/Mathlib | `PENDING` (depende de módulos `LSeries` do Mathlib4) |
