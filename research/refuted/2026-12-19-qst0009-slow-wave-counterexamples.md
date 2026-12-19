# Contraexemplos e Resultados Negativos — QST-0009 / Ondas Lentas (`REV-0016` / `SES-0036`)

**Data:** 2026-12-19 · **Investigação:** `INV-0010` · **Questão:** `QST-0009`  
**Script reproduzível:** `experiments/python/qst0009_counterexamples_and_bridge.py`  
**Dados brutos:** `experiments/results/exp-0012-counterexamples-and-bridge.json`  
**Figuras:** `experiments/results/exp-0012-frequency-resolved-mechanism.png`

---

## CE-1 — Primos Sintéticos Embaralhados dentro de $U_{\text{div}} = A_{Q_z}$ (Falsificação de Causalidade Direta sobre Primos)

- **Hipótese testada (refutada):** *"A separação significativa $E_{\text{div}} < E_{\text{pareado}}$ (com cota de Cantelli $< 1\%$) captura um alinhamento direto das posições de divisibilidade $R_{\text{div}}$ com a estrutura aritmética dos números primos reais $P$."*
- **Construção exata ($X = 10^7$, 5 sementes `101..105`):** mantêm-se **exatamente** o suporte real $S = A_{Q_y}$ e a máscara real de divisibilidade $U_{\text{div}} = A_{Q_z}$ ($y = 630, z = 1260$), mas substituem-se os $k_s$ rótulos primos em cada bloco $s$ por uma permutação uniforme aleatória dentro de $U_{\text{div}, s}$ (destruindo 100% da estrutura aritmética real dos primos em $A_{Q_z}$).
- **Resultado real observado:**
  - Dados reais ($10\text{M}$): $Q_{\text{obs}} = 11{,}79167$, $E_{\text{div}} = 15{,}44050$, $E_{\text{pareado}} = 17{,}21959$, $\Delta = +1{,}77909$.
  - **Primos embaralhados em $U_{\text{div}}$ (média de 5 sementes):** $Q_{\text{obs}}^{\text{fake}} = 15{,}44157$ (idêntico a $E_{\text{div}} = 15{,}44050$, lacuna residual **nula**), $E_{\text{pareado}}^{\text{fake}} = 17{,}59472$, **$\Delta^{\text{fake}} = +2{,}15422$ ($121{,}1\%$ do efeito real!!)**, com $\ell_M^T \xi^{\text{div}} = -1{,}01483$ e $\Delta_{\text{quad}} = -1{,}13940$.
- **Conclusão rigorosa:** a separação $E_{\text{div}} < E_{\text{pareado}}$ é uma propriedade **exclusiva da hiperuniformidade do incremento de crivo $A_{Q_y} - A_{Q_z}$** em ondas lentas e persiste integralmente mesmo quando os primos em $A_{Q_z}$ são ruído branco puro. A lacuna restante de $21\%$–$24\%$ ($E_{\text{div}} - Q_{\text{obs}}$) é a parcela genuinamente dependente da estrutura dos primos/semiprimos acima de $z = 2y$.

---

## CE-2 — Colapso da Supressão quando $2H_{\text{cut}} < z$ e Inversão por Conservação de Parseval

