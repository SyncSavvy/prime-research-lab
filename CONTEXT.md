# CONTEXT.md — Memória Cumulativa de Continuidade

## SES-0026 · 15/12/2026 · `INV-0009` Parte X (`REV-0012`): Translações Multiplicativas, Energia Local e Certificação Intervalar Pura de Ordem 256

- **Preservação integral da Parte VI (`REV-0011`) + autoauditoria da ordem 256:** Identificada lacuna metodológica em `8c71d2e` (sinais de $Z(t)$ avaliados em ponto flutuante) e **fechada ponta a ponta** com `mpmath.iv` 160 bits puro + Gabcke (1979) + Binet–Stirling (`audit_r256_true_interval.py`): certificados em intervalos puros **$r = 128$** ($M\varepsilon_{\text{sharp}} \le 0{,}0940$), **$r = 160$** ($0{,}1471$) e **$r = 256$** ($0{,}3845 < 1$, todos $g_i > 202{,}49 > 200$).
- **Parte X (`REV-0012`):** Auditadas (1)–(6), provado decaimento explícito de $J_q$ via Euler–Maclaurin (com refutação de $C = \mathbf{1}_{[0,\infty)}$), estabelecida equivalência precisa RH $\iff E(T) = O(T^A) \iff \lambda_E = 0$ (com hipóteses de não-anulamento de $\widehat{C}$ e regularidade), confirmada concordância de 5 dígitos entre $E(T)$ puramente aritmético e fórmula explícita, demonstrado cancelamento de Möbius de $502{,}088\times$ em $T=7$, refutadas monotonicidade por eixo primo (24/121 negativos) e passividade/Lyapunov direto ($\sigma_K > 1{,}18058$), construídos contraexemplos sintéticos ($\tilde{\zeta}$ e $f_\eta$) e realizada comparação com Nyman–Beurling e Alpöge–Sernau–Rubinstein sem importar RH.
- **Lean 4 (`MultiplicativeTranslationAlgebra.lean`):** 14 novos teoremas sem `sorry` (**124/124** declarações públicas auditadas em `AuditAxioms.lean`). Sem promoção de status nem merge.

## SES-0025 · 15/12/2026 · Revisão Adversarial `REV-0011` (`INV-0009` Parte VI) e Além da Ordem 128

- **Veredito (`REV-0011`, `research/inv-0009-part6-review-and-beyond`):** Demonstração da Parte VI (`INB-0017`) **aprovada e livre de circularidade com RH** (dependente apenas de Platt–Trudgian até $T = 2\times 10^{12}$).
- **Aperfeiçoamentos originais:** Cota incondicional de cauda **4× mais fina** ($\sum_{\gamma>T}|\lambda_a| < \frac{3\ln T}{2T} \approx 2{,}124\times 10^{-11}$ via $2TG(T^2) < \frac{1}{2}\ln T$); redução exponencial do corte de $Q_k^{(N)}$ para $N \ge 10^{5{,}6+3{,}4k}$ ($Q_k > (207\cdot 202{,}05^k)^{-1}$, $r_{\text{opt}} = 0{,}36$); reprodução independente via `mpmath.iv` 160 bits com 76 zeros novos ($B = 2{,}269\times 10^9$, $M\varepsilon_{\text{sharp}} \le 0{,}0482 < 1$) e **extensão incondicional certificada para $r = 160$ e $r = 256$** ($M\varepsilon_{\text{sharp}} \le 0{,}2823 < 1$, via produto de Wallis).
- **Missão 2 (10 avenidas):** Explicação pelo expoente de Jacobi $\beta = -1/2$ da função de Christoffel ($K_d(0,0) = O(d)$ linear), **Teorema da Barreira de Altura Finita** (contraexemplos sintéticos $F_{\sigma,\gamma_*}$ provando que eliminar todo limite $r_{\max}$ equivale à própria RH), contraexemplo de curvatura negativa $K_P < 0$ para $P=\{2,3,5\}$ sem linha crítica e catálogo de obstruções em `research/refuted/2026-12-15-inv0009-part6-obstructions.md`.
- **Lean 4:** 10 novos teoremas em `formal/PrimeLab/Geometry/HankelShiftPositivity.lean` (zero `sorry`), `lake build` OK, **110/110** declarações auditadas em `AuditAxioms.lean` com 0 violações. Nenhuma promoção de status nem merge.

