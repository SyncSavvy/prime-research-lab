# Resultados Negativos, Obstruções e Autoauditoria — `INV-0009` Parte X e Ordem 256 (`REV-0012`)

- **Data:** 2026-12-15
- **Vínculo:** `INV-0009` (Parte X), `REV-0012`, `SES-0026`
- **Propósito:** Documentar com rigor e transparência todas as falhas detectadas, hipóteses faltantes, contraexemplos sintéticos e correções de autoauditoria, preservando integralmente o histórico científico (`AGENTS.md` §3).

---

## 1. Autoauditoria Honesta da Alegada Certificação de Ordem 256 no Commit `8c71d2e` (`SES-0025`)

### Falha Metodológica Identificada
No commit `8c71d2e` (`experiments/python/positivity/independent_audit_part6.py` e `mission2_beyond_128_exp.py`):
1. A álgebra de $B, M, \varepsilon_{\text{sharp}}$ e $M\varepsilon_{\text{sharp}} < 1$ foi executada em aritmética intervalar real com arredondamento direcionado (`mpmath.iv`, 160 bits);
2. **PORÉM**, a verificação de mudança de sinal de $Z(t)$ nas extremidades de cada bracket $[t_L, t_R]$ usou **`mpmath.siegelz` e `mpmath.zeta` em ponto flutuante** (35–40 dígitos decimais), **não** englobamentos intervalares rigorosos de $Z(t)$ (porque `mpmath.iv.zeta` falhou com `AttributeError` em `mpmath 1.3.0` e `python-flint`/Arb não está instalado localmente);
3. Além disso, na grade $H_0 = 90{,}000$ de `8c71d2e` para $r = 256$, **31 dos 256 zeros** caíram abaixo de $t = 200$ (fora do domínio $t \ge 200$ da cota explícita de Gabcke 1979).

### Classificação Honesta e Fechamento da Lacuna
- O resultado de `8c71d2e` deve ser classificado estritamente como **certificação intervalar híbrida (condicionada a avaliações numéricas pontuais de sinal de $Z(t)$ em 35–40 dps)**, e **não** como certificação puramente intervalar ponta a ponta.
- Em `experiments/python/positivity/audit_r256_true_interval.py`, **fechamos integralmente essa lacuna**: deslocando a grade de Wallis para $H_0 = 105{,}000$ ($H_{\max} = 106{,}000$), todos os 256 zeros satisfazem $g_i > 202{,}49 > 200$, e todas as 512 avaliações de extremidade (em racionais diádicos exatos $m/2^{16}$) foram certificadas **100% em `mpmath.iv` 160 bits** usando a fórmula de Riemann–Siegel com cota explícita de **Gabcke (1979, Satz 1)** ($|R_0(t)| \le 0{,}127\,t^{-3/4}$) e cota de **Binet–Stirling (DLMF 5.11.9)** para $\theta(t)$ ($|R_3(z)| \le t^{-5}$), resultando em:
  - $r = 128$ ($H_0 = 52{,}000$): $M\varepsilon_{\text{sharp}} \le 0{,}09402 < 1$ (**certificado ponta a ponta!**)
  - $r = 160$ ($H_0 = 65{,}000$): $M\varepsilon_{\text{sharp}} \le 0{,}14706 < 1$ (**certificado ponta a ponta!**)
  - $r = 256$ ($H_0 = 105{,}000$): $M\varepsilon_{\text{sharp}} \le 0{,}38453 < 1$ (**certificado ponta a ponta sem ponto flutuante na certificação de sinais!**)

---

## 2. Refutação do Decaimento de $J_q(t)$ para a Janela de Heaviside $C(u) = \mathbf{1}_{[0, \infty)}(u)$

