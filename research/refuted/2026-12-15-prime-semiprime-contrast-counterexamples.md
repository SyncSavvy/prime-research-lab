# Contraexemplos, Obstruções e Hipóteses Refutadas — Contraste Espectral Primo–Semiprimo (`INV-0010` / `REV-0014`)

**Sessão:** `SES-0028` · **Revisão:** `REV-0014` · **Issue:** [#42 (comentário #7738362107)](https://github.com/SyncSavvy/prime-research-lab/issues/42#issuecomment-7738362107)
**Princípio científico:** Nenhuma diferença que desapareça após estratificação espacial ou congruencial deve ser apresentada como assinatura espectral específica dos primos; toda hipótese refutada ou mecanismo confusor permanece explicitamente registrado com testemunhas reproduzíveis.

---

## CE-1 · Inversão de Sinal em $\alpha = 0{,}45$: Excesso Global Espúrio Causado pela Deriva Espacial de Semiprimos

- **Hipótese refutada:** *"Um excesso positivo $\Delta_{\text{global}}(H) > 0$ (i.e. $R_{\text{global}}(H) > 1$, com $z > +5\sigma$) sob o modelo nulo global condicionado ao crivo indica excesso espectral intrínseco entre primos e semiprimos."*
- **Testemunha real (`EXP-0010`):** Em $I = (10^7, 2\cdot 10^7]$, $\alpha = 0{,}45$, $y = 1412$ ($|P| = 606\,028$, $|B| = 146\,106$):
  - **Modelo nulo global ($K=1$):** em $X = 10^7, \alpha = 0{,}45$, $R_{\text{global}}(3000) = 1{,}1222$ ($z = +5{,}14\sigma$; $R_{\text{global}}(10000) = 1{,}5668$). Em $X = 10^8, \alpha = 0{,}45$, o efeito agrava-se drasticamente para **$R_{\text{global}}(3000) = 1{,}1514$ ($z = +40{,}77\sigma$!)**, e a inversão de sinal passa a ocorrer já em $\alpha = 0{,}40$ ($R_{\text{global}}(3000) = 1{,}0178, z = +1{,}99\sigma$).
  - **Modelo nulo estratificado por blocos espaciais ($K=100$, largura $L \gg H$):** em $X = 10^7, \alpha = 0{,}45$, $R_{\text{block100}}(3000) = 0{,}8924$ ($z = -6{,}15\sigma$); em $X = 10^8, \alpha = 0{,}45$, $R_{\text{block100}}(3000) = 0{,}9657$ ($z = -6{,}84\sigma$; em $\alpha = 0{,}40$, $0{,}9460, z = -8{,}76\sigma$) — o excesso desaparece completamente e **inverte-se para supressão** (idêntico sob `blocos × mod 12`).
- **Mecanismo analítico exato:** Em $n \in (X, 2X]$ no regime cúbico $y = X^\alpha$, a densidade local de primos decai suavemente como $\rho_P(n) \sim 1/\ln n$ ($-4\%$ ao longo de $(X, 2X]$, decis de $1{,}0220$ a $0{,}9827$), ao passo que a densidade local de semiprimos $y$-rugosos $pq \in (X, 2X]$ cresce fortemente como
  $$\rho_B(n) \sim \frac{1}{\ln n}\ln\!\left(\frac{\ln n}{\ln y} - 1\right),$$
  saltando $+27{,}4\%$ entre o primeiro e o último decil ($0{,}8668 \to 1{,}1047$ em $X = 10^7, \alpha = 0{,}45$). Esse gradiente macroscópico gera um campo médio local $\mu(t) = \rho_P(t)/a - \rho_B(t)/b \neq 0$ que injeta na energia uma componente **quadrática**
  $$J_{\text{het}}(H) \approx H^2 \int_0^1 \mu(t)^2\,dt$$
  ($J_{\text{het}}(3000) = 73\,377{,}4$, isto é, $28{,}8\%$ de $\mathbb{E}_0[J(3000)]$), enquanto $\mathbb{E}_0[J(H)]$ cresce apenas linearmente em $H$. Acima da escala de cruzamento $H_*(\alpha, X) \sim (1/a + 1/b)/\int_0^1 \mu(t)^2 dt$, $R_{\text{global}}(H)$ diverge quadraticamente acima de $1$ por pura heterogeneidade espacial suave.

---

## CE-2 · Contraexemplo Sintético com Zero Correlação Intrínseca e $R_{\text{global}}(H) \gg 1$

- **Objetivo:** Demonstrar construtivamente (sem qualquer aritmética de primos) que um gradiente espacial linear idêntico em magnitude ao regime $\alpha = 0{,}45$, com rotulação estritamente hipergeométrica e independente dentro de cada bloco, produz um excesso global maciço $R_{\text{global}}(H) \gg 1$ que colapsa imediatamente para $R_{\text{block}}(H) \approx 1{,}00$ após estratificação espacial.
- **Testemunha sintética (`run_synthetic_spatial_drift_counterexample` em `experiments/python/prime_semiprime_contrast.py`, semente `20261215`):**
  - $X = 10^5$, suporte uniforme $A = \{n \text{ ímpar}\}$ ($M = 50\,000$, zero agrupamento de $A$, distância mínima $d_{\min} = 2$).
  - $K = 10$ blocos espaciais iguais com proporções lineares $w_k \in [0{,}86, 0{,}74]$ e permutação uniforme independente dentro de cada bloco.
  - **Resultados exatos observados (`EXP-0010`):**

| $H$ | $J(H)$ | $\mathbb{E}_0[J(H)]$ | $R_{\text{global}}(H)$ | $\mathbb{E}_{\text{blk10}}[J(H)]$ | $J_{\text{het}}(H)$ | $R_{\text{blk10}}(H)$ |
|---:|---:|---:|---:|---:|---:|---:|
| 1 | 12,5 | 12,5 | 1,0000 | 12,5 | 0,1 | 1,0000 |
| 2 | 25,0 | 25,0 | 1,0000 | 25,0 | 0,2 | 1,0000 |
| 30 | 424,7 | 374,9 | 1,1330 | 422,1 | 51,5 | 1,0064 |
| 100 | 1\,824,8 | 1\,248,8 | 1,4613 | 1\,798,6 | 572,1 | 1,0146 |
| 300 | 8\,946,4 | 3\,738,8 | 2,3928 | 8\,744,9 | 5\,138,9 | 1,0230 |
| 1000 | 67\,695,2 | 12\,375,7 | **5,4700** | 67\,888,5 | 56\,698,0 | **0,9972** |
| 3000 | 525\,260,1 | 36\,387,0 | **14,4354** | 527\,099,1 | 499\,969,6 | **0,9965** |

  Um excesso global espúrio de **+1\,344%** ($R_{\text{global}}(3000) = 14{,}4354$) produzido por pura deriva espacial com **zero correlação intrínseca** colapsa integralmente para $R_{\text{blk10}}(3000) = 0{,}9965 \approx 1{,}00$.

---

## CE-3 · Refutação da Interpretação "Assinatura Misteriosa" para a Supressão Residual $R_{\text{strat}}(H) < 1$

- **Hipótese refutada:** *"Como $R_{\text{block100}\times\text{mod12}}(H) \approx 0{,}85\text{--}0{,}89 < 1$ sobrevive com $z \in [-8{,}7\sigma, -6\sigma]$ em $H = 3000$, trata-se de uma propriedade espectral inexplicada dos primos fora das congruências."*
- **Diagnóstico quantitativo exato (`REV-0014`):**
  1. Pela **identidade exata de polarização**, $J_{\text{det}}(H)/((1/a + 1/b)H) = f_P(H) + f_B(H) - f_A(H)$.
  2. Reescrevendo $C(d) = \frac{1}{(1-w)^2}[G_{PP}(d) - G_{PA}(d) - G_{AP}(d) + G_{AA}(d)]$, o termo dominante provém da **cauda de congruências dos primos $p > y$ ainda não crivados** (`HL_tail`):
     $$C_{\text{HL}}(d) = \frac{\mathfrak{S}(d) - G_{Q_y}(d)}{(1 - w)^2}, \qquad 1 - R_{\text{HL}}(H) = \frac{a}{1 - w}\cdot\frac{2}{H}\sum_{d=1}^{H-1}(H - d)\bigl(G_{Q_y}(d) - \mathfrak{S}(d)\bigr).$$
  3. Em $X = 10^7$, apenas `HL_tail` responde por **52% a 72% de toda a supressão observada** (ex.: em $H = 3000$: `0,1202 / 0,1739 = 69,1%` em $\alpha = 0{,}38$; `0,1045 / 0,1643 = 63,6%` em $\alpha = 0{,}40$; `0,0811 / 0,1547 = 52,4%` em $\alpha = 0{,}45$). Além disso, a anatomia de $C_{\text{det}}(d)$ confirma picos **fortemente positivos** em $d = 2p$ ($p > y$ primo: $+0{,}0130$ a $+0{,}0424$) e repulsão **negativa** uniforme nos demais $d$ pares (onde $p \nmid d$ impede que dois múltiplos de $p$ distem $d$, induzindo repulsão $P$–$P$, repulsão $B$–$B$ e **atração** $P$–$B$ — os três sinais atuando construtivamente para tornar $\Delta(H) < 0$).
  4. Os 28%–48% restantes (`P_resid + A_resid + PA_resid`) correspondem ao descompasso de variância finito-$X$ em intervalos curtos além das séries singulares infinitas (Montgomery–Soundararajan 2004, Evans 2023, Gorodetsky 2024).

---

## CE-4 · Casos de Fronteira e Falhas de Regime

1. **Degenerescência exata em $H = 1$ e $H = 2$ ($y \ge 2$):**
   - Para todo $H = 1$, $\Delta(1) \equiv 0$ e $R(1) \equiv 1$ (`contrast_defect_at_one` em Lean 4).
   - Para todo $y \ge 2$ (donde $2 \mid Q_y$), nenhum par consecutivo $(n, n+1)$ pertence a $A$, logo $K_{AA}(1) = 0$ e $C(1) = 0$. Consequentemente, $J(2) = \mathbb{E}_0[J(2)] = \mathbb{E}_{\mathcal{S}}[J(2)] = 2(1/a + 1/b)$ **identicamente para toda permutação** ($\Delta(2) \equiv 0$, $R(2) \equiv 1$, $\operatorname{Var}(J(2)) \equiv 0$; formalizado em `contrast_defect_at_two_of_no_adj`). Sem guarda relativa no denominador $\sigma_{\text{MC}}$, o ruído de ponto flutuante gera z-scores espúrios em $H = 2$ (bug detectado e corrigido na `SES-0028`).
2. **Falha da decomposição cúbica $A = P + B$ para $\alpha \le 1/3$:**
   - Em $X = 10^5$ com $\alpha = 0{,}33$ ($y = 44$), $(y+1)^3 = 91\,125 < 200\,000 = 2X$: o cubo primo $47^3 = 103\,823 \in (10^5, 2\cdot 10^5]$ sobrevive ao crivo $A$ com $\Omega(47^3) = 3$ e $\lambda(47^3) = -1$, violando $A = P + B$ e quebrando a equivalência $B \leftrightarrow \{\lambda = +1\}$.
3. **Saturação de fronteira para $H \ge X$:**
   - Sob extensão por zero fora de $I = (X, 2X]$, toda janela de largura $H \ge X$ que contém integralmente $I$ tem soma $\sum_{n \in I} F(n) = 0$ e contagem $c_x(H) = M$ (logo $c_x(M - c_x) = 0$). Assim, tanto $J(H)$ quanto $\mathbb{E}_0[J(H)]$ tornam-se **constantes independentes de $H$** para todo $H \ge X$.
4. **Efeito desprezível do viés de Chebyshev mod 12:**
   - Em $X = 10^7$, a estratificação apenas por classes mod 12 altera $R(H)$ em $< 2 \times 10^{-4}$ (e `R_block100` vs. `R_block100_mod12` coincidem até a 4ª casa decimal em todos os $H$), refutando que a supressão observada venha de viés quadrático mod 4 ou mod 3.
