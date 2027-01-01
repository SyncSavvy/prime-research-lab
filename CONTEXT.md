# CONTEXT.md — Memória Cumulativa de Continuidade

## Escada de 90°, hélice auxiliar e segunda diferença de $R^2$ ($\zeta(2)$) · SES-0072 · REV-0025 · 01/01/2027

Ingestão e revisão adversarial independente das Issues #87 ([`INB-0051`](research/inbox/2027-01-01-INB-0051.md)) e #88 ([`INB-0052`](research/inbox/2027-01-01-INB-0052.md)) em `INV-0003` / `QST-0004` (`DEC-0041`, [`SES-0072`](research/sessions/2027-01-01-SES-0072.md), [`REV-0025`](research/reviews/2027-01-01-REV-0025.md), nota [`QST-0004-escada-helice-r2.md`](research/open-problems/QST-0004-escada-helice-r2.md)). Reprodução exata independente em Python (`experiments/python/qst0004_staircase_helix_r2.py`) até $n=10\,000$ ($46\,884$ pares, $164\,886$ círculos, $17\,065$ células intermediárias até $1\,000$) e $x \le 500$ ($55\,517$ testes $h=1$, $2\,898$ testes $h=\operatorname{mmc}(a,b)$, $497/497$ cortes para $\zeta(2)$). Quatro achados adversariais: contraexemplo contínuo $s=-1/5 < 0$ em $n=4, a=6/5$; colisão mínima mod $360^\circ$ em $n=6$ exigindo altura $\Delta z$ da hélice; teorema provado e formalizado de separação estrita dos círculos externos para $c(n)\ge 3$; e contraexemplos de troca de ordem ($-65/32$ em $x=16,20,24$) e máscara de divisibilidade ($O(\ln m/m)\to 0$). Adicionados 15 teoremas sem `sorry` em `formal/PrimeLab/Geometry/StaircaseHelixR2.lean` (`lake build` + `AuditAxioms.lean`: **280 / 280 declarações**, `0` violações). Mantidos intactos `research/registry.json`, o volume *Collected Papers* e `publication-lock.json` (`check:science` 22/22). Entrega acompanhada da implementação interativa em PR separado no `SyncSavvy/zeta-lab` (Issue #38 + `Raios e ζ(2)`).

## Fases relativas · SES-0069 · 28/12/2026

[Nota de QST-0004](research/open-problems/QST-0004-fases-relativas.md) com a correção diagonal e o produto de zetas, pendente de revisão. Preservadas a prioridade de THM-0024 e a situação de THM-0027.

## Apresentação do repositório · SES-0068 · 28/12/2026

O README apresenta o exemplo de 10 e 12, os caminhos de leitura e o escopo de THM-0027. A prioridade científica de SES-0067 permanece em THM-0024.

## Reconciliação pós-merge · SES-0067 · 28/12/2026