Embora as identidades algébricas (1)–(6) valham exatamente para $C(u) = \mathbf{1}_{[0, \infty)}(u)$ como somas finitas, **$J_q(t)$ NÃO decai a zero**:
$$S(t) = \sum_{n \le e^t} \frac{\log n}{\sqrt{n}} = 2 t e^{t/2} - 4 e^{t/2} - \zeta'\!\left(\tfrac{1}{2}\right) + O\!\left(t e^{-t/2}\right).$$
Como $\Delta_q^2$ aniquila $t e^{t/2}$ e $e^{t/2}$, mas multiplica constantes por $(1 - \sqrt{q})^2$, obtém-se:
$$\lim_{t \to \infty} J_q(t) = (1 - \sqrt{q})^2 \bigl(-\zeta'(\tfrac{1}{2})\bigr) \neq 0.$$
Para $q = 2$: limite teórico $= 0{,}673020$ (observado em $t = 10$ em `exp_10a`: $0{,}581292$, oscilando em torno de $0{,}673$, sem decair a zero). **Conclusão:** O teorema de decaimento de $J_q$ exige obrigatoriamente que a janela $C$ seja localizada (suporte compacto $[0, L]$ ou decaimento exponencial rápido em $+\infty$, eliminando o polo de $\widehat{C}(s-1/2)$ em $s = 1/2$).

---

## 3. Quebra da Limitação Pontual de $H_q$ Sob RH para Janelas Descontínuas ($C = \mathbf{1}_{[0, L]}$)

Para a janela indicadora $C = \mathbf{1}_{[0, L]}$ (regularidade $m = 0$), tem-se $|\widehat{C}(i\gamma)| \asymp |\gamma|^{-1}$, de modo que $\sum_\gamma |\widehat{C}(i\gamma)|$ **diverge**. Pelos resultados clássicos de Littlewood (1914) e Selberg (1943), mesmo **assumindo RH**, $H_q(t)$ é **ilimitada** ($H_q(t) = O(t^2)$, com oscilações $\Omega(\log\log t)$), enquanto a energia local $E(T) = \int_T^{T+1} |H_q(t)|^2\,dt$ continua tendo **crescimento polinomial** ($O(T^2)$ sob RH).
- **Correção necessária:** A equivalência $\text{RH} \iff H_q \text{ limitada}$ exige regularidade mínima da janela ($C \in W^{2,1}$ ou $|\widehat{C}(i\gamma)| \ll (1+|\gamma|)^{-1-\delta}$), ao passo que $\text{RH} \iff E(T) = O(T^A)$ vale inclusive para janelas descontínuas como $C = \mathbf{1}_{[0, L]}$.

---

## 4. Possibilidade de Zeros Ocultos de $\widehat{C}(\rho - 1/2)$ para Janelas $C \in C_c^\infty$ Genéricas

Pelo teorema de Paley–Wiener, qualquer $C \in C_c^\infty([0, L])$ não nula tem transformada $\widehat{C}(w)$ inteira de tipo exponencial com infinitos zeros em $\mathbb{C}$. Para a implicação $E(T) = O(T^A) \implies \text{RH}$ usando uma **única** janela $C$, é indispensável exigir a hipótese explícita:
$$\widehat{C}(s - \tfrac{1}{2}) \neq 0 \quad \forall s \text{ com } \tfrac{1}{2} < \operatorname{Re}(s) < 1.$$
Demonstramos três famílias explícitas que satisfazem essa condição automaticamente:
1. B-splines $C_m = \mathbf{1}_{[0, L]}^{*m}$ ($m \ge 3$): $\widehat{C_m}(w) = ((1-e^{-Lw})/w)^m \neq 0$ em todo $\operatorname{Re}(w) > 0$;
2. Erlang causal $C(u) = u^m e^{-\alpha u}\mathbf{1}_{u\ge 0}$ ($\alpha > 0, m \ge 2$): $\widehat{C}(w) = m!/(w+\alpha)^{m+1} \neq 0$ em todo $\mathbb{C}$;
3. Gaussiana $C(u) = e^{-u^2/(2\sigma^2)}$: $\widehat{C}(w) = \sqrt{2\pi}\sigma e^{\sigma^2 w^2/2} \neq 0$ em todo $\mathbb{C}$.

---

## 5. Falha da Monotonicidade por Eixo Primo (Autocorrelações Negativas na Cascata)

Na fatoração $T_\mu = \prod_p (I - p^{-1/2} U(\log p))$, provamos em Lean (`prime_axis_zero_corr_bound`) que se cada passo primo $k$ tivesse autocorrelação não negativa $\langle g_{k-1}, U(\log p_k) g_{k-1}\rangle \ge 0$, então a energia cresceria no máximo como $\prod_{p \le e^T}(1 + p^{-1}) = O(T)$ (provando RH!).
- **Resultado negativo experimental (`exp_10c`, $T = 6{,}5$, 121 primos $p \le 661$):** **24 de 121 primos** apresentaram autocorrelação **estritamente negativa** — já nos passos iniciais $p = 3$ ($\langle g_1, U(\log 3)g_1\rangle = -0{,}07265$, $\Delta E = +0{,}08389 > 0$) e $p = 5$ ($\langle g_2, U(\log 5)g_2\rangle = -0{,}15031$, $\Delta E = +0{,}13444 > 0$). Logo **não** vale uma desigualdade de contração ou limiar $1 + p^{-1}$ passo a passo individualmente por primo.

---

## 6. Falha de Passividade e de Desigualdades Quadráticas Ingênuas de Lyapunov

Na equação causal de renovação $T_{\mathbf{1}} H_q = J_q$ em $L^2_\sigma(\mathbb{R}_+)$, uma desigualdade quadrática direta de Lyapunov / passividade (Kalman–Yakubovich–Popov) exigiria $\operatorname{Re}\zeta(\sigma + i\tau) \ge 0$ para $\sigma > 1/2$.
- **Refutação (`exp_10d`):**
  - Na faixa crítica ($\sigma < 1$), $\operatorname{Re}\zeta(\sigma + i\tau)$ já assume valores fortemente negativos em $\tau \le 60$ (ex.: $-0{,}4136$ em $\sigma = 0{,}99$, $-3{,}4375$ em $\sigma = 0{,}80$, $-1{,}8056$ em $\sigma = 0{,}60$).
  - Mesmo **estritamente à direita de $\operatorname{Re}(s) = 1$**, pelo teorema de Kronecker, $\inf_\tau \operatorname{Re}\zeta(\sigma + i\tau) < 0$ sempre que $\sum_p \arcsin(p^{-\sigma}) > \pi/2$; computando apenas sobre primos $p \le 50{,}000$, certificamos $\sigma_{\text{Kronecker}} > 1{,}18058 > 1$.
- **Conclusão:** Qualquer funcional de Lyapunov quadrático válido exige um multiplicador analítico $M(s)$ com $\operatorname{Re}(M(s)\zeta(s)) > 0$ em $\operatorname{Re}(s) > 1/2$, cuja existência é **logicamente equivalente à própria RH**.

---

## 7. Contraexemplos Sintéticos que Preservam Propriedades Locais e Explodem $E(T)$ (`exp_10e`)

1. **Perturbação espectral com equação funcional exata ($\tilde{\zeta}(s) = \zeta(s) R(s)$):** Substituindo o primeiro par de zeros por um quarteto fora da linha em $\rho_* = 0{,}70 \pm 20i$ (normalizado com $R(1)=1$), preservam-se a equação funcional exata $\tilde{\xi}(s)=\tilde{\xi}(1-s)$, o polo duplo idêntico de $-\tilde{\zeta}'(s)$ em $s = 1$ e o decaimento rápido de $\tilde{J}_2(t)$ (de $1{,}90\times 10^{-2}$ em $t=4$ para $7{,}73\times 10^{-10}$ em $t=10$). Ainda assim, $\tilde{E}(T)$ explode exponencialmente de $1{,}10\times 10^{-5}$ ($T=4$) para **$3{,}14\times 10^{10}$** ($T=100$), com taxa incremental $\frac{\log(\tilde{E}(100)/\tilde{E}(80))}{40} = 0{,}2013 \approx \beta_* - 0{,}5 = 0{,}200$.
2. **Inclinação multiplicativa discreta em $\mathbb{N}$ ($\eta = 0{,}20$):** As funções aritméticas inclinadas $f_\eta(n) = f(n)n^\eta$ preservam **exatamente** a álgebra de Dirichlet $T_{\mathbf{1}_\eta} T_{\Lambda_\eta} = T_{\log_\eta}$ e $T_{\mu_\eta} T_{\mathbf{1}_\eta} = I$, a fatoração por eixos primos e o decaimento exponencial de $J_\eta(t)$ (de $1{,}46\times 10^{-2}$ em $t=4$ para $1{,}40\times 10^{-5}$ em $t=8$), enquanto $E_\eta(T) / e^{0{,}40 T}$ estabiliza em constante positiva ($\approx 5{,}8\times 10^{-5}$), provando explosão $E_\eta(T) = \Theta(e^{0{,}40 T})$.
3. **Primos generalizados de Beurling (Diamond–Montgomery–Vorhauer 2006):** Na literatura publicada, existem sistemas multiplicativos com fatoração exata de Euler e $N_{\mathcal{P}}(x) = \kappa x + O(x^\theta)$ cujos zeros violam RH até próximo de $\operatorname{Re}(s) = 1$, confirmando que propriedades puramente locais dos operadores de translação não bastam para impedir explosão exponencial de $E(T)$.