## SES-0024 · 15/12/2026 · INV-0009, Parte VI

INB-0017 propõe positividade em todos os deslocamentos para matrizes até ordem 128. Usa Platt–Trudgian e interpolação intervalar. Ordem arbitrária e QST-0007 continuam em aberto. Sem promoção de status ou merge.

## SES-0023 · 15/12/2026 · Consolidação em revisão

Integra os candidatos #29 e #36 (inclui #33), REV-0009 e INV-0008. Preserva os 59 itens da base e reúne 71 IDs anteriores. INV-0009 é o 72º item, em investigação. Não há aprovação científica ou prova de RH.

## SES-0021 — Investigação `INV-0008`: Geometria Intrínseca do Espectro Aritmético Infinito (`research/intrinsic-arithmetic-geometry`)
- **Consolidação operacional (Fase 1):** Verificado que `PR #36` (`c7f84b2`) é superconjunto estrito de `PR #33` (`b98b5ec`); preservados PRs `#29`, `#33`, `#34`, `#35`, `#36` e branches `feat/ui-observatory-polish` (`3039ea6`) e `research/issue-37-divisor-wave-review` (`66d9b58`).
- **Ingestão e Revisão Adversarial (`INB-0015`, `REV-0010`, `DEC-0022`):** Auditadas as Partes I e II (`Curvatura_e_primos.pdf`, `curvatura_primos.py`, `Geometria_e_erro_de_Gauss.pdf`, `Experimentos_Gauss.zip`). Registro expandido de 59 → **69 itens** sem colisões (`INV-0008`, `DEF-0011`–`0012`, `LEM-0012`–`0013`, `THM-0018`–`0020`, `QST-0007`, `EXP-0008`). Confirmadas a métrica de Fubini–Study $d\ell^2 = V(s)(ds^2/4+dt^2)$, curvatura $K(s) = -2\operatorname{Var}_w(k\ln p)/V(s) < 0$, entropia $H'=-sV$, singularidade removível $K(1)=-4$ ($R_K \approx 2{,}30 > 1 = R_V$), limiar exato de mergulho isométrico de revolução em $\mathbb{R}^3$ ($s_{\mathrm{crit}} \approx 4{,}009364$), lema da primeira contribuição ausente, equação integral de Liouville, inversão racional livre de $\pi$ ($q \le 100, s \ge 1024$) e equivalência condicional RH $\iff \forall r \ge 1, H_r, H'_r \succ 0$ (com contraexemplos explícitos de simetria funcional e quebra de Hankel em $r=5$ para $\sigma = 0{,}05$).
- **Experimentos (`EXP-0008`) e Lean 4:** Reprodução verbatim confirmada (`gauss_601.csv` `max_abs_diff = 1,82e-12`); recuperação calibrada de **50 primos** (`s=500, dps=1300`) e **100 primos** (`s=1200, dps=3200`) via $K(s)$ e **50 primos** via Bernoulli racional (`s=2048`); momentos de Stieltjes sem zeros em 160 dígitos (36 dígitos de concordância com 250 zeros; $\det H_r, \det H'_r > 0$ para $r=1..10$; Li $\lambda_1..\lambda_{12} > 0$). 18 teoremas finitos formalizados em `formal/PrimeLab/Geometry/IntrinsicArithmeticGeometry.lean`, `lake build` OK, 82/82 declarações auditadas com 0 violações (mantidos em `IN_PROGRESS` até CI).

## SES-0014 · INV-0006 · 13/12/2026
Reconstrução por zeros, deslocamento acumulado e crivo até um milhão. Propostas aguardam revisão independente. QST-0005 permanece aberta. Ver research/sessions/2026-12-13-SES-0014.md.
## SES-0017 · INV-0007 · 14/12/2026
Adicionada investigação sobre os harmônicos do deslocamento logarítmico com experimento de intervalos para períodos de 2 a 8. Registro 61 nesta branch sobre o PR #33. Revisão independente pendente.
## SES-0018 · INV-0007 · 14/12/2026
Recuperação por fase em seis períodos. As 60000 janelas foram identificadas por resíduos, com nove verificações diretas adicionais. Proposta em revisão pendente no PR #36.

## SES-0013 — Experimentos das issues #15 e #26
Variância ordenada e coprima, crivo de M₂ e identidades finitas em revisão. Ver research/sessions/2026-12-13-SES-0013.md.

## SES-0012 — Integração de #13, #17 e reconciliação de #23
Preservados os 59 registros e as decisões DEC-0019 a DEC-0021. Fila operacional atualizada.

## Reconciliação de INV-0005 com SES-0011
- Preservados os 48 registros da main e 11 novos IDs de SES-0009 (59 no total), sem alterar estados científicos. CI combinado pendente.
## SES-0009 — Geometria Espectral da Aritmética (`INV-0005`, `research/inv-0005-spectral-arithmetic`, PR independente)
- Branch independente criada via Git worktree a partir de `origin/main` (`d18adda`) sem interferir no PR consolidado #12 (`1691ee6`, 3 checks verdes, aberto) nem no worktree de redesign visual.
- **Alocação sem colisões com PR #12 (`DEC-0019`):** reservadas todas as faixas do PR #12 (`DEF-0008`, `THM-0006`–`0012`, `LEM-0007`–`0008`, `QST-0004`–`0005`, `EXP-0004`–`0005`, `SES-0007`–`0008`, `DEC-0016`–`0018`); criados `INB-0007`, `REV-0007` e 11 novos registros canônicos (31 → **42 itens** nesta branch): `INV-0005`, `DEF-0009`–`DEF-0010`, `LEM-0009`, `THM-0013`–`THM-0017`, `QST-0006` e `EXP-0006`.
- **Revisão independente e literatura (`REV-0007`):** enquadramento rigoroso na literatura do gás de Riemann/primons (Julia 1990; Spector 1990; Bakas–Bowick 1991; Bost–Connes 1995); clarificação de que $T_p$ é isometria limitada ($\|T_p\|=1$, $T_p^*T_p=I$, $T_pT_p^*=P_{\{a_p \ge 1\}} \neq I$, distinta de $a_p^\dagger$) preservando $\mathcal{D}(H)$; demonstração functorial de $C(s)$ e $F_k(s) = \operatorname{Tr}(R^k e^{-s K_{\mathrm{sim}}})$ ($\operatorname{Re}(s) > 2k+1$); fatoração unitária $W : \mathcal{H} \widehat{\otimes} \mathcal{H}_{\mathrm{sim}}^* \xrightarrow{\sim} \mathcal{H}_{\mathrm{sim}}$ dando $C^*(s) = \frac{1}{2}(\zeta(s)^2/\zeta(2s)+1)$ e $F_k^*(s) = F_k(s)/\zeta(2s-2k)$; classificação completa de polos de $C^*(s)$ (polo duplo em $s=1$, singularidades removíveis em $s=-2j$ pares, polos simples em $s=-(2j-1)$ ímpares, equivalência estritamente condicional com a RH via descida em $\gamma_0$ mínimo). Distinção explícita frente a Hilbert–Pólya e nenhuma alegação recente de prova da RH considerada validada.
- **Experimento reproduzível (`EXP-0006`):** `experiments/python/spectral_arithmetic_exp.py` → `experiments/results/exp-0006-spectral-arithmetic.json` (Python 3.13, 0 dependências externas): 0 discrepâncias exatas em $1 \le n \le 10.000$ e 10.000 pares $(n, k)$ de fatoração coprima de momentos, mais verificações numéricas de traços, cancelamento em $s=-2, -4$, resíduos em $s=-1, -3$ e polos em $\rho_1/2, \rho_2/2$.
- **Formalização finita Lean 4 (`formal/PrimeLab/Spectral/ArithmeticSpectrum.lean`):** 13 teoremas sem `sorry` nem axiomas artificiais cobrindo deslocamento $\ln(pn)-\ln n = \ln p$, multiplicidades $\tau(n)$ e $c(n)$, fórmula exata $\tau^*(n) = 2^{\omega(n)}$, fronteiras $c^*(1)=1$ e $c^*(p^\alpha)=1$ e fatoração canônica `specMoment_decomp` / `sym_card_decomp`; todos mantidos em `IN_PROGRESS` até aprovação de `ci-lean.yml` no PR.
- **Documentação, módulo visual e LaTeX:** criados `src/lib/spectral.ts`, `src/components/visualizations/SpectralExplorer.tsx`, `src/content/docs/analytic-number-theory/spectral-arithmetic.mdx`, `src/content/docs/investigations/inv-0005-spectral-arithmetic.mdx`, `papers/spectral-arithmetic/main.tex` (e passo adicionado a `ci-latex.yml`) e `tests/spectral.test.ts`.

## SES-0011 — Revisão Independente da Issue #22 (`QST-0005`: Obstruções Congruenciais de $M_2$, `LEM-0010`, `LEM-0011`, `EXP-0007`)
- Base `origin/main` sincronizada em `c703055` (PR #14 integrado); integrada na `main` via PR #25 (`5c54880`), seguida pela integração do PR #24 (`0911a4f`, Issue #19).
- **Ingestão e Parecer Independente (`INB-0008`, `REV-0008`, `DEC-0021`):** Parecer **`APROVADO` (com ajuste de redação de hipótese no corolário de potências do Lema A: explicitar `$q$ primo ímpar`)**:
  - **`LEM-0010` (Lema A, $n$ ímpar):** $M_2(n) \equiv 4c(n) \pmod{32}$ (agudo mod 32: testemunha $M_2(3) = 100 \equiv 36 \pmod{64}$); colisão composto ímpar–primo força $n < p$ ($p \ge 5$) e $c(n) \equiv 1 \pmod 8$, excluindo $2 \le c(n) \le 8$. Detectada hipótese implícita no corolário $n = q^e \implies e \equiv 0, 1 \pmod{16}$: exige $q$ **primo** ímpar ($e \ge 16$), com contraexemplo composto exato $q = 1155, e = 2, n = 1.334.025$ ($c(n) = 41 \equiv 1 \pmod 8$).
  - **`LEM-0011` (Lema B, $n = 2^v m$ par, $m$ ímpar, $v \ge 1$):** bijeção exata entre divisores de $m$ e pares mistos ($\#\text{mistos} = \tau(m)$); $M_2(2m) \equiv 9\tau(m) \pmod{16}$ e $M_2(2^v m) \equiv \tau(m) \pmod{16}$ ($v \ge 2$; agudo mod 16 pela testemunha $n = 8$, $M_2(8) = 4625 \equiv 17 \pmod{32}$); colisão força $\tau(m) \equiv 4 \pmod{16}$, excluindo potências de $2$ ($v \ge 2$).
- **Reprodução Exata (`EXP-0007`):** `experiments/python/m2_prime_composite_congruence_exp.py` → `experiments/results/exp-0007-m2-prime-composite-congruences.json` (Python 3.13, inteiros exatos, $p$ ilimitado). Confirmados todos os números em $N = 100.000$ (90.407 compostos: 40.408 ímpares, 49.999 pares; 0 violações; 265 ímpares e 19.083 pares sobreviventes; eliminação combinada $78{,}599002\%$; 0 colisões) e auditoria estendida até $N = 500.000$ (458.461 compostos, 0 colisões). Achado auxiliar para Etapa 2: existem 10 compostos com $M_2(n) = r^2$ quadrado perfeito até $10^5$ (18 até $5 \cdot 10^5$), começando em $n = 30$ ($M_2(30) = 938^2$, mas $937$ não é quadrado).
- **Formalização Lean 4 (`formal/PrimeLab/Geometry/DivisorMomentCongruences.lean`):** 12 novos teoremas provados sem `sorry`, compilados com `lake build` e auditados em `AuditAxioms.lean` (**51 / 51 declarações públicas**, somente `propext`, `Classical.choice`, `Quot.sound`). Mantidos em `formalizationStatus: "IN_PROGRESS"` até CI verde e revisão humana; `QST-0005` segue estritamente `OPEN`.

## SES-0010 — Dispatcher de Tarefas (`Issue #21` / PR #23) & Ciclo Único `AUTO` (`Issue #19` / PR #24 integrado)
- Base inicial `a5231dc`, reconciliada com `origin/main` em `0911a4f` preservando integralmente os 48 registros canônicos e `SES-0011` (mantendo `SES-0009` e `DEC-0019` reservados ao PR #13 aberto de Geometria Espectral).
- **Implementação da Issue #21 (`feat/task-dispatcher-ops`, `DEC-0020`):** criados `agents/dispatcher/` (`types.ts`, `classifier.ts`, `selector.ts`, `state.ts`, `github.ts`, `index.ts`, `cli.ts`), comando `npm run dispatch`, prompt operacional `agents/prompts/dispatcher.md`, estado persistente `research/pending/dispatcher-state.json` e suíte de testes `tests/dispatcher.test.ts`, suportando os modos `SCI`, `ENG`, `PUB`, `ENG_PUB` (ciclos exclusivamente ENG/PUB) e `AUTO`, com 1 tarefa/ciclo, alternância `SCI`↔`ENG`, deduplicação, detecção de conflitos com PRs concorrentes, orçamento de passos/tempo, checkpoint/recuperação, `--dry-run` padrão, custo `$0` e preservação integral de `research/pending/protocol-v1.1-proposal.md`.
- **Ciclo Único `AUTO` (`DSP-20261213125717`):** selecionou deterministicamente a **Issue #19** (`feat/issue-19-dependency-graph-viewport`), já integrada na `main` via PR #24 (`0911a4f`).

## SES-0008 — Consolidação dos PRs #9 e #10, Correções da Issue #11 e Injetividade Aberta de $M_2$ (`research/inv-0003-divisor-moments-consolidated`)
- Consolidada a branch candidata única `research/inv-0003-divisor-moments-consolidated` a partir da base mais completa do PR #10 (`5b57581`), preservando integralmente `SES-0007` e documentando o mapeamento canônico com o PR #9 (`ad8e933`) em `research/reviews/2026-12-12-REV-0006.md` e `DEC-0018`, após ingestão integral da [Issue #11](https://github.com/SyncSavvy/prime-research-lab/issues/11#issuecomment-7664319129) em `research/inbox/2026-12-12-INB-0006.md`.
- **Correções matemáticas incorporadas (`REV-0005` / `REV-0006` / `registry.json` / MDX / LaTeX):**
  - `THM-0008`: nitidez da cota $(2n)^k$ separada explicitamente entre $k \ge 1$ ($G_k(n) = (2n)^k \iff n = p^2$) e $k = 0$ ($G_0(n) = 1 \iff \tau(n) \in \{3, 4\} \iff n \in \{p^2, p^3, pq\}$, testemunhas $n = 6, 8$).
  - `THM-0007`: desigualdade de abscissa corrigida para $M_k(n) \ge (1+n^2)^k \ge n^{2k}$ (igualdade em $k = 0$ para primos).
  - `DEF-0008`: adicionado contraexemplo de não-multiplicatividade em inteiros livres de quadrados para $k \ge 2$: $M_2(2)\cdot M_2(3) = 2500 \neq 1538 = M_2(6)$.
- **Correção de precisão `BigInt` (`src/lib/math.ts`, `DivisorGeometry.tsx`, `tests/math.test.ts`):** operandos convertidos para `BigInt` antes de elevar ao quadrado/somar/multiplicar (`toPositiveBigInt`, `isqrtBigInt`, `getDivisorPairsBigInt`, `radiusSqBig`), com rejeição de inteiros fora de `Number.isSafeInteger` e regressão exata em $n = 100000007$ ($M_1 = 10000001400000050\text{n}$, $G_1 = 0\text{n}$).
- **Auditoria Lean 4 100% completa (`DivisorMoments.lean`, `AuditAxioms.lean`, `tests/security_and_axioms.test.ts`):** adicionados `excessMoment_zero_eq_one_iff` e `excessMoment_prime_sq` em `DivisorMoments.lean` e incluídas as 2 declarações públicas antes ausentes de `TransportedAddition.lean`; `lake build` + `#print axioms` aprovados localmente com **39 / 39 (100%) declarações públicas** usando exclusivamente `propext`, `Classical.choice`, `Quot.sound` (verificado por teste automatizado). Novos itens permanecem em `IN_PROGRESS` até aprovação de `ci-lean.yml` no PR consolidado.
- **Novos registros canônicos (40 → 45 itens):** `THM-0010` (estrutura polar completa de $F_k(s)$), `THM-0011` (otimalidade $E_k(X) \neq o_k(X^{2k})$ via salto em primos) e `THM-0012` (expansão suavizada de Mellin para $k = 1$) registrados estritamente como **`PROOF_PROPOSED`** (`reviewStatus: "PENDING"`); injetividade de $M_2$ registrada estritamente como questão aberta **`QST-0005`** (`status: "OPEN"`); reprodução exata **`EXP-0005`** executada em Python 3.13 (`experiments/python/m2_injectivity_exp.py` → `experiments/results/exp-0005-m2-injectivity.json`, código C++ de referência em `experiments/cpp/m2_injectivity.cpp`) confirmando **0 colisões de $M_2$ em $1 \le n \le 2.000.000$**, colisões de $M_1$ ($M_1(6) = M_1(7) = 50$, $M_1(215) = M_1(217) = 48100$, 330 buckets em $1..5000$) e verificação numérica de Mellin $k = 1$ (erro $9{,}31 \times 10^{-10}$ em $X = 50$).
- **Ação humana / revisão pendente:** Não realizado merge na `main`. Abrir o PR único consolidado para revisão do ChatGPT e autorização de Mateus Nunes; manter `PR #9` e `PR #10` marcados como suplantados após revisão.

## SES-0007 — Teoria dos Momentos Geométricos dos Divisores (Issue #8 / `research/inv-0003-divisor-moments`)
- Base `main` sincronizada em `d18adda` (PRs #5, #6 e #7 integrados; `THM-0001` e `THM-0002` em `FORMALLY_VERIFIED`).
- Ingerida a [GitHub Issue #8](https://github.com/SyncSavvy/prime-research-lab/issues/8) em `research/inbox/2026-12-12-INB-0005.md` e revisada independentemente em `research/reviews/2026-12-12-REV-0005.md` (incluindo notação $D_\le(n)$, contraexemplo de não-multiplicatividade $M_1(4)M_1(3) = 250 \neq 210 = M_1(12)$, nitidez $G_k(n) = (2n)^k \iff n = p^2$, recuperação $n = \sqrt{q_{\max}-1}$ via Newton e fórmula exata $M_k(n) = \frac{n^k}{2}\sum_j \binom{k}{j} H_{k-2j}(n) + \frac{(2n)^k}{2} I_\square(n)$).
- Registro canônico ampliado de 31 para **40 itens** (`DEF-0008`, `THM-0006`..`THM-0009`, `LEM-0007`, `LEM-0008`, `QST-0004`, `EXP-0004`), vinculados a `INV-0003` e `INV-0004`.
- Experimento Wolfram reproduzido em Python 3.13 com aritmética exata (`experiments/python/divisor_moments_exp.py` → `experiments/results/exp-0004-divisor-moments.json`): 14.000 comparações exatas ($1 \le n \le 2000$, $0 \le k \le 6$), 0 discrepâncias; script Wolfram opcional versionado em `experiments/wolfram/divisor_moments.wl` sem dependência no CI.
- Identidades finitas formalizadas sem `sorry` em `formal/PrimeLab/Geometry/DivisorMoments.lean` (9 teoremas novos); `lake build` + `audit-lean-axioms.mjs` aprovados localmente com **35 / 35 declarações** usando apenas `propext`, `Classical.choice`, `Quot.sound`. Todos os novos itens formais permanecem em `IN_PROGRESS` até aprovação efetiva do CI no PR.
- Visualização interativa `DivisorGeometry.tsx` ampliada com seletor $n$ e ordem $k$, circunferências diferenciadas, tabela de contribuições exatas em `BigInt`, sequência de momentos e coeficientes de Newton; nova página MDX `src/content/docs/divisor-geometry/divisor-moments.mdx` + seção LaTeX em `papers/divisor-geometry/main.tex` + correção do watcher Vite em `astro.config.mjs`.
- Proposta explícita de evolução do protocolo permanente v1.1 (GitHub Issues + experimentos Wolfram opcionais) registrada em `research/pending/protocol-v1.1-proposal.md` e `DEC-0017` (conforme Seção 12 de `prompt.txt`, aguardando aprovação de Mateus Nunes em PR dedicado).

## SES-0006 — Acessibilidade prima (proposta)
- PR #6 integrado em 251e3f6331da6e45eb4cfb89cc012f6e049d8cd3; três checks aprovados.
- INB-0004 introduz DEF-0007, LEM-0004/0005/0006 (provas propostas), QST-0003 e EXP-0003 (executado localmente, revisão pendente).
- Reticulado L_r e classe χ_r⁻¹(−1); densidade local de saltos via ordem de H_r; custo mínimo B_S(p). S={2,3,5,7}, 1026 acessíveis dentre 1061 primos entre 1000 e 10000, todos alcançados com B≤11.
- Nenhuma alegação de originalidade ou certificação nova; próxima etapa revisão independente e literatura.


## SES-0005 — Evidência formal e governança (proposta em PR)
- Base main observada: `544221fb94ad59a11c38f50e9e7fe8e8f658da29` (PR #5 integrado); seu CI web 49044615674 foi aprovado.
- CI Lean na main do PR #4, commit `219e565c3ba9482beec37252c90f24d006c398e9`, passou: build e auditoria de 26 declarações, somente axiomas permitidos. Evidência: https://github.com/SyncSavvy/prime-research-lab/actions/runs/49038362059 e `research/reviews/2026-12-12-REV-0004.md`.
- Registro desta branch promove exclusivamente THM-0001 e THM-0002, com revisão semântica REV-0003 preexistente; a integração na main exige revisão humana. Outros itens parciais não foram promovidos.
- Removidos filtros de caminhos dos workflows Lean e LaTeX para que os três checks possam ser exigidos em todo PR. Não se alteraram comandos de verificação.
- A configuração administrativa de proteção permanece bloqueada para esta integração (HTTP 403 na leitura clássica; lista de rulesets vazia). Execução paga continua desautorizada.
- A próxima frente científica é LEM-0002 e QST-0001/0002; ver STATE.json e a fila.

## Histórico da SES-0004 (estado anterior à presente proposta)

> Última atualização: 2026-12-12 | Sessão: `SES-0004` | Branch: `feat/observatory-interface-redesign` | Base `main`: `219e565` (PR #4 integrado)

## Estado Atual do Laboratório

Após a integração do PR #4 (`219e565`, correção do build Lean 4.14.0, auditoria de axiomas, custos por modelo, contexto matemático rico e `QST-0002`), a sessão `SES-0004` aprimorou a interface científica do **Prime Research Lab** como um **observatório matemático vivo**, construído por IAs mas acolhedor e imediatamente legível para humanos:

1. **Nova Camada de Explicação Humana e Observatório Vivo (`src/components/research/`):**
   - `LabStatePanel.astro` (*Estado do Laboratório*): painel ao vivo alimentado diretamente por `research/registry.json` e `STATE.json` (via `getObservatorySnapshot()` e `getLabState()` em `src/lib/registry.ts`), exibindo 4 pilares com barras de progresso (*Em Investigação*, *Revisados Informalmente*, *Formalização Lean 4* separando certificados de módulos em curso, e *Em Aberto & Questões*) + foco imediato da fila do laboratório.
   - `RecentDiscoveries.astro` (*Descobertas e Avanços Recentes*): caderno cronológico vinculado aos IDs reais (`QST-0002`, `REV-0003`, `LEM-0002`, `THM-0003` caso $n=1$, `CON-0001 → QST-0001`).
   - `HowToReadLab.astro` (*Como Ler Este Laboratório*): guia acolhedor explicando o método colaborativo Humanos + IAs sem autoaprovação, os códigos permanentes (`DEF`, `THM`, `LEM`, `QST`, `OPN`, `INV`, `EXP`), a legenda visual de status e 3 trilhas de leitura direta.
2. **Hero, Painel de Investigações e Leitura Matemática Refinados:**
   - `src/styles/custom.css`: linguagem visual de observatório em temas claro e escuro (grade sutil no hero e painel principal, contraste editorial sereno, proteção `not-content` contra deslocamento de grids do Starlight, conforto tipográfico em fórmulas KaTeX e caixas matemáticas).
   - `src/content/docs/index.mdx` e `src/content/docs/investigations/index.mdx`: preservada integralmente a navegação, o `DependencyGraph` interativo e as 12 linhas permanentes (agora em grid limpo com `QST-0001`/`QST-0002` sincronizados), integrando cards ricos de investigação e panorama *Revisados vs. Em Formalização vs. Em Aberto*.
   - Todos os componentes matemáticos (`Definition`, `Theorem`, `Lemma`, `Proof`, `Conjecture`, `OpenProblem`, `Counterexample`, `LeanProof`, `ResearchStatus`, `ResearchHistory`) polidos com chips clicáveis de dependências, distinção automática entre `Questão de Investigação` (`QST`) e `Problema em Aberto` (`OPN`), e aviso transparente de integridade Lean 4.
3. **Integridade Científica e Formal Preservada:**
   - Registro canônico permanece com **25 itens** (`research/registry.json`), 0 ciclos lógicos e **0 itens promovidos indevidamente a `FORMALLY_VERIFIED`**.
   - Nova cobertura de teste unitário em `tests/registry.test.ts` validando `getObservatorySnapshot()` e `getLabState()`.

## Pontos Críticos para a Próxima IA

- **Promoção formal (`THM-0001`, `THM-0002`):** Verificar logs de `ci-lean.yml` na `main` (PR #4) antes de promover itens com correspondência semântica completa confirmada em `REV-0003`; manter `LEM-0001`, `LEM-0002`, `THM-0003` e `LEM-0003` em `IN_PROGRESS` até fechar suas lacunas parciais.
- **Proteção da branch `main`:** Etapa administrativa humana documentada em `CONTRIBUTING.md` e `DEC-0011`.
- **Registros canônicos de referência:** `research/registry.json`, `STATE.json`, `DECISIONS.md`, `ROADMAP.md`, `research/reviews/2026-12-12-REV-0003.md`, `research/sessions/2026-12-12-SES-0004.md`.
