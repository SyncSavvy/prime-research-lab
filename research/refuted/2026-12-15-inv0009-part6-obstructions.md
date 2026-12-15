# Obstruções Estruturais, Contraexemplos e Resultados Negativos — `INV-0009` Parte VI e Além da Ordem 128 (`REV-0011`)

- **Data:** 2026-12-15
- **Vínculo:** `INV-0009`, `INB-0017`, `REV-0011`, `SES-0025`
- **Propósito:** Registrar rigorosamente todos os contraexemplos sintéticos, obstruções teóricas e tentativas refutadas durante a revisão adversarial da Parte VI e a investigação original de eliminação do limite $r \le 128$, em conformidade com o protocolo de honestidade científica do Prime Research Lab (`AGENTS.md` §3).

---

## 1. Barreira de Altura Finita (Obstrução Lógica à Eliminação de $r \le r_{\max}$ sem Nova Aritmética)

### Enunciado (Teorema da Barreira de Altura Finita)
Nenhuma demonstração cujos únicos insumos sobre os zeros de $F(z) = \xi(\tfrac{1}{2}+\sqrt{z})$ sejam:
1. todos os zeros com $0 < \operatorname{Im}(\rho) \le T$ residem na linha crítica $\operatorname{Re}(\rho) = \tfrac{1}{2}$ (para algum $T < \infty$ fixo, como $T = 3\times 10^{12}$ de Platt–Trudgian), e
2. uma cota global de massa de cauda $\sum_{\gamma > T} |\lambda_a(\rho)| \le \varepsilon(T)$ (e ordem $1/2$, paridade real),

pode estabelecer $H_{r,k}(a) \succ 0$ para **todo** $r \ge 1$.

### Prova por Contraexemplo Sintético
Fixe qualquer $T > 0$, qualquer altura $\gamma_* > T$ e qualquer desvio $\sigma \in (0, \tfrac{1}{2})$. Defina a função inteira de ordem $1/2$ e gênero $0$, real em $\mathbb{R}$:
$$F_{\sigma,\gamma_*}(z) = F(z)\cdot \frac{\bigl(z + (\gamma_* - i\sigma)^2\bigr)\bigl(z + (\gamma_* + i\sigma)^2\bigr)}{(\gamma_*^2 + \sigma^2)^2}.$$
Esta função:
- possui exatamente os mesmos zeros que $F(z)$ no disco $|z| < T^2$ (portanto satisfaz integralmente a hipótese de Platt–Trudgian até altura $T$);
- altera a massa de cauda acima de $T$ em apenas $O(\gamma_*^{-2})$, que se torna arbitrariamente menor que qualquer $\varepsilon(T) > 0$ escolhendo $\gamma_*$ suficientemente grande;
- possui um quarteto sintético fora da linha crítica em $\rho = \tfrac{1}{2} \pm \sigma \pm i\gamma_*$, logo **viola a equivalência de Stieltjes**, de modo que existe necessariamente alguma ordem finita $r_*(\sigma, \gamma_*) < \infty$ para a qual $\det H_{r_*, k}(a) \le 0$.

### Confirmação Numérica Direta (`experiments/python/positivity/mission2_beyond_128_exp.py`)
No modelo sintético com $a = 9/4$ e 40 zeros reais de $\zeta(s)$ adicionados de um quarteto fora da linha crítica em $(\sigma, \gamma_*)$ (todos os zeros abaixo de $\gamma_*$ na linha crítica):

