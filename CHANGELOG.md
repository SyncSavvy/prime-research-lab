# CHANGELOG.md

## Escada de 90°, hélice e segunda diferença de R² · SES-0072 · REV-0025 · 01/01/2027

- Ingeridas e revisadas independentemente as Issues #87 (`INB-0051`) e #88 (`INB-0052`) em [`QST-0004-escada-helice-r2.md`](research/open-problems/QST-0004-escada-helice-r2.md), [`REV-0025`](research/reviews/2027-01-01-REV-0025.md) e [`SES-0072`](research/sessions/2027-01-01-SES-0072.md) (`DEC-0041`), sem alterar `research/registry.json` nem o volume aprovado *Collected Papers*.
- Adicionada reprodução exata em Python (`experiments/python/qst0004_staircase_helix_r2.py` → `experiments/results/qst0004_staircase_helix_r2.json`) com 4 achados adversariais (contraexemplo $s=-1/5$ para $a=6/5$, colisão mod $360^\circ$ em $n=6$, separação estrita dos círculos externos para $c(n)\ge 3$, troca de ordem $-65/32$ e decaimento da máscara de divisibilidade).
- Formalizados 15 novos teoremas sem `sorry` em `formal/PrimeLab/Geometry/StaircaseHelixR2.lean`, elevando `AuditAxioms.lean` para **280 / 280 declarações auditadas** com `0` violações.

## Fases relativas · SES-0069 · 28/12/2026

[Nota de QST-0004](research/open-problems/QST-0004-fases-relativas.md) com a correção diagonal e o produto de zetas, pendente de revisão. Preservadas a prioridade de THM-0024 e a situação de THM-0027.

## Apresentação do repositório · SES-0068 · 28/12/2026

Nova capa modular e diagramas das fases no README, com navegação para o site, as provas, os experimentos e os artigos. Sem alteração dos resultados científicos.

## Reconciliação pós-merge · SES-0067 · 28/12/2026

Confirmados os quatro workflows após o merge do PR #73. Atualizados memória, fila e dados editoriais. Corrigida a duplicação de INB-0045. Incluídos nota de trabalho e teste reprodutível de interfaces em QST-0009. Nenhuma alteração no registro científico.

## Consistência científica (2ª rodada) · SES-0066 · REV-0024 · 28/12/2026