O [PR #73](https://github.com/SyncSavvy/prime-research-lab/pull/73) entrou na main em de76fd0. Quatro workflows aprovados, 265 declarações Lean auditadas. A [sessão](research/sessions/2026-12-28-SES-0067.md) retoma THM-0024 com uma identidade finita proposta e teste exato. Revisar a nota antes de inferir qualquer consequência assintótica.

## Segunda rodada de consistência científica · SES-0066 · REV-0024 · 28/12/2026

Revisão adversarial independente ([`REV-0024`](research/reviews/2026-12-28-REV-0024.md), [`SES-0066`](research/sessions/2026-12-28-SES-0066.md)) sobre o PR #73 (`feat/scientific-consistency`, base `2be07bd`): confirmadas todas as 8 correções de `SES-0065`, aplicadas 7 correções adicionais (incluindo terminologia `paralelo` em `intrinsic-arithmetic-geometry/main.tex` e `inv-0008.mdx`, $\beta_0<1$ e $C^*(0)=1/4$ em `THM-0017`, suporte compacto + Markov em `THM-0020`, corte escalar vs. matriz em `INV-0009`, reconciliação real/inteira em `THM-0011`, classificação completa de igualdades em `INV-0006` e distinção $3/2$ vs. $1$ em `THM-0024`), completadas demonstrações pendentes (`INV-0006`, `INV-0007`, `LEM-0012`, `THM-0019`, `LEM-0013`, `INV-0009` itens 1–3, `THM-0024` partes 1–3 mantendo `CHANGES_REQUESTED`), auditado `papers/phase-cancellations/main.tex` (Lema 1 `$q=2^e$`, Ford Teorema 1(v) e contexto bibliográfico prudente), expandida a biblioteca Lean 4 para **265 declarações auditadas** (+11 em 4 módulos, `lake build` + `#print axioms` 0 violações, sem novas promoções de `FORMALLY_VERIFIED`), inspecionados visualmente todos os PDFs (83, 4 e 3 páginas, 0 erros/avisos/overfulls) e validadas manualmente todas as 16 alterações de hash em `research/publication-lock.json` (`check:science` 21/21). Aguardando CI remoto e revisão humana no PR #73, sem merge automático.

## Consistência científica · SES-0065 · 28/12/2026

Conferir o relatório de npm run check:science antes de editar o livro. THM-0018 fica em revisão. O preprint de THM-0027 depende de revisão independente.

## Reconciliação do PR #49 · 27/12/2026

Proposta THM-0026 e EXP-0013 com auditoria REV-0017, referências corrigidas e evidência experimental reproduzida. O registro mantém `PROOF_PROPOSED`/`UNDER_REVIEW`; as declarações Lean são auxiliares finitas, não certificam a parte analítica. Nenhuma nova investigação.

## SES-0041 · 19/12/2026 · Retificação focal

[Conferência do parecer](research/sessions/2026-12-19-SES-0041.md). Corrigidos o meio argumento hiperbólico e a distinção entre E e o caso 10 na auditoria do PR #47.

## SES-0038 · 19/12/2026 · Revisão Independente e Lean 4 do PR #49 (`QST-0004` / `INV-0003`) + Auditoria Separada do PR #47

[Revisão independente REV-0017](research/reviews/2026-12-19-REV-0017.md) e [sessão SES-0038](research/sessions/2026-12-19-SES-0038.md) na branch `research/qst-0004-circulos-fases` (sem nova `INV-XXXX`, sem modificar PR #47). Reproduzido `qst0004_diagonal.py` e adicionada suíte adversarial `EXP-0013` (`qst0004_diagonal_audit.py`): confirmada a caracterização por multiplicidade máxima ($m \ge 3$) com refinamento de tangência interna em quadrados, descoberta a menor interseção inteira espúria de multiplicidade 3 em $n = 360$ no ponto $(12, 50)$, demonstrada reconstrução exata sobre $\mathbb{Z}_{>0}$ também no caso $m = 2$ (23.392 inteiros até $100\,000$, 0 colisões), verificadas a identidade espectral $W_n(u)$, amplitudes reduzidas $A_n(r,q)$ e energia de Parseval $\mathcal{M}(W_n^2) = \frac{1}{2}\sum A_n(r,q)^2$, e confirmada paridade 100% exata com `SyncSavvy/zeta-lab/src/math/diagonalCircles.ts`. Formalizados **22 teoremas públicos** sem `sorry` em `formal/PrimeLab/Geometry/DiagonalCircles.lean` (`lake build` + `AuditAxioms.lean`: **149 / 149 declarações**, 0 violações; `THM-0026` mantido em `PROOF_PROPOSED`/`IN_PROGRESS`, `QST-0004` em `OPEN`). Auditado separadamente o PR #47 (`9698c0e`, `SES-0035`, `qst0004_foco.py`): matematicamente válido, necessitando apenas rebase sobre `main` pós-PR #48.

## SES-0037 · 19/12/2026 · QST-0004

[Interseções e fases](research/sessions/2026-12-19-SES-0037.md). Proposta de reconstrução, exemplo interativo e teste espectral exato. Revisão pendente.

## Consolidação QST-0004 · 27/12/2026 · PR #56

Consolidação por ancestralidade dos PRs #47, #53, #54, #55 e #56 após reprodução dos controles existentes e conferência bibliográfica da Tabela 8 (p. 2050). Desvio focal revisado em REV-0017 §8; mapa, fusões e certificado finito preservados como propostas/observações com escopo delimitado. Não altera registry, Lean nem estados científicos. Todas as questões permanecem abertas; pontos não certificados não são tratados como teoremas formais.

## SES-0061 · 19/12/2026 · QST-0004

[Desvio focal médio](research/sessions/2026-12-19-SES-0061.md). Prova proposta e teste exato até 1 milhão. Apenas n = 10 fica a menos de 1% do foco. Revisão independente pendente. QST-0004 continua aberta.

## SES-0047 · 21/12/2026 · Unidade diagonal e isolamento

[INB-0033](research/inbox/2026-12-21-INB-0033.md) e [verificação](research/sessions/2026-12-21-SES-0047.md) em QST-0004. Malha diagonal em duas classes e extensão finita do isolamento até q ≤ 1.587.401 com dados externos. Revisão pendente.

## SES-0046 · 21/12/2026 · Fusão de lacunas

[INB-0032](research/inbox/2026-12-21-INB-0032.md) e [auditoria](research/sessions/2026-12-21-SES-0046.md) em QST-0004. Isolamento observado em 33 camadas e comparação de dois controles, sem extrapolação. Pendente de revisão.

## SES-0045 · 21/12/2026 · Mapa de lacunas

[INB-0031](research/inbox/2026-12-21-INB-0031.md) e [auditoria](research/sessions/2026-12-21-SES-0045.md) em QST-0004. O primeiro erro do crivo congelado é o quadrado do primeiro primo omitido. Revisar o efeito das fusões sobre distâncias consecutivas.

## SES-0044 · 20/12/2026 · Cordas e raízes

[Estudo INB-0030](research/inbox/2026-12-20-INB-0030.md) e [verificação](research/sessions/2026-12-20-SES-0044.md) em INV-0003 e QST-0004. Construção da média geométrica e proposta de variância logarítmica por eixo primo, pendente de revisão.

## SES-0060 · 27/12/2026 · Complemento de reprodução e revisão adversarial (#68)

Reprodução dos três controles Python; parecer independente registrado em `research/reviews/2026-12-27-pr-68-independent-audit.md`. Correções: Lema C e ramo 3∤n do Lema D já formalizados; Teste B restrito à valuação um; intervalos primitivos distinguíveis da escala inteira. Nenhuma promoção ou nova investigação; escopo analítico e QST permanecem abertos.

## SES-0064 · 27/12/2026 · Protocolo v1.1 e reconciliação de governança

Autorização humana obtida para aplicar as emendas A/B de DEC-0017; o PR de governança preserva todos os gates e não altera resultados científicos. Ruleset [29389691](https://github.com/SyncSavvy/prime-research-lab/rules/29389691) ativo, com três checks obrigatórios em modo estrito, PR, resolução de conversas, sem bypass, bloqueio de force push e exclusão. Adoção de 1 aprovação humana e descarte de aprovações antigas continua pendente (0/false observados). O PR [#70](https://github.com/SyncSavvy/prime-research-lab/pull/70) foi integrado pelo mantenedor; promoção formal restrita confirmada na main (`a3a871a`). Detalhes em [SES-0064](research/sessions/2026-12-27-SES-0064.md).

A promoção restrita foi integrada pelo mantenedor no PR #70 (`a3a871a`); autorização explícita posterior permite executar, em seu nome, merges pontuais de PRs já revisados e com todos os checks aprovados, um por vez, sem auto-merge habilitado, sem gasto, sem modificar proteções ou ampliar escopo científico.

## SES-0062 · 27/12/2026 · Promoção Formal Exclusiva (`THM-0030`, `THM-0034`, `THM-0035` / `REV-0023`)

PR exclusivo (`research/formal-promotion-qst0004`, reconciliado sobre `main` pós-PR #69 `31514dc`, preservando integralmente `SES-0063` e a Biblioteca de Provas) promovendo apenas `THM-0030`, `THM-0034` e `THM-0035` a `FORMALLY_VERIFIED` após auditoria semântica independente [`REV-0023`](research/reviews/2026-12-27-REV-0023.md) de `REV-0021` e `D_mul_two_prime_ne_gap` (PR #65), com `verifiedCommit = b6b964b3d44af518ef4213164ca9371b85ea4db0` (ajuste exclusivo de 1 linha de comentário `/-!` em `LayerDeformation.lean:23` sem tocar em provas nem em `validate-registry.mjs`), CI Lean remoto verde na `main` (`52058879272`, `52055096942`, `52053745681`) e reprodução local de `lake build` + `AuditAxioms.lean` (**232 / 232 declarações**, somente `[propext, Classical.choice, Quot.sound]`). Mantidos explicitamente fora da promoção: `THM-0029`, `THM-0027`, `THM-0031`–`THM-0033`. Alocação livre de colisões com `SES-0063` (PR #69), PR #68 (`REV-0022`/`SES-0060`) e PR #47 (`INB-0045`/`SES-0061`). Aguardando revisão humana para integração na `main`.

## SES-0063 · 27/12/2026 · Provas e Demonstrações

A biblioteca dá acesso à leitura matemática, aos pareceres e à classificação por origem. THM-0021 e THM-0022 recebem textos propostos. LEM-0014 volta à revisão quanto à extensão fora da hipótese. Nenhum selo de verificação formal alterado.

## SES-0059 · 27/12/2026 · Legendre e Andrica

OPN-0003 e OPN-0004 entram como problemas clássicos abertos vinculados à geometria das camadas. Experimento finito em 1.000 intervalos. Sem promoção científica.

## SES-0058 · 27/12/2026 · QST-0004

Integração de [INB-0043](research/inbox/2026-12-27-INB-0043.md) com figura comparativa de 4 e 6 e avaliação [REV-0021](research/reviews/2026-12-27-REV-0021.md). Explicitado o domínio positivo de THM-0034 e acrescentada a prova Lean do caso par de THM-0035. Nenhuma promoção automática.

## SES-0057 · 26/12/2026 · Consolidação Científica, Auditoria Multi-Agente (`REV-0020`), Lean 4 Integral e Artigo LaTeX (`research/consolidacao-provas-qst0004`)

- Missão de consolidação (zero nova `INV-XXXX`; foco em `THM-0027`, `THM-0029`–`THM-0035`, `EXP-0014`, `EXP-0016`–`EXP-0020`, `QST-0004`, `QST-0012`, PRs `#59`/`#61`/`#63` e Issues `#58`/`#62`), conduzida em worktree isolado sobre `origin/research/qst-0004-distancia` (`52eca46`), preservando intacto `stash@{0}` no repositório principal.
- **Revisão independente multi-agente (`REV-0020`):** cinco subagentes em contextos isolados (Matemático, Adversarial, Especialista Lean 4, Auditor Experimental e Auditor Bibliográfico) auditaram os SHAs fixos `1bc0d85`, `b69b7b4` e `52eca46`. Zero refutações matemáticas fatais; corrigidos o intervalo diádico único $(\frac{\sqrt{W}}{2\sqrt{qp}}, \sqrt{W}]$ e o módulo CRT $2M_Y$ em `REV-0018` §2.2, a terminologia seta local vs. móvel em `THM-0035`, a colisão tripla de $D(\cdot)$, a publicação de `THM-0027`/`EXP-0014` em `divisor-moments.mdx`, os 7 defeitos de metadados/DAG em `registry.json` e os 8 resumos editoriais versionados em `src/lib/scientificCatalog.ts`.
- **Formalização Lean 4 (`231` declarações auditadas):** criados `LayerDeformation.lean` (27 teoremas públicos fechando integralmente `THM-0030` nível 2 e `THM-0035`, inclusive `Real.sqrt` e nível 4) e `PhaseCancellationsBridge.lean` (16 teoremas públicos fechando 100% do núcleo finito/algébrico de `THM-0027` desde `R_re`/`R_im` até o critério de Fermat via `Nat.eq_sq_add_sq_iff`). Zero `sorry`/`admit`/axiomas customizados; parte analítica de `THM-0027` ($17/64$) mantida fora de `FORMALLY_VERIFIED` pela ausência de Mertens, Landau–Ramanujan e Ford no Mathlib v4.14.0. Todos os 8 teoremas promovidos a `VERIFIED_INFORMALLY` (`reviewStatus: "APPROVED"`) e mantidos em `IN_PROGRESS` (ou `NOT_STARTED`) quanto a `FORMALLY_VERIFIED` até CI remoto e aprovação humana.
- **Artigo científico consolidado:** `papers/arithmetic-rotations/main.tex` (*Geometria Aritmética dos Naturais: Rotações Discretas, Rigidez e Deformação Multiplicativa*, 16 páginas, figuras TikZ exatas, bibliografia verificada em `papers/bibliography.bib` incluindo OEIS `A001248`, `A037074`, `A143206`, `A023200`, `A046132`), integrado em `.github/workflows/ci-latex.yml` e compilado com MiKTeX (`0` erros). Sessão detalhada em [SES-0057](research/sessions/2026-12-26-SES-0057.md) e decisão em `DEC-0036`.

## SES-0056 · 25/12/2026 · Deformação e distância entre primos

[THM-0035](research/theorems/THM-0035.md) deriva de THM-0030 o critério exato de igualdade e a classificação do nível 4. [EXP-0020](experiments/results/qst0004_prime_distance.json) e [sessão](research/sessions/2026-12-25-SES-0056.md) aguardam revisão independente. Sem alegação de prioridade.

## SES-0055 · 25/12/2026 · QST-0004 · Relógios e giro rígido

[THM-0034](research/theorems/THM-0034.md) e EXP-0019 mantêm o foco em INV-0003. A última seta local marca 180° um passo antes do nascimento. Seguir apenas as setas antigas inclui também quadrados de primos. O critério completo exige o mesmo tamanho e compara as setas em ordem. A sessão [SES-0055](research/sessions/2026-12-25-SES-0055.md) registra os testes e a cobertura em Lean. O próximo passo é a [revisão independente](research/reviews/2026-12-25-REV-0019.md) do PR 61. O nível 2 continua informal.

## SES-0054 · 25/12/2026 · QST-0012

[THM-0033](research/theorems/THM-0033.md) e EXP-0018 refutam o critério de multiplicidades por três cruzes. Revisão pendente.

## SES-0053 · 25/12/2026 · QST-0012

[THM-0032](research/theorems/THM-0032.md) propõe a congruência de E e D e a frequência limite 97/1920 para 16p. EXP-0017 separa suporte e multiplicidades até um milhão. [Sessão](research/sessions/2026-12-25-SES-0053.md) pendente de revisão.

## SES-0052 · 24/12/2026 · Rigidez da cadeia móvel

[THM-0030](research/theorems/THM-0030.md) caracteriza os níveis 0, 1 e 2 de D. [THM-0031](research/theorems/THM-0031.md) propõe uma família infinita com a mesma ponta e os mesmos segmentos. [EXP-0016](experiments/results/qst0004_rigidity.json) cobre 2 a 100.000. [Sessão](research/sessions/2026-12-24-SES-0052.md) com revisão pendente e QST-0012 aberta em INV-0003.

## SES-0051 · 24/12/2026 · Sucessor e rotações simultâneas

[THM-0029](research/theorems/THM-0029.md) em PROOF_PROPOSED, revisão pendente (INV-0003 / QST-0004). A última fase exata e o número de camadas recuperam o natural. [Sessão e reprodução](research/sessions/2026-12-24-SES-0051.md).

## SES-0049 · 23/12/2026 · Issue #58 (`INV-0003` / `QST-0004`): Cancelamentos de Fases, Densidade Exata $17/64$ e Lean 4

[Revisão independente REV-0018](research/reviews/2026-12-23-REV-0018.md) e [sessão SES-0049](research/sessions/2026-12-23-SES-0049.md) na branch `research/issue-58-phase-cancellations` (sem nova `INV-XXXX`; IDs sem colisão com PRs abertos: `INB-0035`, `REV-0018`, `SES-0049`, `DEC-0031`, `THM-0027`, `EXP-0014`). Reproduzida a Issue #58 e ampliada a verificação exata até $N = 10^7$ (0 discrepâncias; $Z(10^7) = 1.654.309$, $16{,}5431\%$). Auditadas as cotas $18{,}41\%$ e $26{,}56\%$ e demonstrado **incondicionalmente** — via nova identidade de banda para primos $p \equiv 3 \pmod 4$ e Erdős–Tenenbaum–Ford — que a densidade assintótica exata é $\lim_{N\to\infty} Z(N)/N = 17/64 = 26{,}5625\%$. Formalizados 19 teoremas finitos sem `sorry` em `formal/PrimeLab/Geometry/PhaseCancellations.lean` (`IN_PROGRESS` até CI Lean).

## SES-0040 · 19/12/2026 · Acesso ao Zeta Lab

[Atalhos para o Zeta Lab](research/sessions/2026-12-19-SES-0040.md) na abertura do portal e acima do simulador multiplicativo.

## SES-0036 · 19/12/2026 · GitHub Pages

[Publicação do portal](research/sessions/2026-12-19-SES-0036.md). O build do Pages usa o prefixo do projeto. O servidor local continua na raiz.

## SES-0034 · 15/12/2026 · Integração e retificação

[Integração das dez investigações e do observatório](research/sessions/2026-12-15-SES-0034.md). O [parecer sobre REV-0015](research/reviews/2026-12-15-SES-0034-auditoria.md) corrige a contagem de interfaces da SES-0030. Largura ótima, preservação de energia e taxa do residual real permanecem em aberto. O registro conserva os estados de proposta.


## SES-0033 · 15/12/2026 · QST-0009

[Inversão da contribuição dos pares com fator comum](research/open-problems/QST-0009/inversao-pares.md). Proposta de equivalência entre a constante crítica para todo c positivo e uma lei de segunda ordem dos pares de primos em escala logarítmica. O erro aritmético continua explícito. Sem promoção de resultado. [Verificações e limites](research/sessions/2026-12-15-SES-0033.md).

## SES-0032 · 15/12/2026 · QST-0009 em revisão

- [Pares com fator comum](research/open-problems/QST-0009/fator-comum.md) e [sessão](research/sessions/2026-12-15-SES-0032.md). Proposta de ordem 1/log X para a parcela positiva de BB na escala crítica. O cancelamento com os demais termos continua em aberto.
- Correção da leitura da SES-0028. A fração experimental atribuída à cauda depende da referência. A projeção altera a diagonal e blocos fixos deixam tendência interna. Sem promoção científica ou nova investigação.


## SES-0030 · 15/12/2026 · Continuidade Exclusiva em `QST-0009` (`INV-0010` / `REV-0015` / `THM-0024`)

- Branch `research/issue-42-prime-semiprime-contrast` (sobre `912eca1`; nenhuma nova `INV-XXXX`, sem alteração de UI ou Lean/CI, reservando `SES-0029`/`DEC-0027` ao PR #43 ENG; registro 70 → **71 itens** com `THM-0024`, `QST-0009` refinada, `INB-0021`, `REV-0015`, `DEC-0028`).
- **Auditoria `#issuecomment-7753543496` (Teorema 1 — incondicional):** prova do ChatGPT para a obstrução global $R_{\text{global}}(H) \to \infty$ em $H = c X^\alpha \log X$ aprovada integralmente (com verificação explícita do termo de fronteira de Leibniz em $g'(p)$ sobre $[\sqrt{X}, \sqrt{2X}]$ e nitidez assintótica para $J_{\text{drift}}(H)$).
- **Teoria do destendenciamento sem perda de flutuações (Teorema 2 — incondicional):** $K$ blocos removem fração $1 - 1/(24 V K^2) + O(K^{-4})$ da deriva (qualquer $K = O(1)$ diverge como $X^\alpha/(K^2 L^2)$ e $R_{\text{blk}}$ sofre diluição de denominador $L^2/X^\alpha \to 0$); pelo comutador $[\Pi_K, T_H]$, a largura ótima única é $W^* \asymp X^{2/3} L$ ($K^* \asymp X^{1/3}/L$, erro $O_\alpha(X^{\alpha - 2/3})$); o destendenciamento contínuo ($F_{\text{add}}$, $F^\star$, $F_{\text{loc}}$) tem 0% de perda de flutuações e ponte exata $F^\star - F_{\text{add}} \equiv -\mu(A - f_A)$.
- **Decaimento incondicional de `HL_tail` (Teorema 3 — incondicional):** corrigida a premissa de `QST-0009`: por duplo cancelamento e Lema 2 de Montgomery–Soundararajan, $\operatorname{HL\_tail}(X, \alpha, \lfloor c X^\alpha \log X\rfloor) = \frac{1+k}{2\alpha k}(\frac{\log\log X}{\log X})^2 + \frac{(1+k)(\log c + \gamma + \log(2\pi) - 1)}{\alpha k}\frac{\log\log X}{(\log X)^2} + O(L^{-2}) \to 0$.
- **Estimativa condicional de $R_{\text{res}}$ (Teorema 4 — sob $\text{HL}_{\text{unif}}$):** via fatores locais $\mathcal{F}_{UV}(\ell; d)$ nos dois canais $\ell \in (y, 2X/y]$, $R_{\text{res}}(X, \alpha, \lfloor c X^\alpha \log X\rfloor) \sim \frac{1+k}{2\alpha k}\bigl(\frac{1}{(1+k)^2(1-\alpha)^2} - 1\bigr)(\frac{\log\log X}{\log X})^2 \to 0$ com inversão de sinal em $\alpha_0 \approx 0{,}361896$, enquanto a transição $\Theta(1)$ genuína ocorre em $H = X^\theta$ ($\alpha < \theta < 1$). Verificadas e documentadas as razões pelas quais Gorodetsky (2024, `arXiv:2111.00853`) e Evans (2023, `arXiv:2102.12297`) não se aplicam diretamente ao regime cúbico.

## SES-0028 · 15/12/2026 · Issue #42 (`INV-0010` / `REV-0014`): Energia de Contraste Espectral Primo–Semiprimo

- Branch independente `research/issue-42-prime-semiprime-contrast` sobre `research/issue-42-sieve-energy-correlations` (`308cccb`), mantendo foco exclusivo dentro de `INV-0010` (zero nova frente `INV-XXXX`; registro 66 → **70 itens** com `DEF-0014`, `THM-0023`, `EXP-0010`, `QST-0009`, `INB-0020`, `REV-0014`, `DEC-0026`).
- Revisão independente (`REV-0014`): provadas todas as identidades de contraste $J(H)$, amostragem sem reposição $\mathbb{E}_0[J(H)]$, esperança analítica exata estratificada $\mathbb{E}_{\mathcal{S}}[J(H)] = J_{\text{het},\mathcal{S}} + J_{\text{fluct},\mathcal{S}}$, identidade de polarização $J_{\text{det}}/((1/a+1/b)H) = f_P + f_B - f_A$, cauda de congruências $C_{\text{HL}}(d) = (\mathfrak{S}(d) - G_{Q_y}(d))/(1-w)^2$ e degenerescências $H = 1, 2$.
- Experimentos reproduzíveis até $X = 10^8$ (`experiments/python/prime_semiprime_contrast.py` → `exp-0010-prime-semiprime-contrast.json` + `exp-0010-contrast-R-Delta.png`, erro sliding vs. FFT $\le 1{,}67\times 10^{-12}$): (1) descoberta de **inversão de sinal** causada pela deriva espacial dos semiprimos em $(X, 2X]$ ($X=10^8, \alpha=0{,}45, H=3000$: $R_{\text{global}} = 1{,}1514, z = +40{,}77\sigma \to R_{\text{block100}} = 0{,}9657, z = -6{,}84\sigma$; efeito mod 12 $< 2\times 10^{-4}$; contraexemplo sintético $14{,}4354 \to 0{,}9965$); (2) **52%–72%** da supressão residual genuína provém da cauda de congruências $p > y$ (`HL_tail`), escalando como $H/(y\ln y)$, restando $\approx 0{,}020$ em $X=10^8, H=3000$ (`QST-0009`).
- Lean 4 (`PrimeSemiprimeContrast.lean`): **15 novos teoremas públicos** sem `sorry` (incluindo `powersetCard_window_sq_avg`), `lake build` e `AuditAxioms.lean` aprovados localmente (**91/91 declarações**). Mantidos em `IN_PROGRESS` sem merge.

## SES-0027 · 15/12/2026 · Issue #42 (`INV-0010` / `REV-0013`): Energia do Crivo por Eixos Primos e Transferência Global–Local

- Branch independente `research/issue-42-sieve-energy-correlations` sobre `origin/main` (`b9c49ec`), alocando IDs sem colisão com `PR #41` (`INB-0019`, `REV-0013`, `DEC-0025`, `INV-0010`, `DEF-0013`, `THM-0021`, `LEM-0014`, `THM-0022`, `QST-0008`, `EXP-0009`; registro 59 → **66 itens**).
- Revisão independente (`REV-0013`): confirmados os 6 resultados da Issue #42, demonstrada a fatoração CRT e convergência incondicional $G_{Q_y}(d) \to \mathfrak{S}(d)$ (com condição de uniformidade $\frac{\ln d}{y\ln y} \to 0$), generalizado o desvio de densidade via Buchstab $e^\gamma\omega(1/\alpha)$ e formalizadas 5 obstruções de transferência em `research/refuted/2026-12-15-issue-42-sieve-transfer-obstructions.md` (persistência do desvio de variância já em $H=1$, barreira de paridade de Selberg e equivalência de Goldston–Montgomery).
- Experimentos (`experiments/python/sieve_energy.py` → `exp-0009-sieve-energy-correlations.json`): `EXP-A` reproduz exatamente $H=30, p\le 17$ por 3 métodos; `EXP-B` até $X=10^8$ confirma overshoot de Buchstab em $\alpha=0{,}4$, persistência em $H=1$ e cancelamento em $G_{\text{loc}}(2)/G_Q(2) = 0{,}9993$; `EXP-C` isola supressão genuína de baixas frequências ($V_{1000}/H = 6{,}28$ vs. $11{,}53$ roda mod 30).
- Lean 4 (`SieveEnergyCRT.lean`): 12 novos teoremas sem `sorry`, `lake build` e `AuditAxioms.lean` executados. Mantidos em `IN_PROGRESS` sem merge.

## SES-0029 · 15/12/2026 · ENG: `ArithmeticPhaseObservatory` com 3 Painéis Sincronizados + Camada Geométrica Euler–Maclaurin (`feat/arithmetic-phase-observatory`, PR #43)
- Tarefa estritamente **ENG** sobre `origin/main` (`b9c49ec`), preservando integralmente os 59 registros canônicos (`research/registry.json` intocado) e todas as visualizações existentes, sem abrir nova frente científica (`DEC-0027`).
- Implementados `src/lib/arithmeticPhase.ts` (Euler–Maclaurin com cota analítica rigorosa DLMF §25.2.9 separada da estimativa heurística IEEE-754, tratamento exato do polo $s=1$, expansão Laurent–Stieltjes na vizinhança perfurada $0 < |s-1| < 10^{-4}$ com cota rigorosa de Cauchy $|R_3(w)| \le 4(2|w|)^4/(1-2|w|)$, singularidades removíveis $1 + i\frac{2\pi k}{\ln 2}$, camada geométrica da espiral logarítmica $S_N(s)-\zeta(s) = N^{1-s}/(1-s) + O_s(N^{-\sigma})$ com fator $k = \exp(2\pi(1-\sigma)/|t|)$ e classificação exata por `sigma === 1` e `t === 0`, decomposição primos/semiprimos distinguida de `INV-0010` e composição multiplicativa de rotações) e `src/components/visualizations/ArithmeticPhaseObservatory.tsx` (3 painéis sincronizados, sobreposição da espiral na mesma escala, escala fixa/automática, explicação dinâmica dos regimes $\sigma > 1$, $\sigma = 1$, $\sigma < 1$, $t = 0$ e $s = 1$, inspetor de compostos e 4 modos).
- Etapa **ENG** encerrada com PR #43 pronto para revisão humana (sem merge automático); próxima sessão será exclusivamente científica, dedicada à `QST-0009`.
- Integrados `src/content/docs/analytic-number-theory/arithmetic-phase-observatory.mdx` (com atribuição explícita a NIST DLMF §25.2 sem alegação de originalidade), sidebar `9D`, link direto na home e em `euler-product-zeta.mdx`, estilos responsivos em `src/styles/custom.css` e suíte `tests/arithmetic_phase.test.ts` (incluindo malha independente multiprecisão de 12 pontos, todos os 6 regimes da espiral e renderização SSR).

## SES-0025 · 15/12/2026 · INV-0009, Parte VII

INB-0018 propõe detectar um par não real por uma restrição bidimensional uniforme em centro e deslocamento. O modelo sintético passa até ordem 128 e falha na ordem 130. A equivalência proposta requer ordens ilimitadas e não prova RH. Revisão independente pendente.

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
