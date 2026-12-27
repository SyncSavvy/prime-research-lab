# Fila de Pendências Científicas e Técnicas (`research/pending`)

Fila de revisão da consolidação.

| Prioridade | ID | Tarefa | Estado / Pré-requisito |
| :--- | :--- | :--- | :--- |
| P1 | `INV-0009` | Revisar o filtro de Hankel e a cauda aritmética | `OPEN` |
| P0 | `CI-LEAN-PR` | CI Lean na main do PR #4: run 49038362059, 26 declarações auditadas | `CONCLUÍDO` |
| P0 | `LEAN-PROMOTION` | THM-0001 e THM-0002: promoção integrada (PR #6, evidência REV-0004) | `INTEGRADO` |
| P0 | `PR-CONSOLIDATION` | PR #12 (`SES-0008` — Momentos Geométricos dos Divisores) integrado na `main` (`a5231dc`) | `INTEGRADO` |
| P1 | `ISSUE-19` | Grafo ampliado (#24) | `IMPLEMENTADO` |
| P0 | `ISSUE-22` / `PR-25` | `SES-0011` (`REV-0008`, `LEM-0010`, `LEM-0011`, `EXP-0007`, Lean 51/51) integrada na `main` (`5c54880`); `QST-0005` segue `OPEN` | `INTEGRADO` |
| P0 | `MAIN-PROTECTION` | Ativar proteção de branch (`Rulesets` / `Branch protection rules`) em `main` no GitHub exigindo PR, revisão humana e workflows obrigatórios sem bypass | `WAITING_HUMAN_ADMIN` (documentado em `CONTRIBUTING.md`) |
| P0 | `PROTOCOL-V1.1` | Revisar e aprovar `research/pending/protocol-v1.1-proposal.md` (`DEC-0017`) para comunicação via GitHub Issues e experimentos Wolfram opcionais | `WAITING_HUMAN_APPROVAL` |
| P1 | `ISSUE-21` | Dispatcher em modo de simulação por padrão (#23) | `IMPLEMENTADO` |
| P1 | `ISSUE-18` | Cards responsivos (#27) e ajuste dos avisos Lean | `IMPLEMENTADO` |
| P1 | `ISSUE-20` | Explorador A/B (#28) | `IMPLEMENTADO` |
| P1 | `ISSUE-16` | Catálogo científico (#17) | `IMPLEMENTADO` |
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

| P0 | `INV-0005-REVIEW` | Revisão independente externa (ChatGPT + Mateus) do PR `research/inv-0005-spectral-arithmetic` (`DEF-0009`–`0010`, `LEM-0009`, `THM-0013`–`0017`, `EXP-0006`, `ArithmeticSpectrum.lean`) e aprovação dos 3 workflows de CI | `WAITING_REVIEW` |
| P1 | `THM-0015-LINK-PR12` | Após merge do PR consolidado #12 (`1691ee6`), conectar explicitamente `DEF-0008`, `THM-0006` e `THM-0007` às dependências lógicas de `THM-0015` | `READY` (PR #12 integrado; revisar ligações) |
| P1 | `QST-0006` | Classificar os polos dos momentos primitivos $F_k^*(s) = F_k(s)/\zeta(2s - 2k)$ ($k \ge 1$) e estudar os resíduos de $C^*(s)$ em $\rho/2$ preservando distinção frente a Hilbert–Pólya | `READY` (`OPEN`) |
| P1 | THM-0030 / THM-0031 | Revisão independente do lema dos giros, níveis baixos, certificado de 44 passos e progressão de Dirichlet (EXP-0016). | PENDING |
| P1 | QST-0012 | Investigar distribuição assintótica, colisões e infinitude com só uma articulação. | OPEN |
| P1 | THM-0032 / EXP-0017 | Revisar as 873 classes, checar multiplicidades e estudar o caso de uma articulação. | PENDING |
| P1 | THM-0033 / EXP-0018 | Revisar os três certificados da cruz e a prova do mínimo de oito passos. | PENDING |
| P1 | THM-0034 / EXP-0019 | Revisão independente de REV-0019, níveis 0 e 1, passos até o quadrado e concordância com o Zeta Lab. | PENDING |
| P1 | `THM-0035` | Revisar critério, nível 4 e EXP-0020 | `WAITING_REVIEW` |
- P2 · INV-0011 · Revisão independente de LEM-0015 e reprodução de EXP-0011.