- Publicadas a revisão independente [`REV-0024`](research/reviews/2026-12-28-REV-0024.md) e a sessão [`SES-0066`](research/sessions/2026-12-28-SES-0066.md) na branch `feat/scientific-consistency` (PR #73), sem novas investigações nem promoções de status em `research/registry.json`.
- Confirmadas as 8 correções de `SES-0065` e aplicadas 7 correções adicionais (`A1`–`A7`), além das demonstrações completas de `INV-0006`, `INV-0007`, `LEM-0012`, `THM-0019`, `LEM-0013`, `INV-0009` (itens 1–3 e cauda de Parte VI) e `THM-0024` (parcelas 1–3, preservando `CHANGES_REQUESTED`).
- Auditado linha a linha `papers/phase-cancellations/main.tex` (Lema 1 `$q=2^e$`, hipóteses/limites do Teorema 1(v) de Ford 2008, bibliografia primária e Seção 5 de contexto bibliográfico sem reivindicação prematura de ineditismo).
- Expandida a cobertura Lean 4 em +11 declarações (`254 → 265` em `AuditAxioms.lean`, `lake build` e `#print axioms` com `0` violações) em `IntrinsicArithmeticGeometry.lean`, `DivisorWaveCore.lean`, `PrimeSemiprimeContrast.lean` e `SieveEnergyCRT.lean`.
- Inspecionados visualmente todos os PDFs compilados (`0` erros, `0` avisos, `0` overfulls), ampliados os testes de consistência (`21/21` em `npm run check:science`) e revisadas manualmente todas as 16 alterações de hash em `research/publication-lock.json`.

## Consistência científica · SES-0065 · 28/12/2026

Validação de consistência no CI, correções nos capítulos 3–5 e 7–9, escopo Lean e preprint de THM-0027. Sem promoção de status.

## Reconciliação do PR #49 · 27/12/2026

Proposta THM-0026 e EXP-0013 com auditoria REV-0017, referências corrigidas e evidência experimental reproduzida. O registro mantém `PROOF_PROPOSED`/`UNDER_REVIEW`; as declarações Lean são auxiliares finitas, não certificam a parte analítica. Nenhuma nova investigação.

## SES-0041 · 19/12/2026 · Retificação focal

[Conferência do parecer](research/sessions/2026-12-19-SES-0041.md). Corrigidos o meio argumento hiperbólico e a distinção entre E e o caso 10 na auditoria do PR #47.

## SES-0038 · 19/12/2026 · Revisão Independente e Formalização Lean 4 do PR #49 (`QST-0004` / `INV-0003`) + Auditoria Separada do PR #47

- Publicada a revisão matemática independente [`REV-0017`](research/reviews/2026-12-19-REV-0017.md) e a sessão [`SES-0038`](research/sessions/2026-12-19-SES-0038.md) (decisão `DEC-0030`, registro 84 → **86 itens** com `THM-0026` em `PROOF_PROPOSED`/`PENDING`/`IN_PROGRESS` e `EXP-0013` em `UNDER_REVIEW`/`PENDING`, preservando `QST-0004` em `OPEN` e 10 investigações ativas).
- Formalizados **22 teoremas públicos** em `formal/PrimeLab/Geometry/DiagonalCircles.lean` (`lake build` + `AuditAxioms.lean` aprovados localmente: **149 / 149 declarações**, 0 violações, zero `sorry`).
- Adicionada suíte adversarial `experiments/python/qst0004_diagonal_audit.py` (`EXP-0013`): reconstrução inteira exata para $m = 2$ (23.392 inteiros até $100\,000$, 0 colisões), contraexemplo espúrio de multiplicidade 3 em $n = 360$ no ponto $(12, 50)$ (registrado em `research/refuted/2026-12-19-qst0004-intersecoes.md`), média de Parseval de $W_n(u)$ e paridade exata com `SyncSavvy/zeta-lab/src/math/diagonalCircles.ts`.
- Auditado separadamente o PR #47 (`research/qst-0004-desvio-focal`, `9698c0e`): demonstrações e `qst0004_foco.py` validados, pendente apenas rebase sobre `main` pós-PR #48.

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

[INB-0031](research/inbox/2026-12-21-INB-0031.md) e [auditoria](research/sessions/2026-12-21-SES-0045.md) em QST-0004. Acrescenta experimento Python com duas janelas, oito cortes e controle de falsos positivos.

## SES-0044 · 20/12/2026 · Cordas e raízes

[Estudo INB-0030](research/inbox/2026-12-20-INB-0030.md) e [verificação](research/sessions/2026-12-20-SES-0044.md) em INV-0003 e QST-0004. Construção da média geométrica e proposta de variância logarítmica por eixo primo, pendente de revisão.

## SES-0060 · 27/12/2026 · Complemento de reprodução e revisão adversarial (#68)

Reprodução dos três controles Python; parecer independente registrado em `research/reviews/2026-12-27-pr-68-independent-audit.md`. Correções: Lema C e ramo 3∤n do Lema D já formalizados; Teste B restrito à valuação um; intervalos primitivos distinguíveis da escala inteira. Nenhuma promoção ou nova investigação; escopo analítico e QST permanecem abertos.

## SES-0064 · 27/12/2026 · Protocolo v1.1 e reconciliação de governança

Autorização humana obtida para aplicar as emendas A/B de DEC-0017; o PR de governança preserva todos os gates e não altera resultados científicos. Ruleset [29389691](https://github.com/SyncSavvy/prime-research-lab/rules/29389691) ativo, com três checks obrigatórios em modo estrito, PR, resolução de conversas, sem bypass, bloqueio de force push e exclusão. Adoção de 1 aprovação humana e descarte de aprovações antigas continua pendente (0/false observados). O PR [#70](https://github.com/SyncSavvy/prime-research-lab/pull/70) foi integrado pelo mantenedor; promoção formal restrita confirmada na main (`a3a871a`). Detalhes em [SES-0064](research/sessions/2026-12-27-SES-0064.md).

A promoção restrita foi integrada pelo mantenedor no PR #70 (`a3a871a`); autorização explícita posterior permite executar, em seu nome, merges pontuais de PRs já revisados e com todos os checks aprovados, um por vez, sem auto-merge habilitado, sem gasto, sem modificar proteções ou ampliar escopo científico.

## SES-0062 · 27/12/2026 · Promoção Formal Exclusiva (`THM-0030`, `THM-0034`, `THM-0035` / `REV-0023`)

- Auditoria semântica independente [`REV-0023`](research/reviews/2026-12-27-REV-0023.md) sobre `REV-0021`, PR #65 (`D_mul_two_prime_ne_gap`) e commit auditado `b6b964b3d44af518ef4213164ca9371b85ea4db0` (reconciliado sobre `main` pós-PR #69 `31514dc`, ajustando apenas 1 linha de comentário `/-!` em `LayerDeformation.lean:23` sem enfraquecer `validate-registry.mjs`), combinando CI Lean remoto (`52058879272` / `52055096942` / `52053745681`) e reprodução local de `lake build` + `AuditAxioms.lean` (**232 / 232 declarações**, 0 violações, apenas `[propext, Classical.choice, Quot.sound]`).
- Proposta em PR exclusivo (`research/formal-promotion-qst0004`, `DEC-0037`) a promoção a `FORMALLY_VERIFIED` apenas de `THM-0030`, `THM-0034` e `THM-0035`, preservando integralmente a Biblioteca de Provas (`SES-0063`) e mantendo `THM-0029`, `THM-0027` e `THM-0031`–`THM-0033` fora da promoção. Integração aguarda revisão humana.

## SES-0063 · 27/12/2026 · Provas e Demonstrações

A biblioteca dá acesso à leitura matemática, aos pareceres e à classificação por origem. THM-0021 e THM-0022 recebem textos propostos. LEM-0014 volta à revisão quanto à extensão fora da hipótese. Nenhum selo de verificação formal alterado.

## SES-0059 · 27/12/2026 · Legendre e Andrica

OPN-0003 e OPN-0004 entram como problemas clássicos abertos vinculados à geometria das camadas. Experimento finito em 1.000 intervalos. Sem promoção científica.

## SES-0058 · 27/12/2026 · QST-0004

Integração de [INB-0043](research/inbox/2026-12-27-INB-0043.md) com figura comparativa de 4 e 6 e avaliação [REV-0021](research/reviews/2026-12-27-REV-0021.md). Explicitado o domínio positivo de THM-0034 e acrescentada a prova Lean do caso par de THM-0035. Nenhuma promoção automática.

## SES-0057 · 26/12/2026 · Consolidação das Provas, Lean 4 Integral (`231` declarações) e Artigo LaTeX (`REV-0020`)

- Executada auditoria independente multi-agente [`REV-0020`](research/reviews/2026-12-26-REV-0020.md) (5 contextos isolados: Agentes A–E) sobre `THM-0027`, `THM-0029`–`THM-0035` e `EXP-0014`, `EXP-0016`–`EXP-0020` (SHAs `1bc0d85`, `b69b7b4`, `52eca46`, Issues `#58` e `#62`): 0 refutações fatais, 6/6 experimentos reproduzidos independentemente com 0 discrepâncias (incluindo `layerRotation.ts` do Zeta Lab).
- Formalizados integralmente sem `sorry` nem axiomas customizados: `formal/PrimeLab/Geometry/LayerDeformation.lean` (27 teoremas públicos fechando `THM-0030` nível 2 e `THM-0035` integral com `Real.sqrt` e nível 4) e `formal/PrimeLab/Geometry/PhaseCancellationsBridge.lean` (16 teoremas públicos fechando 100% do núcleo finito/algébrico de `THM-0027` desde `R_re`/`R_im` até o critério de Fermat); `PrimeLab/AuditAxioms.lean` ampliado de 188 para **231** declarações auditadas.
- Retificados `REV-0018.md` (intervalo diádico único $(\frac{\sqrt{W}}{2\sqrt{qp}}, \sqrt{W}]$ e CRT mod $2M_Y$), `THM-0035.md`, `divisor-circles.mdx`, `divisor-moments.mdx` (publicada Seção 9 com `THM-0027`/`EXP-0014`), `papers/bibliography.bib`, `research/registry.json` (7 bugs de metadados/DAG corrigidos; 8 teoremas e 6 experimentos em `VERIFIED_INFORMALLY`/`APPROVED`; zero promoção prematura a `FORMALLY_VERIFIED`) e `src/lib/scientificCatalog.ts` (8 novos resumos editoriais versionados).
- Escrito e compilado o artigo científico consolidado `papers/arithmetic-rotations/main.tex` (16 páginas, TikZ, bibliografia verificada) e integrado a `.github/workflows/ci-latex.yml`. Sessão em [`SES-0057`](research/sessions/2026-12-26-SES-0057.md) e decisão em `DEC-0036`.

## SES-0056 · 25/12/2026 · Deformação e distância entre primos

[THM-0035](research/theorems/THM-0035.md) deriva de THM-0030 o critério exato de igualdade e a classificação do nível 4. [EXP-0020](experiments/results/qst0004_prime_distance.json) e [sessão](research/sessions/2026-12-25-SES-0056.md) aguardam revisão independente. Sem alegação de prioridade.

## SES-0055 · 25/12/2026 · QST-0004 · Relógios e giro rígido

[THM-0034](research/theorems/THM-0034.md) prevê as chegadas rígidas com as esperas ou pela distância ao próximo quadrado. [EXP-0019](experiments/results/qst0004_layer_clocks.json) confere 20.996.790 previsões. O módulo [LayerClocks](formal/PrimeLab/Geometry/LayerClocks.lean) cobre a versão discreta de THM-0029 e os níveis 0 e 1 de THM-0030. A página de geometria ganhou um simulador. [Revisão técnica e roteiro](research/reviews/2026-12-25-REV-0019.md).

## SES-0054 · 25/12/2026 · QST-0012

[THM-0033](research/theorems/THM-0033.md) e EXP-0018 refutam o critério de multiplicidades por três cruzes. Revisão pendente.

## SES-0053 · 25/12/2026 · QST-0012

[THM-0032](research/theorems/THM-0032.md) propõe a congruência de E e D e a frequência limite 97/1920 para 16p. EXP-0017 separa suporte e multiplicidades até um milhão. [Sessão](research/sessions/2026-12-25-SES-0053.md) pendente de revisão.

## SES-0052 · 24/12/2026 · Rigidez da cadeia móvel

[THM-0030](research/theorems/THM-0030.md) caracteriza os níveis 0, 1 e 2 de D. [THM-0031](research/theorems/THM-0031.md) propõe uma família infinita com a mesma ponta e os mesmos segmentos. [EXP-0016](experiments/results/qst0004_rigidity.json) cobre 2 a 100.000. [Sessão](research/sessions/2026-12-24-SES-0052.md) com revisão pendente e QST-0012 aberta em INV-0003.

## SES-0051 · 24/12/2026 · Sucessor e rotações simultâneas

[THM-0029](research/theorems/THM-0029.md) em PROOF_PROPOSED, revisão pendente (INV-0003 / QST-0004). A última fase exata e o número de camadas recuperam o natural. [Sessão e reprodução](research/sessions/2026-12-24-SES-0051.md).

## SES-0049 · 23/12/2026 · Issue #58 (`INV-0003` / `QST-0004`): Cancelamentos de Fases, Densidade Exata $17/64$ e Lean 4

- Ingerida a Issue #58 (`INB-0035`) e publicada a revisão independente [`REV-0018`](research/reviews/2026-12-23-REV-0018.md) com sessão [`SES-0049`](research/sessions/2026-12-23-SES-0049.md) e decisão `DEC-0031` (registro 84 → **86 itens**: `THM-0027` em `PROOF_PROPOSED`/`PENDING`/`IN_PROGRESS` e `EXP-0014` em `UNDER_REVIEW`/`PENDING`; `QST-0004` permanece `OPEN`).
- Executado `experiments/python/issue58_phase_cancellations.py` (`EXP-0014`) até $N = 10^7$ com 0 discrepâncias ($Z(10^7) = 1.654.309$, $16{,}5431\%$) e decomposição do resíduo não-dominante.
- Demonstrado incondicionalmente em `REV-0018` que $\lim_{N\to\infty} Z(N)/N = 17/64 = 26{,}5625\%$ (superando a cota inferior de $18{,}41\%$) via identidade de banda $S_e(pv) = 2\sum_{\sqrt{2^e v/p} < d < \sqrt{2^e pv}} \chi_4(d)$ ($p \equiv 3 \pmod 4$) e teorema de Erdős–Tenenbaum–Ford.
- Formalizados 19 teoremas públicos sem `sorry` em `formal/PrimeLab/Geometry/PhaseCancellations.lean`.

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

- Ingerida a demonstração do ChatGPT em `#issuecomment-7753543496` (`INB-0021`) e publicada a revisão analítica completa `research/reviews/2026-12-15-REV-0015.md` (decisão `DEC-0028`, registro 70 → 71 itens com `THM-0024` em `PROOF_PROPOSED`/`PENDING` e atualização de `QST-0009` em `OPEN`, sem nova `INV` e sem alterações de UI/Lean/CI).
- Provados incondicionalmente (`THM-0024`): auditoria e nitidez da obstrução global $R_{\text{global}} \to \infty$ em $H = c X^\alpha \log X$; teoria do destendenciamento por blocos (fração removida $1 - 1/(24 V K^2)$, falha de $K$ fixo, diluição de denominador de $R_{\text{blk}}$, perda de flutuações via $[\Pi_K, T_H]$, largura ótima $W^* \asymp X^{2/3} L$) vs. destendenciamento contínuo sem perda ($F_{\text{add}}, F^\star, F_{\text{loc}}$); e decaimento incondicional exato $\operatorname{HL\_tail}(X, \alpha, \lfloor c X^\alpha \log X\rfloor) = \frac{1+k}{2\alpha k}(\frac{\log\log X}{\log X})^2 + \frac{(1+k)(\log c + \gamma + \log(2\pi) - 1)}{\alpha k}\frac{\log\log X}{(\log X)^2} + O(L^{-2}) \to 0$.
- Derivada a estimativa condicional (sob $\text{HL}_{\text{unif}}$) de $R_{\text{res}}$ via fatores locais de dois canais $\mathcal{F}_{UV}(\ell; d)$ (incluindo inversão de sinal em $\alpha_0 \approx 0{,}361896$ e escala de transição $\Theta(1)$ em $H = X^\theta$), corrigidos os IDs arXiv em `REV-0014-bibliography.md` (Gorodetsky `arXiv:2111.00853`, Evans `arXiv:2102.12297`) e incluída verificação reproduzível enxuta em `experiments/python/qst0009_detrending_asymptotics.py`.

## SES-0028 · 15/12/2026 · Issue #42 (`INV-0010` / `REV-0014`): Energia de Contraste Espectral Primo–Semiprimo

- Ingerido o comentário #7738362107 da Issue #42 (`INB-0020`) mantendo foco exclusivo dentro de `INV-0010` (66 → 70 registros: `DEF-0014`, `THM-0023`, `EXP-0010`, `QST-0009`), acompanhado de `REV-0014`, bibliografia verificada (`REV-0014-bibliography.md`), catálogo de contraexemplos (`prime-semiprime-contrast-counterexamples.md`), decisão `DEC-0026` e Seção 5 em `inv-0010-sieve-energy-correlations.mdx`.
- Executado `experiments/python/prime_semiprime_contrast.py` até $X = 10^8$ (`exp-0010-prime-semiprime-contrast.json` + gráfico `exp-0010-contrast-R-Delta.png`, erro sliding vs. FFT $\le 1{,}67\times 10^{-12}$): demonstrada inversão de sinal por deriva espacial dos semiprimos em $\alpha = 0{,}40 / 0{,}45$ ($R_{\text{global}} = 1{,}1514 \to R_{\text{block100}} = 0{,}9657$ em $X=10^8, H=3000$; contraexemplo sintético $14{,}4354 \to 0{,}9965$), efeito desprezível de `mod 12` ($< 2\times 10^{-4}$), e decomposição exata provando que 52%–72% da supressão residual vêm da cauda de congruências $p > y$ (`HL_tail`).
- Formalizados **15 novos teoremas públicos** sem `sorry` em `formal/PrimeLab/Geometry/PrimeSemiprimeContrast.lean` (`lake build` + `AuditAxioms.lean` 91/91 sem violações; mantidos em `IN_PROGRESS` sem merge).

## SES-0027 · 15/12/2026 · Issue #42 (`INV-0010` / `REV-0013`): Energia do Crivo, Correlações CRT e Transferência Global–Local

- Ingerida a Issue #42 (`INB-0019`) e registrada `INV-0010` (`DEF-0013`, `THM-0021`, `LEM-0014`, `THM-0022`, `QST-0008`, `EXP-0009`) sem colisões com `PR #41` (59 → 66 itens), acompanhada de `REV-0013`, bibliografia (Gorodetsky 2024, Montgomery–Soundararajan 2004, Goldston–Montgomery 1987, Buchstab 1937), catálogo de obstruções e página MDX `inv-0010-sieve-energy-correlations.mdx`.
- Implementado `experiments/python/sieve_energy.py` (`EXP-A`, `EXP-B` até $X=10^8$ com $H=1$, `EXP-C` com controles i.i.d., paridade e roda mod 30) e formalizados 12 teoremas finitos sem `sorry` em `formal/PrimeLab/Geometry/SieveEnergyCRT.lean`. Sem merge nem promoção prematura.

## SES-0029 · 15/12/2026 · ENG: `ArithmeticPhaseObservatory` + Camada Geométrica Euler–Maclaurin e Correções do PR #43 (`feat/arithmetic-phase-observatory`)
- Criado e aperfeiçoado o motor `src/lib/arithmeticPhase.ts`: continuação Euler–Maclaurin com cota analítica rigorosa (NIST DLMF §25.2.9) separada da estimativa heurística de arredondamento IEEE-754, tratamento exato do polo $s = 1$, avaliação Laurent–Stieltjes na vizinhança perfurada $0 < |s - 1| < 10^{-4}$ com cota rigorosa de Cauchy $|R_3(w)| \le 4(2|w|)^4/(1-2|w|)$ sem cancelamento $0/0$, singularidades removíveis $s_k = 1 + i\frac{2\pi k}{\ln 2}$, camada geométrica da espiral logarítmica assintótica $S_N(s) - \zeta(s) = N^{1-s}/(1-s) + O_s(N^{-\sigma})$ com fator radial por volta $k = \exp(2\pi(1-\sigma)/|t|)$ e classificação exata (`s.re === 1`, `s.im === 0`), composição multiplicativa de rotações primas e decomposição primos/semiprimos explicitamente distinguida de `INV-0010`.
- Ampliado `src/components/visualizations/ArithmeticPhaseObservatory.tsx` com sobreposição da espiral na mesma escala/coordenadas, alternância escala fixa vs. escala automática, centragem em $0$ ou $\zeta(s)$, painel de referência geométrica e explicação dinâmica dos regimes ($\sigma > 1$, $\sigma = 1$, $\sigma < 1$, $t = 0$, $s = 1$).
- Integrada e atualizada `src/content/docs/analytic-number-theory/arithmetic-phase-observatory.mdx` (documentando a relação geométrica como consequência clássica de NIST DLMF §25.2 sem alegação de originalidade), sidebar `9D`, links na home e em `euler-product-zeta.mdx`, estilos responsivos em `src/styles/custom.css` e suíte `tests/arithmetic_phase.test.ts` (malha multiprecisão de 12 pontos, 6 regimes geométricos e renderização SSR). Preservados integralmente os 59 registros canônicos e todas as visualizações existentes (`DEC-0027`).

## SES-0025 · 15/12/2026 · INV-0009, Parte VII

INB-0018 propõe detectar um par não real por uma restrição bidimensional uniforme em centro e deslocamento. O modelo sintético passa até ordem 128 e falha na ordem 130. A equivalência proposta requer ordens ilimitadas e não prova RH. Revisão independente pendente.

## SES-0024 · 15/12/2026 · INV-0009, Parte VI

INB-0017 propõe positividade em todos os deslocamentos para matrizes até ordem 128. Usa Platt–Trudgian e interpolação intervalar. Ordem arbitrária e QST-0007 continuam em aberto. Sem promoção de status ou merge.

## SES-0023 · 15/12/2026 · Consolidação em revisão

Integra os candidatos #29 e #36 (inclui #33), REV-0009 e INV-0008. Preserva os 59 itens da base e reúne 71 IDs anteriores. INV-0009 é o 72º item, em investigação. Não há aprovação científica ou prova de RH.

## [SES-0021] — 2026-12-14 (`research/intrinsic-arithmetic-geometry` — `INV-0008`: Geometria Intrínseca do Espectro Aritmético Infinito)
- **Nova Investigação (`INV-0008`, `INB-0015`, `REV-0010`, `DEC-0022`):** Registro expandido de 59 → **69 itens** sem colisão com `PR #29`, `PR #33` (`INV-0006`), `PR #36` (`INV-0007`) ou `research/issue-37-divisor-wave-review` (`REV-0009`). Adicionados `DEF-0011`–`0012`, `LEM-0012`–`0013`, `THM-0018`–`0020`, `QST-0007`, `EXP-0008` e `INV-0008`, mantendo estritamente `PROOF_PROPOSED` / `IN_PROGRESS` / `OPEN`.
- **Revisão Adversarial, Bibliografia e Contraexemplos:** `REV-0010` + relatório bibliográfico + catálogo de contraexemplos (singularidade removível $K(1)=-4$ com $R_K \approx 2{,}30$, limiar de mergulho isométrico $s_{\mathrm{crit}} \approx 4{,}009364$, degenerescência unitária, deslocamento de coordenada, falsos positivos compostos em $s=80,120$, contraexemplos simétricos positivos em $\mathbb{R}$ com zeros fora da linha crítica).
- **Experimentos Reproduzíveis (`EXP-0008`):** Reprodução verbatim de `curvatura_primos.py`, `gauss_curvatura.py` (`gauss_601.csv` `max_abs_diff = 1,82e-12`) e `estabilidade.py`, mais recuperação calibrada de 50 e 100 primos via $K(s)$, 50 primos via Bernoulli racional, condicionamento de Prony ($\kappa \approx 3{,}04\times 10^{40}$) e momentos de Stieltjes–Hankel sem zeros em 160 dígitos ($r=1..10$ positivos; quebra em $r=5$ para $\sigma = 0{,}05$).
- **Lean 4 (`formal/PrimeLab/Geometry/IntrinsicArithmeticGeometry.lean`):** 18 teoremas algébricos e de matrizes de momentos finitas sem `sorry`, `lake build` aprovado, **82/82** declarações auditadas em `AuditAxioms.lean` com 0 violações.
- **Documentação & LaTeX:** `src/content/docs/investigations/inv-0008-intrinsic-arithmetic-geometry.mdx`, `papers/intrinsic-arithmetic-geometry/main.tex` (adicionado ao `ci-latex.yml`, compilado localmente com `pdflatex`).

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

## [0.1.9] — 2026-12-13 (`feat/task-dispatcher-ops` / `SES-0010` + reconciliação PR #23 — Dispatcher de Tarefas Issue #21)
- **Dispatcher de Tarefas (`agents/dispatcher/`, `npm run dispatch`, `agents/prompts/dispatcher.md`, `DEC-0020`):** Suporte completo aos modos `SCI`, `ENG`, `PUB`, `ENG_PUB` (ciclos exclusivamente de engenharia e publicação) e `AUTO` com 1 tarefa/ciclo, classificação de issues (`[SCI]`/`[ENG]`/`[PUB]`/`[OPS]`, `P0`–`P3`, `ready`/`in-progress`/`blocked`/`review`/`done`), alternância `SCI`↔`ENG` em empate, deduplicação contra PRs abertos, detecção de conflito de arquivos (`CONCURRENT_PR_FILE_CONFLICT`), orçamento de passos/tempo, checkpoint e recuperação após interrupção, `--dry-run` por padrão e suíte dedicada em `tests/dispatcher.test.ts`.
- **Reconciliação com `main` (`0911a4f`):** Preservados integralmente os 48 registros canônicos, `SES-0011`, `REV-0008`, `EXP-0007`, `LEM-0010`/`LEM-0011`, `QST-0005` (`OPEN`), `ScientificDiary.astro` (PR #14) e `DependencyGraph.tsx` (PR #24 / Issue #19).
## [SES-0009] — 2026-12-13 (`research/inv-0005-spectral-arithmetic` / `SES-0009` — Geometria Espectral da Aritmética, PR independente)
- **Nova Investigação (`INV-0005`, `INB-0007`, `REV-0007`, `DEC-0019`):** Conecta `INV-0001`, `INV-0003` e `INV-0004` em PR independente sem colisões com o PR #12 (31 → 42 registros: `INV-0005`, `DEF-0009`–`DEF-0010`, `LEM-0009`, `THM-0013`–`THM-0017`, `QST-0006`, `EXP-0006`).
- **Revisão Matemática & Fronteiras:** Enquadramento na literatura do gás de Riemann (Julia 1990, Spector 1990, Bakas–Bowick 1991, Bost–Connes 1995), isometrias $T_p$, prova functorial de $C(s)$ e $F_k(s)$, fatoração unitária $W$ dando $C^*(s) = \frac{1}{2}(\zeta(s)^2/\zeta(2s)+1)$, cancelamento em $s = -2j$ pares, polos em $s = -(2j-1)$, equivalência estritamente condicional com a RH (sem validar provas recentes) e distinção frente a Hilbert–Pólya.
- **Experimento Reproduzível (`EXP-0006`):** `experiments/python/spectral_arithmetic_exp.py` → `experiments/results/exp-0006-spectral-arithmetic.json` (0 discrepâncias exatas em $N \le 10.000$ e 10.000 pares de momentos, mais checagem numérica de traços e polos).
- **Lean 4 (`formal/PrimeLab/Spectral/ArithmeticSpectrum.lean`):** 13 teoremas finitos sem `sorry` auditados em `AuditAxioms.lean` (mantidos em `IN_PROGRESS` até aprovação do CI no PR).
- **Visualização, MDX & LaTeX:** `src/lib/spectral.ts`, `SpectralExplorer.tsx`, `spectral-arithmetic.mdx`, `inv-0005-spectral-arithmetic.mdx`, `papers/spectral-arithmetic/main.tex` (incluído em `ci-latex.yml`) e `tests/spectral.test.ts`.

## [0.1.8] — 2026-12-13 (`research/qst-0005-m2-congruence-obstructions` / `SES-0011` — Revisão Issue #22 / `QST-0005`)
- **Ingestão e Revisão Independente (`INB-0008`, `REV-0008`, `DEC-0021`):** Parecer `APROVADO` para os Lemas A e B da Issue #22 com ajuste explícito da hipótese `$q$ primo ímpar` no corolário de potências do Lema A (contraexemplo composto: $q = 1155, e = 2, c(1155^2) = 41 \equiv 1 \pmod 8$).
- **Registro Canônico (45 → 48 itens, sem colisão com PR #13):** Adicionados `LEM-0010` (Lema A, mod 32), `LEM-0011` (Lema B, mod 16) e `EXP-0007`; atualizado `QST-0005` preservando status estritamente `OPEN`.
- **Reprodução Exata (`EXP-0007`):** Versionados `experiments/python/m2_prime_composite_congruence_exp.py` e `experiments/results/exp-0007-m2-prime-composite-congruences.json` reproduzindo exatamente $N = 100.000$ (90.407 compostos, 265 ímpares / 19.083 pares sobreviventes, 78,599002% eliminação, 0 colisões com $p$ ilimitado), estendendo a $N = 500.000$ (0 colisões) e catalogando 10 compostos até $10^5$ com $M_2(n) = r^2$ quadrado perfeito (menor: $n = 30, M_2(30) = 938^2$).
- **Formalização Lean 4 (`DivisorMomentCongruences.lean`, `AuditAxioms.lean`):** Formalizados 12 novos teoremas sem `sorry` cobrindo integralmente Lema A, Lema B, bijeção dos pares mistos e corolários de potências; **51 / 51 (100%)** declarações públicas auditadas com apenas `propext`, `Classical.choice`, `Quot.sound` (mantidos em `IN_PROGRESS` até CI + revisão humana).

## [0.1.7] — 2026-12-12 (`research/inv-0003-divisor-moments-consolidated` / `SES-0008` — Consolidação dos PRs #9 e #10, Issue #11)
- **Ingestão e Auditoria de Consolidação (`INB-0006`, `REV-0006`, `DEC-0018`):** Consolidados os PRs #9 (`ad8e933`) e #10 (`5b57581`) em uma única branch candidata a partir da base do PR #10, preservando `SES-0007` e documentando o mapeamento canônico de IDs.
- **Correções Matemáticas:** Separada nitidez de `THM-0008` entre $k \ge 1$ ($n = p^2$) e $k = 0$ ($\tau(n) \in \{3, 4\}$, testemunhas $n = 6, 8$); corrigida desigualdade de abscissa em `THM-0007` para $M_k(n) \ge n^{2k}$; registrado contraexemplo livre de quadrados em `DEF-0008` ($M_2(2)\cdot M_2(3) = 2500 \neq 1538 = M_2(6)$).
- **Correção de Precisão `BigInt` (`src/lib/math.ts`, `DivisorGeometry.tsx`, `tests/math.test.ts`):** Conversão para `BigInt` antes das operações aritméticas (`toPositiveBigInt`, `isqrtBigInt`, `getDivisorPairsBigInt`, `radiusSqBig`), validação `Number.isSafeInteger` e regressão exata em $n = 100000007$.
- **Auditoria Lean 4 100% Completa (`DivisorMoments.lean`, `AuditAxioms.lean`, `tests/security_and_axioms.test.ts`):** Formalizados `excessMoment_zero_eq_one_iff` e `excessMoment_prime_sq` sem `sorry`; incluídas 2 declarações públicas antes omitidas de `TransportedAddition.lean`; **39 / 39 (100%)** declarações públicas auditadas em `#print axioms` (apenas `propext`, `Classical.choice`, `Quot.sound`) com guarda automatizada no Vitest. Novos itens permanecem em `IN_PROGRESS` até aprovação do CI no PR.
- **Registro Canônico (40 → 45 itens):** Adicionados `THM-0010` (polos de $F_k(s)$), `THM-0011` (otimalidade $E_k(X) \neq o_k(X^{2k})$) e `THM-0012` (Mellin $k = 1$) em estado **`PROOF_PROPOSED`** (`reviewStatus: "PENDING"`), **`QST-0005`** (`OPEN`, injetividade aberta de $M_2$ com contraexemplos de $M_1$) e **`EXP-0005`** (reprodução exata $1 \le n \le 2.000.000$ sem colisões em $M_2$, 330 buckets de $M_1$ em $1..5000$ e checagem Mellin $k = 1$).

## [0.1.6] — 2026-12-12 (`research/inv-0003-divisor-moments` / `SES-0007` — Teoria dos Momentos Geométricos dos Divisores, Issue #8)
- **Ingestão e Revisão Independente (Issue #8):** Arquivada em `research/inbox/2026-12-12-INB-0005.md` e revisada criticamente em `research/reviews/2026-12-12-REV-0005.md` (notação $D_\le(n)$, contraexemplo de não-multiplicatividade de $M_1$, nitidez $G_k(n) = (2n)^k \iff n = p^2$, recuperação $n = \sqrt{q_{\max}-1}$ via Newton e fórmula exata via $H_{k-2j}(n)$).
- **Registro Canônico (31 → 40 itens):** Adicionados `DEF-0008`, `THM-0006`..`THM-0009`, `LEM-0007`, `LEM-0008`, `QST-0004` e `EXP-0004` vinculados a `INV-0003` e `INV-0004`.
- **Experimentos (`EXP-0004`):** Reprodução aberta exata em `experiments/python/divisor_moments_exp.py` (14.000 comparações em $n \le 2000, k \le 6$, 0 discrepâncias) → `experiments/results/exp-0004-divisor-moments.json` + script Wolfram opcional `experiments/wolfram/divisor_moments.wl`.
- **Formalização Lean 4 (`DivisorMoments.lean`):** 9 declarações finitas sem `sorry` (`lake build` + `#print axioms` aprovados localmente: **35/35 declarações**, somente `propext`, `Classical.choice`, `Quot.sound`), mantidas em `IN_PROGRESS` até aprovação do CI no PR.
- **Visualização Interativa, MDX & LaTeX:** Ampliado `DivisorGeometry.tsx` com seletor $n$ e ordem $k$, tabela de contribuições `BigInt` e momentos resultantes; nova página `src/content/docs/divisor-geometry/divisor-moments.mdx`, atualização de `papers/divisor-geometry/main.tex` e `vite.server.watch.ignored` em `astro.config.mjs`.
- **Proposta de Protocolo v1.1 (`DEC-0017`):** Registrada em `research/pending/protocol-v1.1-proposal.md` para GitHub Issues diretas e experimentos Wolfram opcionais com reprodução aberta obrigatória.

## [0.1.5] — 2026-12-12 (SES-0006, proposta)
- Frente de acessibilidade prima: definição de reticulado e custo, três provas propostas e QST-0003.
- EXP-0003 executado em Python, resultados exatos e script reproduzível; novo dossiê ligado a INV-0002.


## [0.1.4] — 2026-12-12 (SES-0005, proposta)
- Evidência real do CI Lean no commit `219e565c3ba9482beec37252c90f24d006c398e9` (run 49038362059); promoção proposta de THM-0001 e THM-0002 com REV-0003, SHA e axiomas auditados.
- Sincronização de STATE, contexto, fila, roadmap, painel e teste de contagem; preservadas todas as lacunas formais.
- CI Lean e LaTeX passam a executar em todo PR/push na main, sem alterar gates; proteção administrativa e revisão humana ainda necessárias.


Todas as alterações relevantes do **Prime Research Lab** são registradas em ordem cronológica preservando integralmente o histórico científico e técnico.

## [0.1.3] — 2026-12-12 (`feat/observatory-interface-redesign` / `SES-0004` — Interface de Observatório Matemático Vivo)

### Adicionado e Aprimorado
- **Camada de Explicação Humana e Observatório Vivo (`src/components/research/`):**
  - Criados `LabStatePanel.astro` (*Estado do Laboratório* com 4 pilares científicos e barras de progresso derivados ao vivo de `research/registry.json` + `STATE.json`), `RecentDiscoveries.astro` (*Descobertas e Avanços Recentes*) e `HowToReadLab.astro` (*Como Ler Este Laboratório*, legenda visual de status e 3 trilhas de leitura).
  - Adicionados `getLabState()`, `getObservatorySnapshot()`, `REVIEW_LABELS`, `ORIGINALITY_LABELS` e `TYPE_LABELS` em `src/lib/registry.ts` (com teste unitário em `tests/registry.test.ts`).
- **Hero, Painel de Investigações e Leitura Matemática (`src/styles/custom.css`, `src/content/docs/`, `src/components/`):**
  - Refinada a atmosfera visual de laboratório/observatório em temas escuro e claro (sem exagero sci-fi), preservando integralmente navegação, visualizações interativas e rigor matemático.
  - Aprimorados `index.mdx` e `investigations/index.mdx` com cards ricos de investigação, panorama *Revisados vs. Em Formalização vs. Em Aberto*, mapa em grid das 12 linhas permanentes (sincronizado com `QST-0001`/`QST-0002`) e proteção `not-content` para alinhamento limpo de grids no Starlight.
  - Polidos todos os componentes matemáticos e formais (`Definition`, `Theorem`, `Lemma`, `Proof`, `Conjecture`, `OpenProblem` diferenciando `QST` de `OPN`, `Counterexample`, `LeanProof`, `ResearchStatus`, `ResearchHistory`) com chips clicáveis de dependências e conforto visual em KaTeX.

## [0.1.2] — 2026-12-12 (`research/inv-0002-lean-build-fixes` / `SES-0003` — Correção Lean 4, Custos por Modelo, Contexto Rico & `QST-0002`)

### Corrigido e Adicionado
- **Compilação Formal Lean 4.14.0 + Mathlib v4.14.0 (`formal/`):**
  - Corrigidos todos os erros do workflow `49024193594`: `DivisorCount.lean:26` (`rfl` redundante removido), `DivisorCount.lean:52` (prova direta com `Finset.eq_of_subset_of_card_le` + `Nat.prime_def`), `ExponentMonoid.lean:22,25` (`noncomputable def` em `basisVec` e `primeTrans`).
  - Corrigidos erros subsequentes reais em `TransportedAddition.lean` (`Nat.support_factorization` e helper `expVec_eq_zero_of_not_prime` no lugar de `Nat.factorization_eq_zero_of_not_prime`), eliminando também avisos de variáveis não utilizadas.
  - Adicionados teoremas sem `sorry`: `expVec_phi`, `transportedAdd_min_le`, `transportedAdd_eq_min_of_ne`, `expVec_add_jump_iff` e `expVec_add_two_strict_jump`, todos auditados em `AuditAxioms.lean` (exclusivamente `propext`, `Classical.choice`, `Quot.sound`).
  - Adicionado `formal/lake-manifest.json` fixado em Mathlib `v4.14.0` e revisão semântica independente `research/reviews/2026-12-12-REV-0003.md`. Nenhum resultado promovido a `FORMALLY_VERIFIED` antes da aprovação efetiva do CI Lean no PR.
- **Nova Direção em `INV-0002` (`QST-0002`, `INB-0003`):** Registrada questão canônica `QST-0002` sobre previsibilidade das coordenadas primas sob $a \oplus b$ e condições necessárias e suficientes para incrementos de valoração quando $a_p = b_p$, sincronizada em `research/registry.json`, `addition-vs-multiplication.mdx` e `inv-0002-transported-addition.mdx`.
- **Orquestrador de Agentes (`agents/orchestrator/`):** Substituída contabilização fixa de custos por configuração específica por modelo (`pricing.ts`, suportando `DEFAULT_MODEL_PRICING`, prefixos de snapshots e `AGENT_MODEL_PRICING_JSON`) e adicionado construtor de contexto matemático rico (`context.ts`), com cobertura de testes unitários em `tests/orchestrator.test.ts`.
- **Governança e Compatibilidade:** Atualizado `STATE.json` (removendo pendências obsoletas do PR #2), confirmada presença de `SES-0002.md` na `main` (via PR #3), documentada proteção de branch `main` em `CONTRIBUTING.md`/`DEC-0011` e adicionado `.gitattributes` para fins de linha LF em `scripts/*.mjs` e `*.lean`.

## [0.1.1] — 2026-12-12 (`feat/initial-lab-infrastructure` / `SES-0002` — Consolidação & Auditoria)

### Alterado e Adicionado
- **Ingestão de Auditoria:** Arquivada em `research/inbox/2026-12-12-INB-0002.md`.
- **Revisão & Formalização de `LEM-0002`:** Revisado independentemente (`research/reviews/2026-12-12-REV-0002.md`, rev 2, corrigindo ambiguidades de subtração no monoide, salto em $a_p = b_p$ e caso $a = b = 0$) e formalizado sem `sorry` em `formal/PrimeLab/Primes/TransportedAddition.lean`.
- **Correções Estáticas em Lean 4 + Auditoria de Axiomas:** Corrigidos `ExponentMonoid.lean` (`Function.iterate_succ_apply'`), `DivisorCount.lean` (`rfl`) e `DirichletBridge.lean` (`import Mathlib.Tactic.NormNum`); adicionados `formal/PrimeLab/AuditAxioms.lean` e `scripts/audit-lean-axioms.mjs` (integrado ao `ci-lean.yml`).
- **Reclassificação Científica:** `CON-0001` preservado como `SUPERSEDED` e substituído por `QST-0001` (`type: "research_question"`); corrigido o limite documentado de `EXP-0001` para `N ≤ 120`.
- **Gates de Registro:** `scripts/validate-registry.mjs` agora verifica existência real do símbolo Lean declarado, whitelist de axiomas e exige `verifiedCommit` (SHA) + `semanticMatchVerified: true` + `reviewStatus: "APPROVED"` para `FORMALLY_VERIFIED`.
- **Orquestrador & Provedor IA:** Adicionados `agents/orchestrator/governance.ts`, reserva de orçamento prévia à execução (`BLOCKED_BUDGET`), bloqueio explícito por dependências não verificadas (`BLOCKED_UNVERIFIED_DEPS`), concorrência controlada, persistência JSON e `OpenAICompatibleProvider` com trava dupla (execução paga desativada por padrão).
- **Segurança:** `scripts/ingest-chatgpt.mjs` equipado com scanner anti-segredos/PII e sanitização YAML; workflows em `.github/workflows/` endurecidos com `persist-credentials: false`, sanitização via `env:` e verificação anti-`.env`.

## [0.1.0] — 2026-12-12 (`feat/initial-lab-infrastructure` / `SES-0001`)

### Adicionado
- **Interface Web Científica:** Astro 5 Starlight + React + TypeScript + MDX + KaTeX com página principal `Investigations`, 12 linhas de pesquisa, 4 dossiês de investigação (`INV-0001`..`INV-0004`) e 14 componentes científicos reutilizáveis (incluindo `MultiplicativeSpace`, `DivisorGeometry`, `PrimeFactorization`, `DependencyGraph`, `LeanProof`).
- **Memória e Registro Canônico:** `research/registry.json` (23 registros com IDs permanentes), `research/schemas/registry.schema.json`, `scripts/validate-registry.mjs` (Schema + caminhos + DAG acíclico + gate anti-falsificação), `scripts/check-lean-policy.mjs`, `scripts/ingest-chatgpt.mjs`.
- **Caso de Fronteira Preservado:** `research/refuted/2026-12-12-edge-case-n1.md` documentando o contraexemplo $n = 1$ no filtro ingênuo $\lfloor 1/c(n) \rfloor$.
- **Lean 4 + Mathlib:** `formal/lean-toolchain`, `formal/lakefile.toml` (`v4.14.0`), `formal/AGENTS.md` e módulos sem `sorry` (`PositiveNaturals.lean`, `ExponentMonoid.lean`, `DivisorCount.lean`, `DirichletBridge.lean`).
- **LaTeX (`papers/`):** `bibliography.bib` compartilhada e manuscritos em `multiplicative-geometry/`, `divisor-geometry/` e `riemann-zeta/`.
- **Experimentos (`experiments/`):** `EXP-0001` (TypeScript) e `EXP-0002` (Python) com resultados reproduzíveis em `experiments/results/`.
- **Agentes & Governança (`agents/`, `.github/`):** 6 papéis independentes, orquestrador manual/dry-run com orçamento/retries/timeout/cancelamento, 4 workflows GitHub Actions e templates de PR/Issue.
- **Documentação de Continuidade:** `AGENTS.md`, `README.md`, `RESEARCH.md`, `CONTEXT.md`, `STATE.json`, `ROADMAP.md`, `DECISIONS.md`, `CONTRIBUTING.md` e registro de sessão `research/sessions/2026-12-12-SES-0001.md`.
