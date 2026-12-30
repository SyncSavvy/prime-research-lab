# Fila de Pendências Científicas e Técnicas (`research/pending`)

Fila reconciliada em SES-0067. READY se refere à tarefa de revisão. Os estados científicos são os de research/registry.json.

| Prioridade | ID | Tarefa | Estado / Pré-requisito |
| :--- | :--- | :--- | :--- |
| P0 | `THM-0024` / `QST-0009` | Revisar a [identidade de interfaces](../open-problems/QST-0009/SES-0067-interfaces.md), estimar somas de borda e controlar o termo cruzado. Permanecem abertas a largura ótima, a equivalência energética e a taxa residual. | `READY` · `CHANGES_REQUESTED` |
| P1 | `THM-0027` | Consultar MathSciNet e zbMATH antes de submissão. A densidade permanece informal. | `READY` |
| P1 | `INV-0009` | Revisar condicionantes numéricas de Hankel até ordem 128, separadamente do corte escalar. | `READY` |
| P1 | `THM-0018`–`0020` e `LEM-0012`–`0013` | Concluir revisão analítica à luz de REV-0024. | `READY` |
| P1 | `THM-0021`–`0023` | Deliberar sobre elegibilidade após revisão aprovada. | `PROOF_PROPOSED` |
| P1 | `THM-0026` / `EXP-0013` | Revisão independente do argumento geométrico e analítico e da evidência experimental. | `READY` |
| P0 | `PR-73` | Integrado em de76fd0. Web, Lean, LaTeX e publicação aprovados na main. | `CONCLUÍDO` |
| P0 | `CI-LEAN-PR` | CI Lean na main do PR #4: run 49038362059, 26 declarações auditadas | `CONCLUÍDO` |
| P0 | `LEAN-PROMOTION` | THM-0001 e THM-0002: promoção integrada (PR #6, evidência REV-0004) | `INTEGRADO` |
| P0 | `PR-CONSOLIDATION` | PR #12 (`SES-0008` — Momentos Geométricos dos Divisores) integrado na `main` (`a5231dc`) | `INTEGRADO` |
| P1 | `ISSUE-19` | Grafo ampliado (#24) | `IMPLEMENTADO` |
| P0 | `ISSUE-22` / `PR-25` | `SES-0011` (`REV-0008`, `LEM-0010`, `LEM-0011`, `EXP-0007`, Lean 51/51) integrada na `main` (`5c54880`); `QST-0005` segue `OPEN` | `INTEGRADO` |
| P0 | `MAIN-PROTECTION` | Ruleset #29389691 **ativo**; checks estritos, PR e resolução de conversas, sem bypass, bloqueio de force push/exclusão. Resta alinhar 1 aprovação humana e descarte de aprovações antigas (0/false observados). | `WAITING_HUMAN_ADMIN` (somente controles residuais; DEC-0038) |
| P0 | `PROTOCOL-V1.1` | Emendas A/B autorizadas; aplicação via PR #71 após CI e autorização humana explícita. | `INTEGRADO` (vigência quando este registro está na main) |
| P1 | `ISSUE-21` | Dispatcher em modo de simulação por padrão (#23) | `IMPLEMENTADO` |
| P1 | `ISSUE-18` | Cards responsivos (#27) e ajuste dos avisos Lean | `IMPLEMENTADO` |
| P1 | `ISSUE-20` | Explorador A/B (#28) | `IMPLEMENTADO` |
| P1 | `ISSUE-16` | Catálogo científico (#17) | `IMPLEMENTADO` |
| P1 | `QST-0005` (Etapa 2) | Investigar módulos ímpares e equação diofantina $M_2(n) = (p^2+1)^2$ sobre candidatos sobreviventes (ChatGPT), mantendo `QST-0005` estritamente `OPEN` | `READY` (`OPEN`) |
| P1 | `THM-0006` / `LEM-0010` / `LEM-0011` | Após aprovação de `ci-lean.yml`, avaliar promoção formal de `THM-0006`, `LEM-0010` e `LEM-0011`, e formalizar direção reversa $G_k(n) = (2n)^k \Rightarrow n = p^2$ ($k \ge 1$) em `THM-0008` | `READY` |
| P1 | `THM-0010`..`THM-0012` | Revisão independente (`Reviewer`) dos 3 novos teoremas analíticos propostos (estrutura polar completa de $F_k$, otimalidade $\Omega$ de $E_k(X)$ e expansão suavizada de Mellin para $k = 1$) | `READY` (`PROOF_PROPOSED` / `PENDING`) |
| P1 | `QST-0004` | Revisar [fases relativas](../open-problems/QST-0004-fases-relativas.md) e estudar distribuição dos ângulos hiperbólicos $t = \ln(b/a)$, divisores próximos de $\sqrt{n}$ e estabilidade numérica de Newton (`LEM-0007`/`LEM-0008`) | `READY` |
| P1 | `QST-0003` | Revisar `LEM-0004`/`0005`/`0006` e reproduzir `EXP-0003`; estudar distribuição de custo mínimo $B_S(p)$ | `READY` |
| P1 | `LEM-0002` | Elevar partes (2)–(3) diretamente ao nível `transportedAdd` ($a = g + a'$, $b = g + b'$) em `TransportedAddition.lean` (`REV-0003`) | `READY` |
| P1 | `QST-0002` | Estudar previsibilidade das coordenadas primas sob $a \oplus b$ e distribuição de saltos $\Delta_p = (a \oplus b)_p - a_p$ quando $a_p = b_p$ (`INV-0002`) | `READY` |
| P1 | `QST-0001` (ex-`CON-0001`) | Expandir `EXP-0001` em pares $S$-suaves até formular desigualdade quantitativa falsificável | `READY` |
| P1 | `THM-0003` / `LEM-0003` | Formalizar bijeção completa de conjuntos finitos em `k² − h² = 4n` (`LEM-0003`) e ligar `divisorMoment_zero_eq_cFun` à paridade em `THM-0003` | `PENDING` |
| P2 | `THM-0004` / `THM-0007` | Formalizar séries de Dirichlet $F_0(s)$ e $F_k(s)$ em Lean/Mathlib | `PENDING` (depende de módulos `LSeries` do Mathlib4) |
| P1 | `INV-0005-REVIEW` | Revisão matemática externa dos resultados espectrais THM-0013 a THM-0017. | `READY` |
| P1 | `THM-0015-LINK-PR12` | DEF-0008, THM-0006 e THM-0007 constam em dependencies de THM-0015. | `CONCLUÍDO` |
| P1 | `QST-0006` | Classificar os polos dos momentos primitivos $F_k^*(s) = F_k(s)/\zeta(2s - 2k)$ ($k \ge 1$) e estudar os resíduos de $C^*(s)$ em $\rho/2$ preservando distinção frente a Hilbert–Pólya | `READY` (`OPEN`) |
| P1 | `THM-0030` / `THM-0034` / `THM-0035` | PR exclusivo de promoção formal (`REV-0023` / `SES-0062`, commit `b6b964b` sobre `31514dc`, 232 declarações, incl. `D_mul_two_prime_ne_gap`) | `INTEGRADO` (PR #70, `a3a871a`) |
| P1 | `THM-0031` | Revisado independentemente (`REV-0020`); formalização não iniciada (Dirichlet) | `VERIFIED_INFORMALLY` |
| P1 | `QST-0012` | Investigar distribuição assintótica, colisões e infinitude com só uma articulação. | `OPEN` |
| P1 | `THM-0032` / `EXP-0017` | Revisado independentemente (`REV-0020`); formalização não iniciada (TNP em PA) | `VERIFIED_INFORMALLY` |
| P1 | `THM-0033` / `EXP-0018` | Revisado independentemente (`REV-0020` + protocolo cego Issue #62); minimalidade em $n$ e infinitude seguem em `QST-0012` | `VERIFIED_INFORMALLY` |
| P2 | `THM-0037` / `DEF-0015` | Revisar a [prova dos extremos do custo em varetas](../theorems/THM-0037.md), a unidade, o exemplo de 12 e a correspondência com A063655. | `READY` · revisão pendente |