- **Hipótese testada (refutada):** *"O contraste $\xi^{\text{div}} = B_{(y,z]} - \frac{f}{b} B$ possui energia menor que o controle pareado em qualquer banda de frequências."*
- **Experimento ($X = 10^7$, $y = 630$, $z = 1260$, $H = 10.154$, erro de Parseval $= 2{,}18\times 10^{-11}$):**
  - Varredura de corte passa-baixas $2H_{\text{cut}}/z$:
    - $4H$ ($2H/z = 64{,}47$): razão $E(q\xi^{\text{div}})/E_{\text{branco}} = \mathbf{0{,}2810}$ ($71{,}9\%$ suprimida).
    - $H$ padrão ($2H/z = 16{,}12$): $\mathbf{0{,}5142}$ ($48{,}6\%$ suprimida).
    - $4y$ ($2H/z = 4{,}00$): $\mathbf{0{,}7551}$.
    - $2y$ ($2H/z = 2{,}00$): $\mathbf{0{,}8429}$.
    - **$y$ ($2H_{\text{cut}} = z$, transição $2H/z = 1{,}00$): $\mathbf{0{,}9430}$ (colapso abrupto!).**
    - $y/2, y/4, y/8$: $0{,}9603 \to 0{,}9788 \to 0{,}9900$.
    - Todos os modos (Parseval): $\mathbf{1{,}000000}$ ($M_{\text{rand}} - M_{\text{div}} = 1{,}46\times 10^{-11}$).
  - **Inversão de sinal em altas frequências:** por conservação exata de Parseval, a energia removida de $u < 1/2$ reaparece nas harmônicas altas: em $u \in [20, 100)$, $M_{\text{rand}} - M_{\text{div}} = \mathbf{-2{,}1023}$; em $u \in [100, \text{Nyquist}]$, $M_{\text{rand}} - M_{\text{div}} = \mathbf{-5{,}6490}$ ($E_{\text{div}} > E_{\text{pareado}}$).
- **Conclusão rigorosa:** o mecanismo exige criticamente o regime multiperíodo $p \ll 2H$ (cancelamento de médias sobre múltiplos períodos de cada primo $p \in (y, z]$); fora dele, a vantagem desaparece e inverte de sinal.

---

## CE-3 — Contraexemplo Determinístico Agrupado Invertendo $E_{\text{modelo}} < E_{\text{pareado}}$

- **Construção ($X = 10^7$):** escolhendo em cada bloco $s$ as **primeiras** $f_s$ posições semiprimas (exatamente as mesmas contagens por bloco que $U_{\text{div}}$ e $U_{\text{rand}}$, dentro de $B_s$):
  $$E_{\text{cluster}} = 1033{,}61147 \quad \bigl(M_{\text{cluster}} = 1021{,}32320,\; V_{\text{cluster}} = 12{,}28827\bigr) \gg E_{\text{pareado}} = 17{,}21959 > E_{\text{div}} = 15{,}44050.$$
- **Conclusão rigorosa:** fixar semiprimos reais com as mesmas contagens por bloco **não** implica redução de energia; a direção $E_{\text{div}} < E_{\text{pareado}}$ depende especificamente da anticlusterização espacial de ondas lentas do subconjunto escolhido.

---

## Resultados Negativos Estruturais (Transferência e Limite Assintótico)

1. **Decaimento $O(1/\log X)$ do corte $z = 2y$:** $|B_{(y, 2y]}|/|B| \sim \frac{\log 2}{\alpha(1-\alpha)k \log X} \to 0$ (confirmado empiricamente: $39{,}17\% \to 37{,}73\% \to 35{,}53\% \to 35{,}51\% \to 33{,}89\%$ de $10\text{M}$ a $160\text{M}$). Além disso, o regime atual $X \le 160\text{M}$ ainda é pré-assintótico porque $\sqrt{2X} < 2H$ até $X \approx 4\times 10^{17}$.
2. **Não-transferência direta da decomposição de Modelo II para $K L E_{\text{resto}} + \lambda + \Delta = o(1)$ em Modelo I:** em $(X, 2X]$, o período de $Q_z$ ($e^{2X^{0,4}}$) excede exponencialmente $X$, os cofatores de $R_p$ são primos (reintroduzindo $\Delta(M, \lambda)$), e pela barreira de `QST-0009-transferencia.md` uma cota pontual $K L E_{\text{resto}} + \lambda + \Delta = o(1)$ para todo $X$ com corte duro $y = \lfloor X^\alpha \rfloor$ já implica a Hipótese de Riemann e $\pi(t) - \operatorname{Li}(t) = O(\sqrt{t})$.
