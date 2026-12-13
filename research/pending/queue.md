# Fila de Pendências Científicas e Técnicas (`research/pending`)

Esta fila reflete `STATE.json`, `research/pending/dispatcher-state.json` e `research/registry.json` após a sessão `SES-0010` (Dispatcher Issue #21 + ciclo único `AUTO` executando Issue #19).

| Prioridade | ID | Tarefa | Estado / Pré-requisito |
| :--- | :--- | :--- | :--- |
| P0 | `CI-LEAN-PR` | CI Lean na main do PR #4: run 49038362059, 26 declarações auditadas | `CONCLUÍDO` |
| P0 | `LEAN-PROMOTION` | THM-0001 e THM-0002: promoção integrada (PR #6, evidência REV-0004) | `INTEGRADO` |
| P0 | `PR-CONSOLIDATION` | PR #12 (`SES-0008` — Momentos Geométricos dos Divisores) integrado na `main` (`a5231dc`) | `INTEGRADO` |
| P0 | `MAIN-PROTECTION` | Ativar proteção de branch (`Rulesets` / `Branch protection rules`) em `main` no GitHub exigindo PR, revisão humana e workflows obrigatórios sem bypass | `WAITING_HUMAN_ADMIN` (documentado em `CONTRIBUTING.md`) |
| P0 | `PROTOCOL-V1.1` | Revisar e aprovar `research/pending/protocol-v1.1-proposal.md` (`DEC-0017`) para comunicação via GitHub Issues e experimentos Wolfram opcionais | `WAITING_HUMAN_APPROVAL` |
| P0 | `ISSUE-21` | PR de governança do Task Dispatcher (`feat/task-dispatcher-ops`) para revisão humana | `WAITING_REVIEW` |
| P1 | `ISSUE-19` | PR independente do Grafo de Dependências ampliado e navegável (`feat/issue-19-dependency-graph-viewport`) | `WAITING_REVIEW` |
| P1 | `ISSUE-18` | Corrigir overflow dos cards de investigação (próximo ciclo `ENG` após coordenação com PR #13 em `investigations/index.mdx`) | `BLOCKED` (`CONCURRENT_PR_FILE_CONFLICT` com PR #13) |
| P1 | `ISSUE-20` | Expandir exploração interativa A/B dos eixos primos (próximo ciclo `ENG` livre) | `READY` |
| P1 | `THM-0006` / `THM-0008` | Após aprovação de `ci-lean.yml` no PR consolidado, avaliar promoção formal de `THM-0006` e formalizar direção reversa $G_k(n) = (2n)^k \Rightarrow n = p^2$ ($k \ge 1$) em `THM-0008` | `READY` (após CI do PR consolidado) |
| P1 | `THM-0010`..`THM-0012` | Revisão independente (`Reviewer`) dos 3 novos teoremas analíticos propostos (estrutura polar completa de $F_k$, otimalidade $\Omega$ de $E_k(X)$ e expansão suavizada de Mellin para $k = 1$) | `READY` (`PROOF_PROPOSED` / `PENDING`) |
| P1 | `QST-0005` | Investigar obstáculos diofantinos para colisões de $M_2(n)$ e estender busca exata além de $N = 2.000.000$ (mantendo injetividade estritamente `OPEN`) | `READY` (`OPEN`) |
| P1 | `QST-0004` | Estudar distribuição dos ângulos hiperbólicos $t = \ln(b/a)$, divisores próximos de $\sqrt{n}$ e estabilidade numérica de Newton (`LEM-0007`/`LEM-0008`) | `READY` |
| P1 | `QST-0003` | Revisar `LEM-0004`/`0005`/`0006` e reproduzir `EXP-0003`; estudar distribuição de custo mínimo $B_S(p)$ | `READY` |
| P1 | `LEM-0002` | Elevar partes (2)–(3) diretamente ao nível `transportedAdd` ($a = g + a'$, $b = g + b'$) em `TransportedAddition.lean` (`REV-0003`) | `READY` |
| P1 | `QST-0002` | Estudar previsibilidade das coordenadas primas sob $a \oplus b$ e distribuição de saltos $\Delta_p = (a \oplus b)_p - a_p$ quando $a_p = b_p$ (`INV-0002`) | `READY` |
| P1 | `QST-0001` (ex-`CON-0001`) | Expandir `EXP-0001` em pares $S$-suaves até formular desigualdade quantitativa falsificável | `READY` |
| P1 | `THM-0003` / `LEM-0003` | Formalizar bijeção completa de conjuntos finitos em `k² − h² = 4n` (`LEM-0003`) e ligar `divisorMoment_zero_eq_cFun` à paridade em `THM-0003` | `PENDING` |
| P2 | `THM-0004` / `THM-0007` | Formalizar séries de Dirichlet $F_0(s)$ e $F_k(s)$ em Lean/Mathlib | `PENDING` (depende de módulos `LSeries` do Mathlib4) |
