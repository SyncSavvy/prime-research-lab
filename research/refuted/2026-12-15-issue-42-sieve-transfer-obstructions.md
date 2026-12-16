# Resultados Negativos, Contraexemplos e Obstruções de Transferência Global–Local (`INV-0010` / `REV-0013`)

- **Data:** 2026-12-15
- **Vínculo:** Issue #42, `INB-0019`, `INV-0010`, `REV-0013`, `SES-0027`
- **Propósito:** Transformar em enunciados matemáticos precisos todos os obstáculos, falhas de transferência e resultados negativos identificados na auditoria da Issue #42 e nos experimentos `EXP-A/B/C`.

---

## 1. Obstrução 1 — Persistência do Desvio de Variância Mesmo Após Remoção Total do Viés (Provada Já no Caso de Controle $H = 1$)

### Afirmação Refutada
*"Remover o viés sistemático $(\mathbb{E}_{\text{loc}} F - H)^2$ faz a variância local centrada $\operatorname{Var}_{\text{loc}}(F)$ (ou a variância autonormalizada $\operatorname{Var}_{\text{loc}}(C_Q/\rho_{\text{loc}})$) convergir para a energia global periódica $E_Q(H)$."*

### Contraexemplo Analítico Exato ($H = 1$, $y = \sqrt{2X}$)
Para $H = 1$, $A_{Q_y}(n) \in \{0, 1\}$, donde as três quantidades têm fórmulas fechadas exatas:
$$E_{Q_y}(1) = \frac{1}{\rho_{Q_y}} - 1, \qquad \operatorname{Var}_{\text{loc}}\!\left(\frac{A_{Q_y}}{\rho_{Q_y}}\right) = \frac{\rho_{\text{loc}}(1 - \rho_{\text{loc}})}{\rho_{Q_y}^2}, \qquad \operatorname{Var}_{\text{loc}}\!\left(\frac{A_{Q_y}}{\rho_{\text{loc}}}\right) = \frac{1}{\rho_{\text{loc}}} - 1.$$
Quando $X \to \infty$ com $y = \sqrt{2X}$ ($\rho_{\text{loc}}/\rho_{Q_y} \to e^\gamma/2 \approx 0{,}890536$):
1. **Variância centrada normalizada por $\rho_Q$:**
   $$\frac{\operatorname{Var}_{\text{loc}}(F)}{E_{Q_y}(1)} \to \frac{e^\gamma}{2} \approx \mathbf{0{,}890536} \neq 1 \qquad (\text{déficit persistente de } 10{,}95\%!).$$
2. **Variância centrada autonormalizada por $\rho_{\text{loc}}$:**
   $$\frac{\operatorname{Var}_{\text{loc}}(C_Q / \rho_{\text{loc}})}{E_{Q_y}(1)} \to \frac{2}{e^\gamma} \approx \mathbf{1{,}122919} \neq 1 \qquad (\text{excesso persistente de } +12{,}29\%!).$$

**Confirmação em `EXP-B` ($X = 10^8$, $y = 14{,}142$):** Em $H = 1$, $\operatorname{Var}_{\text{loc}}(F)/E_Q(1) = 0{,}9110$ (e em $H = 30$: $0{,}9406$, enquanto $\operatorname{Var}_{\text{self}}/E_Q(30) = 1{,}1467$). **Nenhuma das duas normalizações coincide com $E_Q(H)$ após remover o viés!**

---

## 2. Obstrução 2 — Horizonte de Período ($Q_y \gg X$) vs. Fundamental Lemma do Crivo