| $\gamma_*$ | $\sigma$ | Menor $r$ com $\det H_{r,0} \le 0$ | $\det H_{r,0}$ | Menor $r$ com $\det H_{r,1} \le 0$ | $\det H_{r,1}$ |
|---:|---:|---:|---:|---:|---:|
| $20{,}0$ | $0{,}35$ | **$r = 7$** | $-5{,}1345 \times 10^{-137}$ | **$r = 6$** | $-5{,}1204 \times 10^{-118}$ |
| $25{,}0$ | $0{,}25$ | **$r = 9$** | $-1{,}3840 \times 10^{-237}$ | **$r = 8$** | $-1{,}1637 \times 10^{-210}$ |
| $35{,}0$ | $0{,}35$ | $> 12$ (não detectado em $r \le 12$) | $> 0$ até $r=12$ | $> 12$ | $> 0$ até $r=12$ |
| $50{,}0$ | $0{,}40$ | $> 12$ (não detectado em $r \le 12$) | $> 0$ até $r=12$ | $> 12$ | $> 0$ até $r=12$ |

**Conclusão:** Os casos $\gamma_* = 20, 25$ provam explicitamente a violação de positividade em ordem finita, enquanto os casos $\gamma_* = 35, 50$ ilustram empiricamente o fenômeno de ocultação: qualquer matriz de Hankel de ordem fixa $r$ é "cega" a violações suficientemente altas na faixa crítica. Assim, **remover completamente o teto sobre $r$ é logicamente equivalente a provar a Hipótese de Riemann**.

---

## 2. Contraexemplo de Curvatura Negativa Sem Linha Crítica (Avenida 8)

### Questão Testada
A negatividade estrita da curvatura gaussiana intrínseca $K(s) < 0$ (de `INV-0008`, $V(s) = (\ln\zeta)''(s)$) obriga os zeros ou polos da função zeta associada a ficarem em $\operatorname{Re}(s) = 1/2$?

