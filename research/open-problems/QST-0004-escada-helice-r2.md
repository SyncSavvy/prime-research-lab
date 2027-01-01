# QST-0004 · Escada de 90°, Transporte Diagonal para a Hélice e Segunda Diferença de $R^2$ ($\zeta(2)$)

- **Vínculos científicos:** `INV-0003`, `QST-0004`, `LEM-0008`, Capítulo 5 (`05-rotacoes-discretas.tex`), [`INB-0051`](../inbox/2027-01-01-INB-0051.md) (Issue #87), [`INB-0052`](../inbox/2027-01-01-INB-0052.md) (Issue #88), [`REV-0025`](../reviews/2027-01-01-REV-0025.md), [`SES-0072`](../sessions/2027-01-01-SES-0072.md).
- **Estatuto documental:** Nota técnica em fluxo de triagem e revisão independente. Conforme diretriz explícita das Issues #87 e #88, **o volume consolidado aprovado (*Collected Papers*) e os estados em `research/registry.json` permanecem intactos** até decisão editorial futura.
- **Evidência computacional exata:** [`experiments/python/qst0004_staircase_helix_r2.py`](../../experiments/python/qst0004_staircase_helix_r2.py) e [`experiments/results/qst0004_staircase_helix_r2.json`](../../experiments/results/qst0004_staircase_helix_r2.json).
- **Formalização Lean 4 (núcleo algébrico e finito):** [`formal/PrimeLab/Geometry/StaircaseHelixR2.lean`](../../formal/PrimeLab/Geometry/StaircaseHelixR2.lean) (`lake build` + auditoria transitiva de axiomas em `AuditAxioms.lean`).

---

## 1. Escada Externa de $90^\circ$ e Transporte Diagonal das Cordas Interiores (Issue #87)

### 1.1. Definição da escada externa (descendo primeiro)

Para cada inteiro $n \ge 1$ e índice inteiro $r \in \{0, 1, \dots, 2(n-1)\}$, definimos os vértices da escada externa de $90^\circ$ ligando $(1, n)$ a $(n, 1)$:
$$V(r) = \bigl(1 + \lfloor r/2 \rfloor,\; n - \lceil r/2 \rceil\bigr).$$
Para $n = 1$, há apenas o vértice degenerado $V(0) = (1, 1)$. Para $n \ge 2$, a escada parte de $V(0) = (1, n)$, desce primeiro para $V(1) = (1, n-1)$, avança à direita para $V(2) = (2, n-1)$ e alterna catetos unitários verticais ($r$ par) e horizontais ($r$ ímpar) até $V(2n-2) = (n, 1)$.

Para $r \in [0, 2(n-1)]$ real ou racional, $V(r)$ interpola linearmente sobre o cateto unitário entre $V(\lfloor r \rfloor)$ e $V(\lfloor r \rfloor + 1)$: escrevendo $j = \lfloor r \rfloor$ e $\tau = r - j \in [0, 1)$,
$$V(r) = \begin{cases}
\bigl(1 + j/2,\; n - j/2 - \tau\bigr), & j \text{ par}, \\[4pt]
\bigl(1 + (j-1)/2 + \tau,\; n - (j+1)/2\bigr), & j \text{ ímpar}.
\end{cases}$$

**Proposição 1.1 (Invariantes básicos da escada).** *Para todo $n \ge 1$ e todo $r \in [0, 2(n-1)]$, escrevendo $V(r) = (x, y)$:*
1. *(Diferença linear)* $y - x = (n - 1) - r$ (equivalente a $x - y = r - (n-1)$).
2. *(Faixa unitária)* $n \le x + y \le n + 1$, com $x + y = n + 1$ nos vértices de índice par e $x + y = n$ nos vértices de índice ímpar.
3. *(Simetria diagonal)* $V\bigl(2(n-1) - r\bigr) = (y, x)$.

*Demonstração.* Para $j = 2m$ par, $x = 1 + m$ e $y = n - m - \tau$, logo $y - x = n - 1 - (2m + \tau) = n - 1 - r$ e $x + y = n + 1 - \tau \in (n, n+1]$. Para $j = 2m + 1$ ímpar, $x = 1 + m + \tau$ e $y = n - m - 1$, logo $y - x = n - 1 - (2m + 1 + \tau) = n - 1 - r$ e $x + y = n + \tau \in [n, n+1)$. A simetria segue da reflexão de $j \mapsto 2(n-1)-1-j$ (que inverte paridade e substitui $\tau \mapsto 1-\tau$ nos interiores dos catetos) e da correspondência exata nos vértices inteiros (formalizada em `stair_diff_int`, `stair_sum_even`, `stair_sum_odd` e `stair_symm`). $\square$

### 1.2. Transporte diagonal de cordas de divisores e células intermediárias

Seja $a \in \{1, \dots, \lfloor\sqrt{n}\rfloor\}$ uma camada nascida ($a^2 \le n$), $b = n/a \ge a$ e $k = b - a \ge 0$. Note que $k \le n - 1$ (com igualdade se e somente se $a = 1$), de modo que os índices
$$r_- = n - 1 - k, \qquad r_+ = n - 1 + k$$
pertencem ao domínio $[0, 2(n-1)]$.

**Proposição 1.2 (Transporte diagonal exato e paridade da fileira).** *Seja $V(r_-) = (u, v)$ e $V(r_+) = (v, u)$:*
1. *(Preservação da direção e do comprimento)* $v - u = k = b - a$. Logo o vetor de translação $(u - a, v - b) = (s, s)$ é estritamente paralelo à diagonal $y = x$, e o segmento transportado $V(r_-)V(r_+)$ tem o mesmo comprimento euclidiano $k\sqrt{2}$ que a corda original $(a, b)(b, a)$ sobre $xy = n$.
2. *(Caso de divisores inteiros $a \mid n$)* Escrevendo $b = n/a \in \mathbb{N}$, os índices $r_\pm$ são inteiros, o deslocamento diagonal vale exatamente
   $$s = \left\lfloor \frac{(a - 1)(b - 1)}{2} \right\rfloor \in \mathbb{Z}_{\ge 0},$$
   e $V(r_\pm)$ pertencem à fileira inferior $x + y = n$ **se e somente se** $a$ e $b$ forem ambos pares (caso contrário pertencem à fileira superior $x + y = n + 1$).
3. *(Sinal do deslocamento para camadas inteiras)* Para todo inteiro $a \in \{1, \dots, \lfloor\sqrt{n}\rfloor\}$ (divisor ou intermediário), vale $s = u - a \ge 0$, com $s = 0$ se e somente se $a = 1$ ou $(n, a) = (4, 2)$.

*Demonstração.* (1) Pela Proposição 1.1(1), $v - u = (n - 1) - r_- = k = b - a$, donde $u - a = v - b =: s$.
(2) Se $a \mid n$, então $n = ab$, logo $r_- = ab - 1 - (b - a) = (a - 1)(b + 1)$. Daí $1 + \lfloor r_- / 2 \rfloor - a = \lfloor (r_- - 2a + 2)/2 \rfloor = \lfloor (ab - a - b + 1)/2 \rfloor = \lfloor (a - 1)(b - 1)/2 \rfloor \ge 0$. Além disso, $r_- = (a-1)(b+1)$ é ímpar se e somente se $a - 1$ e $b + 1$ forem ambos ímpares, isto é, $a$ e $b$ ambos pares (formalizado em `stair_transport_endpoints` e `stair_transport_lower_row_iff`).
(3) Para qualquer inteiro $a \ge 2$ com $a^2 \le n$, temos $2s = (u + v) - (a + b) \ge n - (a + n/a) = (a - 1)(n/a - 1) - 1$. Como $n/a \ge a \ge 2$, temos $(a - 1)(n/a - 1) \ge 1$, com igualdade apenas em $a = 2, n/a = 2 \iff (n, a) = (4, 2)$ (onde $u + v = n = 4$ e $s = 0$). Em todos os demais casos com $a \ge 2$, ou $n/a > 2$ (donde $(a-1)(n/a-1) > 1 \implies 2s > 0$) ou $a \ge 3$ (donde $(a-1)(n/a-1) \ge 4 > 1 \implies 2s \ge 3 > 0$). Para $a = 1$, $r_- = 0 \implies V(0) = (1, n) \implies s = 0$. $\square$

### 1.3. Achado Adversarial 1 — Contraexemplo para $a \in \mathbb{R} \setminus \mathbb{Z}$

A formulação original da Issue #87 sugere que $s = u - a \ge 0$ valeria para "qualquer $1 \le a \le \sqrt{n}$". **Isso falha estritamente para valores reais não inteiros próximos de $a = 1$!**
Com efeito, para $n \ge 2$ fixo e $a \in (1, \sqrt{n})$ real suficientemente próximo de $1$, $r_- = n - 1 - (n/a - a) \in (0, 1)$, logo $V(r_-)$ reside no primeiro cateto vertical $\{1\} \times [n-1, n]$ onde $u = 1 < a$, produzindo **deslocamento estritamente negativo** $s = 1 - a < 0$!
Mais precisamente, $r_- < 1 \iff n/a - a > n - 2 \iff a^2 + (n - 2)a - n < 0$, ou seja,
$$1 < a < a_*(n) := \frac{2 - n + \sqrt{n^2 + 4}}{2} \in (1, \sqrt{n}).$$
- **Testemunha racional explícita ($n = 4, a = 6/5$):** $b = 10/3$, $k = 32/15$, $r_- = 13/15 \in (0, 1)$, $V(13/15) = (1, 47/15)$, portanto
  $$s = u - a = 1 - \frac{6}{5} = -\frac{1}{5} < 0.$$
Logo a não negatividade $s \ge 0$ exige a hipótese $a \in \mathbb{Z} \cap [1, \sqrt{n}]$ (ou $a \ge a_*(n)$ no contínuo).

### 1.4. Hélice espacial auxiliar e Achado Adversarial 2 (colisão de fase mod $360^\circ$)

Definindo o parâmetro de degrau $t = r/2 \in [0, n-1]$ e a hélice espacial auxiliar
$$H(t) = \left(r_H \cos\frac{\pi t}{2},\; r_H \sin\frac{\pi t}{2},\; \frac{t}{4}\right), \qquad r_H = \frac{2\sqrt{2}}{\pi},$$
um degrau completo ($\Delta t = 1$, $\Delta r = 2$) corresponde a um giro de $90^\circ$ ($\pi/2$), arco projetado no plano $xy$ igual a $r_H \cdot \frac{\pi}{2} = \sqrt{2}$, altura $\Delta z = 1/4$ e comprimento espacial $\sqrt{2 + 1/16} = \sqrt{33}/4$. Entre $t_- = (n-1-k)/2$ e $t_+ = (n-1+k)/2$, tem-se $\Delta t = k$:
- Fase acumulada no referencial de nascimento: $\Delta\theta_{\text{nasc}} = 90^\circ k$ (distinta da fase de zero universal $90^\circ b = 90^\circ(n/a)$ e **não** igual ao ângulo central da circunferência diagonal).
- Altura na hélice: $\Delta z = k/4$.
- Comprimento da corda (arco projetado): $k\sqrt{2}$; caminho poligonal na escada: $2k$; comprimento na hélice 3D: $k\sqrt{33}/4$.

**Achado Adversarial 2 (Colisão mínima em módulo $360^\circ$):** A menor instância de dois pares canônicos distintos de um mesmo $n$ com a mesma fase reduzida módulo $360^\circ$ ocorre em **$n = 6$**:
- $(1, 6)$: $k = 5 \implies 450^\circ \equiv 90^\circ \pmod{360^\circ}$, $\Delta z = 5/4$;
- $(2, 3)$: $k = 1 \implies 90^\circ \equiv 90^\circ \pmod{360^\circ}$, $\Delta z = 1/4$.
Adicionalmente, em $n = 9$ ($k = 8$ e $k = 0$) e $n = 12$ ($k = 4$), pares não degenerados projetam ambas as pontas no mesmo ponto do círculo base ($0^\circ \pmod{360^\circ}$), evidenciando que a elevação $z = t/4$ da hélice é indispensável para preservar a injetividade dos arcos.

### 1.5. Ponte com Circunferências Diagonais e Achado 3 (Separação Estrita das Circunferências Externas)

Para dois pares canônicos distintos $(a_i, b_i)$ e $(a_j, b_j)$ de produto $n$, com somas $s_i = a_i + b_i$ e diferenças $k_i = b_i - a_i$, vale $s_i^2 = k_i^2 + 4n$, logo a fórmula de `DiagonalCircles.lean` ($2R^2 = s_i^2 + s_j^2 - 4n$) reescreve-se exatamente como
$$2R^2 = 4n + k_i^2 + k_j^2,$$
enquanto o centro da circunferência é $C = (h, h)$ com $h = (s_i + s_j)/2 = c_i + c_j$, distinto do ponto médio $M_i = (c_i, c_i)$ de cada corda e do raio auxiliar $r_H = 2\sqrt{2}/\pi$.

**Teorema 1.3 (Achado 3 — Separação estrita das circunferências externas).** *Para todo inteiro $n \ge 1$ com $c(n) \ge 3$ pares canônicos de divisores, todas as $c(n) - 1$ circunferências diagonais envolvendo a corda externa $(1, n)$ possuem raio estritamente maior do que toda circunferência formada por dois pares internos $(a_u, b_u)$ e $(a_v, b_v)$ ($2 \le a_u < a_v \le \sqrt{n}$).*

*Demonstração.* Como $a_u \ge 2$ e $a_v \ge 3$ (dois divisores internos distintos $\le \sqrt{n}$), temos necessariamente $n \ge a_v^2 \ge 9$, $0 \le k_u = n/a_u - a_u \le n/2 - 2$ e $0 \le k_v = n/a_v - a_v \le n/3 - 3$. Portanto
$$k_u^2 + k_v^2 \le \left(\frac{n}{2} - 2\right)^2 + \left(\frac{n}{3} - 3\right)^2 = \frac{13}{36}n^2 - 4n + 13.$$
Comparando com o limitante inferior $k_1^2 + k_j^2 \ge k_1^2 = (n - 1)^2 = n^2 - 2n + 1$, obtemos
$$(n - 1)^2 - \left(\frac{13}{36}n^2 - 4n + 13\right) = \frac{23}{36}n^2 + 2n - 12 > 0 \quad \text{para todo } n \ge 9.$$
Logo $2R_{u,v}^2 = 4n + k_u^2 + k_v^2 < 4n + k_1^2 \le 4n + k_1^2 + k_j^2 = 2R_{1,j}^2$. Formalizado integralmente em Lean 4 (`outer_circle_strictly_larger_than_internal`) e confirmado sem exceção em todos os $1 \le n \le 10\,000$ ($164\,886$ circunferências). $\square$

---

## 2. Segunda Diferença de $R^2$ e Momento de Ordem 2 dos Pêndulos (Issue #88)

### 2.1. Identidades quadráticas exatas

Fixe dois índices de camadas inteiros $1 \le a < b$ e considere $x \ge b^2$ (real ou inteiro). As somas correspondentes sobre $xy = x$ são $s_a(x) = a + x/a$ e $s_b(x) = b + x/b$. Substituindo em $2R^2 = s_a^2 + s_b^2 - 4x$:
$$F_{ab}(x) := R_{ab}(x)^2 = \frac{(a + x/a)^2 + (b + x/b)^2 - 4x}{2} = \frac{a^2 + b^2}{2} + \frac{x^2}{2}\left(\frac{1}{a^2} + \frac{1}{b^2}\right),$$
pois o termo cruzado $2x + 2x - 4x = 0$ cancela-se identicamente!

Consequentemente, para todo passo $h \neq 0$:
$$\Delta_h F_{ab}(x) := \frac{F_{ab}(x+h) - F_{ab}(x)}{h} = \left(x + \frac{h}{2}\right)\left(\frac{1}{a^2} + \frac{1}{b^2}\right),$$
$$Q_{ab}(x, h) := \frac{F_{ab}(x+2h) - 2F_{ab}(x+h) + F_{ab}(x)}{h^2} = \frac{1}{a^2} + \frac{1}{b^2}.$$

**Regime de divisores inteiros vs. interpolados:**
- Quando $x$ é múltiplo de $L = \operatorname{mmc}(a, b)$ e $h = L$ (ou qualquer múltiplo positivo de $L$), todos os três pontos $x, x+h, x+2h$ pertencem simultaneamente às malhas inteiras de $a$ e $b$, de modo que $F_{ab}(x), F_{ab}(x+h), F_{ab}(x+2h)$ são quadrados de raios de **circunferências diagonais reais de divisores inteiros**.
- Quando $h = 1$ (ou quando $a \nmid x$ ou $b \nmid x$), a mesma identidade algébrica continua válida, mas os pontos fora de $L\mathbb{Z}$ correspondem a **circunferências interpoladas** geradas por células fracionárias $(a, x/a)$ ou $(b, x/b)$.

### 2.2. Recuperação do momento de ordem 2 e convergência para $\zeta(2)$

Para qualquer corte inteiro $m \ge 2$, cada índice $a \in \{1, \dots, m\}$ aparece exatamente em $m - 1$ pares não ordenados $\{a, b\} \subset \{1, \dots, m\}$. Logo:
$$\sum_{1 \le a < b \le m} Q_{ab} = \sum_{1 \le a < b \le m} \left(\frac{1}{a^2} + \frac{1}{b^2}\right) = (m - 1)\sum_{a=1}^{m} \frac{1}{a^2}.$$
Igualmente, sem somar sobre todos os $\binom{m}{2}$ pares, basta usar a família linear indexada pela camada externa $a = 1$:
$$1 + \sum_{b=2}^{m} (Q_{1b} - 1) = \sum_{a=1}^{m} \frac{1}{a^2} = H_m^{(2)}.$$
Identificando a velocidade angular local de cada pêndulo $\omega_a = \pi / (2a)$, obtém-se $(2\omega_a/\pi)^2 = a^{-2}$, coincidindo exatamente com o momento de ordem 2 implementado em `pendulumZeta.ts` no Zeta Lab. Pelo problema de Basileia (Euler, 1735) e comparação integral com $\int_m^\infty t^{-2}\,\mathrm{d}t$,
$$\frac{1}{m + 1} < \zeta(2) - H_m^{(2)} < \frac{1}{m}, \qquad \lim_{m \to \infty} H_m^{(2)} = \zeta(2) = \frac{\pi^2}{6}.$$

### 2.3. Achado Adversarial 4 — Contraexemplos de Escopo (Ordem de Raio e Máscara de Divisibilidade)

1. **Falha da indexação por ordem crescente de raio (*sorted rank*):** Considere $x \in \{16, 20, 24\}$ com passo $h = 4$ e corte fixo $m = 4$ (sem nascimentos de novas camadas no intervalo $[16, 24]$). O par fixo $(2, 4)$ gera círculos reais nos três pontos com $R^2 = 50,\, 145/2,\, 100$ e segunda diferença exata $Q_{2,4} = 5/16$. Porém, o **menor círculo diagonal inteiro** em cada $x$ salta do par $(2, 4)$ em $x = 16, 20$ para o par $(3, 4)$ em $x = 24$ (onde $R_{3,4}^2(24) = 125/2 < 100$), produzindo segunda diferença negativa:
   $$Q_{\text{rank}} = \frac{125/2 - 2(145/2) + 50}{16} = -\frac{65}{32} < 0.$$
   Formalizado em Lean 4 (`rank_swap_counterexample_16_20_24`).

2. **Divergência / anulamento sob máscara de divisibilidade:** Se ponderarmos cada par $(a, b)$ pela sua densidade natural $1/\operatorname{mmc}(a, b)$ de ocorrência como círculo inteiro, a soma não normalizada
   $$S_{\text{mask}}(m) := \sum_{1 \le a < b \le m} \frac{a^{-2} + b^{-2}}{\operatorname{mmc}(a, b)} \ge \sum_{b=2}^{m} \frac{1 + b^{-2}}{b} = \ln m + O(1)$$
   diverge logaritmicamente ($\Theta(\ln m)$), enquanto a normalização por $m - 1$ anula-se como $O\bigl(\frac{\ln m}{m}\bigr) \to 0$ (ex.: em $m = 100$, $S_{\text{mask}}(100)/99 \approx 0{,}0564$ frente a $H_{100}^{(2)} \approx 1{,}6350$). Portanto a convergência a $\zeta(2)$ requer a segunda diferença sobre pares fixos $(a, b)$ (ou a soma linear $Q_{1b} - 1$), e não a média ponderada pela frequência de divisibilidade inteira.

---

## 3. Limitações e Questões Abertas Remanescentes

- A recuperação de $\zeta(2)$ na Seção 2 é uma **identidade algébrica elementar** sobre índices de camadas fixas somada pela série clássica de Basileia; **não** estabelece nenhuma implicação sobre zeros não triviais de $\zeta(s)$ nem sobre a Hipótese de Riemann.
- Em Lean 4, formalizamos o núcleo algébrico, combinatório e de diferenças finitas em [`StaircaseHelixR2.lean`](../../formal/PrimeLab/Geometry/StaircaseHelixR2.lean); a passagem ao limite $\lim_{m \to \infty} H_m^{(2)} = \pi^2/6$ é resultado clássico já existente na Mathlib (`hasSum_zeta_two`), mantido separado do enunciado finito.
- **Questão aberta para próxima rodada:** para qual subclasse de naturais $n$ o espectro completo das alturas na hélice $\{\Delta z_i = k_i/4\}$ e das fileiras (paridade $x + y \in \{n, n+1\}$) determina $n$ de forma mais econômica que a família de raios diagonais de `QST-0004`?