O operador periódico $A_{Q_y}$ tem período exato $Q_y = \prod_{p \le y} p = \exp((1+o(1))y)$.
- **Regime sublogarítmico ($y \le (1-\varepsilon)\ln X$):** $Q_y \le X^{1-\varepsilon}$, logo o intervalo $(X, 2X]$ contém $X/Q_y \ge X^\varepsilon$ períodos completos e a transferência global–local é trivialmente exata com erro $O(Q_y/X)$.
- **Regime de potências ($y = X^\alpha$, $\alpha \in (0, 1/2)$):** $Q_y = \exp(X^\alpha)$ excede $X$ hiperexponencialmente, mas enquanto $u = 1/\alpha$ é grande, o lema fundamental do crivo / **Gorodetsky (2024)** garante transferência com fator multiplicativo de Buchstab $e^\gamma\omega(u)$ (em `EXP-B`: $\alpha = 0{,}2 \implies \rho_{\text{loc}}/\rho_Q = 1{,}00000$, $V_F/E_Q = 1{,}0000$; $\alpha = 0{,}4 \implies$ **overshoot real** $\rho_{\text{loc}}/\rho_Q = 1{,}0038$, acima de $1$, conforme previsto por $e^\gamma\omega(2{,}5) > 1$!).
- **Regime de primos ($y = \sqrt{2X}$, $\alpha \to 1/2$):** O horizonte de período colapsa completamente e entram em cena a **barreira de paridade de Selberg (1949)** e a **equivalência de Goldston–Montgomery (1987)** (a assintótica da variância local dos primos em intervalos curtos $H = X^\theta$ equivale à Conjectura de Correlação de Pares sob RH!). Portanto, **não existe lei de transferência puramente elementar baseada apenas nas correlações periódicas $K_Q(d)$ que prove a variância local dos primos**.

---

## 3. Obstrução 3 — Falha de Uniformidade de $G_{Q_y}(d) \approx \mathfrak{S}(d)$ quando $d$ Cresce Muito Além de $y$

Para distância par $d \ge 2$ com fatores primos $p > y$, a razão exata é:
$$\frac{G_{Q_y}(d)}{\mathfrak{S}(d)} = \left[\prod_{\substack{p > y \\ p \mid d}} \left(1 - \frac{1}{p - 1}\right)\right] \cdot \left(1 + O\!\left(\frac{1}{y\log y}\right)\right).$$
Se $d$ for um produto de muitos primos logo acima de $y$ (por exemplo $d = \prod_{y < p \le z} p$ com $z \gg y$), o fator $\prod_{y < p \le z}(1 - \frac{1}{p-1}) \sim \frac{\ln y}{\ln z} \to 0$, quebrando a uniformidade! A uniformidade $G_{Q_y}(d) = (1+o(1))\mathfrak{S}(d)$ requer estritamente $\frac{\ln d}{y\ln y} \to 0$.

---

## 4. Obstrução 4 — Falha da Recorrência Fechada quando $p < H$

A recorrência $E_{Qp} = E_Q + \frac{pH/\rho_Q - H^2 - E_Q}{(p-1)^2}$ **falha estritamente para $p < H$** porque posições $j_1 < j_2 \le H$ com $p \mid (j_2 - j_1)$ caem na mesma classe residual $B_r(x)$, fazendo $B_r(x)^2 > B_r(x)$ sempre que $B_r(x) \ge 2$. Por exemplo, para $H = 30, Q = 30, p = 7 < 30$: a recorrência $p \ge H$ preveria $E_{210} = \frac{7\cdot 30 / (4/15) - 900}{36} = -112{,}5 / 36 < 0$ (absurdo!), enquanto o valor verdadeiro é $+215/32 = +6{,}71875$! Para $p < H$, $E_{Qp}$ depende dos termos de correlação de 2 pontos $K_Q(mp)$ ($1 \le m < H/p$), não sendo função fechada apenas de $E_Q$.

---

## 5. Obstrução 5 — Super-Supressão Espectral do Modelo Periódico Pequeno (`EXP-C`)

Em `EXP-C` ($X = 10^6, N = 2^{17}$), o crivo periódico de primos pequenos (`periodic_Q17`, $y = 17$) suprime baixas frequências por um fator $0{,}0121$ ($V_{1000}/H = 0{,}09$), **70 vezes menor** do que os primos reais (`low/hi = 0,4658`, $V_{1000}/H = 6{,}28$). Isso demonstra experimentalmente por que truncamentos periódicos de período pequeno falham qualitativamente em reproduzir a variância dos primos reais em janelas grandes $H \gg y$.