### Contraexemplo Explícito (`exp_2c_curvature_negative_without_critical_line`)
Considere o produto de Euler finito $P = \{2, 3, 5\}$, com $\zeta_P(s) = \prod_{p \in \{2,3,5\}} (1 - p^{-s})^{-1}$. Todas as singularidades (polos) de $\zeta_P(s)$ estão sobre o eixo imaginário $\operatorname{Re}(s) = 0$ (longe de $\operatorname{Re}(s) = 1/2$), e $\zeta_P$ não tem zeros finitos nem equação funcional em torno de $1/2$. Ainda assim, a curvatura gaussiana $K_P(s) = -2(V_P V_P'' - (V_P')^2)/V_P^3$ é **estritamente negativa** em todo $s > 0$:

| $s$ | $V_P(s)$ | $K_P(s)$ |
|---:|---:|---:|
| $0{,}2$ | $74{,}644920$ | $-1{,}333367 < 0$ |
| $0{,}5$ | $11{,}652078$ | $-1{,}334651 < 0$ |
| $1{,}0$ | $2{,}675583$ | $-1{,}353850 < 0$ |
| $2{,}0$ | $0{,}495688$ | $-1{,}624739 < 0$ |
| $4{,}0$ | $0{,}053599$ | $-4{,}225187 < 0$ |
| $8{,}0$ | $0{,}002082$ | $-18{,}069507 < 0$ |

**Conclusão:** Negatividade de $K(s)$ (e mesmo positividade de $V(s)$ e log-convexidade em $s > 1$) é propriedade genérica de medidas de probabilidade log-exponenciais em $\mathbb{R}_{>0}$, incapaz por si só de forçar a linha crítica.

---

## 3. Falha Local dos Átomos de Potências de Primos da Parte V (Avenida 7 — Formalizada em Lean 4)

Na decomposição de `INV-0009` Parte V no centro $a = 9/4$ ($s = 2$), a contribuição individual de cada potência prima $n = p^m \ge 2$ com $x = \tfrac{3}{2}\ln n \ge \tfrac{3}{2}\ln 2 \approx 1{,}0397 > 1$ gera uma matriz de Hankel normalizada $2\times 2$:
$$H_2^{(\text{átomo})}(x) = \begin{pmatrix} 1 & \frac{1+x}{2} \\ \frac{1+x}{2} & \frac{3+3x+x^2}{8} \end{pmatrix}, \qquad \det H_2^{(\text{átomo})}(x) = \frac{1 - x - x^2}{8} < 0 \quad \forall x \ge 1.$$
Este fato foi **formalizado em Lean 4** sem `sorry` em `PrimeLab.Geometry.part5_atom_det_neg` (`formal/PrimeLab/Geometry/HankelShiftPositivity.lean`).

**Consequência negativa:** A positividade de Hankel **não** pode ser demonstrada termo a termo sobre potências de primos nem por corte finito fixo $N$ para todo $k$ (pois para $N$ fixo, $Q_k^{(N)}$ eventualmente se torna negativo para $k$ grande, conforme observado já na Parte V). Ela é um fenômeno **global emergente**, que surge apenas quando a soma infinita sobre todos os primos cancela o corte de ramo de $\sqrt{z}$ via equação funcional de $\xi$.

---

## 4. Falha da Condição de Positividade de de Branges para $\xi$ (Avenida 6 — Literatura)

Embora os espaços de Hilbert de funções inteiras de de Branges (1968) ofereçam um mecanismo geral pelo qual uma condição de positividade implica que todos os zeros estão na linha real, **Conrey & Li (2000)** provaram um contraexemplo explícito mostrando que a condição de positividade de de Branges **falha** para $E(z) = \xi(1 - iz)$ e para funções $L$ de Dirichlet (mesmo assumindo RH!). Portanto, tentar eliminar o teto $r = 128$ diretamente pelo teorema clássico de de Branges esbarra numa obstrução já refutada na literatura.

---

## 5. Tentativa Experimental Refutada Durante Esta Sessão: Espaçamento Ingênuo de Chebyshev em $x = (a + g^2)^{-1}$

Ao tentar estender a certificação de Lagrange para $r = 160$ e $r = 256$ em `mission2_beyond_128_exp.py`, nossa primeira implementação utilizou nós de Chebyshev no intervalo $x \in [x_{\min}, x_{\max}]$.

- **Falha observada (`task-1729`):** Os nós de Chebyshev em $x$ se aglomeram densamente perto de $x_{\max} \approx 200^{-1}$, que corresponde à região de baixa altura $g \approx 14\text{--}20$ onde os zeros discretos de $\zeta(s)$ são esparsos (espaçamento $\Delta g \approx 2\text{--}7$). A busca de índice único `round(t * log(t/(2πe)) / (2π))` colidiu e recuou até o índice $k = 0$ (`ValueError: n must be nonzero` em `mpmath.zetazero`).
- **Correção científica que descobriu a estrutura ótima:** A substituição pelo espaçamento harmônico de Wallis $g_j \approx H_0 / (2j - 1)$ (que distribui $x_j \propto (2j-1)^2$ com produto de Euler–Wallis $\prod_{j\ne i} \frac{(2j-1)^2}{(2j-1)^2-(2i-1)^2} \sim \frac{4}{\pi} = O(1)$) resolveu totalmente a colisão e viabilizou a certificação rigorosa de **$r = 160$** e **$r = 256$**.

---

## 6. Limitação da Cota Original de Cauda de `INB-0017` em $r = 256$

Na tentativa de certificar $r = 256$ ($H_{\max} = 92{,}000$, $B \le 1{,}3288 \times 10^{10}$):
- A cota de cauda original de `INB-0017` ($\varepsilon_{\text{INB17}} = \frac{6\ln T}{T} \approx 8{,}497 \times 10^{-11}$) produz $M\varepsilon_{\text{INB17}} \approx 1{,}1291 > 1$ — **insuficiente para certificar $r = 256$**.
- Apenas após nosso refinamento analítico de 4× ($\varepsilon_{\text{sharp}} = \frac{3\ln T}{2T} \approx 2{,}124 \times 10^{-11}$, via $2T G(T^2) < \frac{1}{2}\ln T$) obteve-se $M\varepsilon_{\text{sharp}} \le 0{,}2823 < 1$, certificando $H_{256,k}(a) \succ 0$ incondicionalmente para todo $a \in [0, 9/4]$ e todo $k \ge 0$.
