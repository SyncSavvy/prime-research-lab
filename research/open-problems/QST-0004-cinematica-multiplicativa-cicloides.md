# QST-0004 / QST-0012 · Cinemática Multiplicativa e Rastros Cicloidais

Proposta para revisão independente · `INB-0049` · `SES-0070` · Implementação interativa vinculada em `SyncSavvy/zeta-lab#40`.
Este documento organiza os fundamentos matemáticos da representação por circunferências rolantes das camadas aritméticas, distinguindo explicitamente **resultados clássicos**, **reformulações geométricas**, **demonstrações elementares verificáveis** e **hipóteses exploratórias**. Nenhuma promoção de status em `research/registry.json`, certificação Lean ou inferência sobre a Hipótese de Riemann é reivindicada aqui.

---

## 1. Definições (Reformulação Geométrica sobre Camadas Multiplicativas)

Seja $a \in \mathbb{Z}_{>0}$ o índice de uma camada aritmética e $t \in \mathbb{R}$ o parâmetro contínuo de rolamento sobre a reta horizontal $y = 0$.

### 1.1 Modelo multiplicativo (origem comum em $t = 0$)

$$
R_a = \frac{2a}{\pi}, \qquad C_a = 2\pi R_a = 4a, \qquad \theta_a(t) = \frac{\pi t}{2a}.
$$

O centro da circunferência de raio constante $R_a$ desloca-se em $(t, R_a)$ sem deslizamento, pois $d\theta_a/dt = 1/R_a$.

### 1.2 Modelo 2-ádico

$$
q_a = 2^{a-1}, \qquad R_a = \frac{2q_a}{\pi} = \frac{2^a}{\pi}, \qquad C_a = 2^{a+1}, \qquad \theta_a(t) = \frac{\pi t}{2^a}.
$$

### 1.3 Lei de nascimento da tabela aritmética original

$$
R_a = \frac{2a}{\pi}, \qquad \theta_a^{\text{tab}}(t) = \frac{\pi (t - a^2)}{2a} = \theta_a(t) - \frac{\pi a}{2}.
$$

Preserva o rolamento uniforme sem deslizamento ($d\theta_a^{\text{tab}}/dt = 1/R_a$) e zera a fase exatamente no nascimento $t = a^2$, reproduzindo os quartos de volta $j = n/a - a$ da tabela original de camadas.

### 1.4 Duas trajetórias distintas

1. **Cicloide clássica** (*resultado clássico*):
$$
X_a(t) = t - R_a \sin\theta_a(t), \qquad Y_a(t) = R_a\bigl(1 - \cos\theta_a(t)\bigr).
$$
2. **Pêndulo multiplicativo de comprimento variável** (*trajetória generalizada — não é uma cicloide clássica*):
$$
L_a(t) = \sqrt{2}\left|\frac{|t|}{a} - a\right|, \qquad X_a(t) = t - L_a(t)\sin\theta_a(t), \qquad Y_a(t) = R_a - L_a(t)\cos\theta_a(t).
$$

O raio da circunferência rolante $R_a$ permanece constante e estritamente distinto do comprimento variável $L_a(t)$ do ponteiro. Em particular, $Y_a(t)$ pode assumir valores negativos (atravessar a reta $y = 0$) quando $L_a(t) > R_a$.

### 1.5 Convenção angular

No rolamento físico para a direita ao longo de $y = 0$, o ponteiro parte apontando para baixo ($\downarrow$) em $\theta_a = 0$ e gira no **sentido horário**: para $\theta_a \equiv r\frac{\pi}{2} \pmod{2\pi}$ com $r \in \{0,1,2,3\}$, as direções cardinais físicas são $(\downarrow, \leftarrow, \uparrow, \rightarrow)$. A tabela aritmética original do Zeta Lab adota sentido **anti-horário** a partir de $\rightarrow$, isto é, $(\rightarrow, \uparrow, \leftarrow, \downarrow)$. A correspondência é bijetiva e exata, sem alteração da tabela original.

---

## 2. Demonstrações Elementares e Propriedades Cicloidais

### Proposição 1 (Equivalência entre alinhamento cardinal e divisibilidade — *reformulação geométrica elementar*)

Para $n \in \mathbb{Z}$ e $a \in \mathbb{Z}_{>0}$, no modelo multiplicativo (e na lei $\theta_a^{\text{tab}}$):

$$
\theta_a(n) \in \frac{\pi}{2}\mathbb{Z} \iff a \mid n.
$$

*Demonstração.* Temos $\theta_a(n) = \frac{\pi}{2}\cdot\frac{n}{a}$. Logo $\theta_a(n) \in \frac{\pi}{2}\mathbb{Z}$ se e somente se $n/a \in \mathbb{Z}$, isto é, $a \mid n$. Para $\theta_a^{\text{tab}}(n) = \frac{\pi}{2}(n/a - a)$, como $a \in \mathbb{Z}$, vale igualmente $n/a - a \in \mathbb{Z} \iff a \mid n$. No modelo 2-ádico, o mesmo argumento dá $\theta_a(n) \in \frac{\pi}{2}\mathbb{Z} \iff 2^{a-1} \mid n$. $\square$

### Proposição 2 (Métricas clássicas de um arco cicloidal — *resultado clássico*)

Para a cicloide clássica gerada por uma circunferência de raio $R_a = 2q_a/\pi$ ($q_a = a$ no modelo multiplicativo):

- **Cúspides** ($Y_a(t) = 0$): ocorrem exatamente em $t_{\text{cúspide}} = 4k q_a$ ($k \in \mathbb{Z}$), onde $\cos\theta_a = 1$.
- **Altura máxima** ($Y_a = 2R_a$): ocorre em $t = (4k+2)q_a$, com
$$
H_a = 2R_a = \frac{4q_a}{\pi}.
$$
- **Comprimento de um arco**:
$$
S_a = \int_0^{4q_a} \sqrt{\dot X_a(t)^2 + \dot Y_a(t)^2}\,dt = 8R_a = \frac{16q_a}{\pi}.
$$
- **Área sob um arco**:
$$
A_a = \int_0^{4q_a} Y_a(t)\,\dot X_a(t)\,dt = 3\pi R_a^2 = \frac{12q_a^2}{\pi}.
$$

### Proposição 3 (Sincronizações simultâneas por $\operatorname{mmc}$ — *demonstrado elementarmente*)

Sejam $a, b \in \mathbb{Z}_{>0}$ no modelo multiplicativo de origem comum.

1. Os alinhamentos cardinais simultâneos ocorrem exatamente nos múltiplos de $\operatorname{mmc}(a, b)$, pois $a \mid n \land b \mid n \iff \operatorname{mmc}(a, b) \mid n$.
2. Os retornos simultâneos à direção inicial ($\downarrow$, isto é, $\theta_a(n), \theta_b(n) \in 2\pi\mathbb{Z}$) ocorrem exatamente nos múltiplos de $4\operatorname{mmc}(a, b)$, pois $4a \mid n \land 4b \mid n \iff \operatorname{mmc}(4a, 4b) = 4\operatorname{mmc}(a, b) \mid n$. $\square$

### Proposição 4 (Colapso radial nos quadrados perfeitos — *demonstrado elementarmente*)

Na trajetória generalizada do pêndulo multiplicativo,

$$
L_a(t) = 0 \iff \left|\frac{|t|}{a} - a\right| = 0 \iff t = \pm a^2.
$$

Nesse instante, o ponto material colapsa para o centro da circunferência rolante, $(X_a(\pm a^2), Y_a(\pm a^2)) = (\pm a^2, R_a)$, com altura $R_a > 0$. Esse evento é geometricamente distinto de uma cúspide da cicloide clássica (que ocorre sobre a reta $y = 0$). $\square$

### Proposição 5 (Extensão para $\mathbb{Z}$ e simetria em relação à origem — *demonstrado elementarmente*)

Para todo $t \in \mathbb{R}$ nos modelos de origem comum (multiplicativo e 2-ádico), tanto na cicloide clássica quanto no pêndulo multiplicativo:

$$
\theta_a(-t) = -\theta_a(t), \qquad L_a(-t) = L_a(t), \qquad X_a(-t) = -X_a(t), \qquad Y_a(-t) = Y_a(t).
$$

Em $t = 0$, todas as fases estão alinhadas ($\theta_a(0) = 0$); entretanto, enquanto na cicloide clássica todos os pontos coincidem espacialmente em $(0, 0)$, no pêndulo multiplicativo tem-se $L_a(0) = a\sqrt{2}$ e $(X_a(0), Y_a(0)) = (0, R_a - a\sqrt{2})$, distinguindo alinhamento angular de coincidência espacial. $\square$

### Proposição 6 (Rigidez prima — *recodificação geométrica da divisibilidade*)

Para $n \in \mathbb{Z}$ com $|n| \ge 2$, defina

$$
M(|n|) = \sum_{a=2}^{\lfloor\sqrt{|n|}\rfloor} \mathbf{1}_{a \mid |n|} = \sum_{a=2}^{\lfloor\sqrt{|n|}\rfloor} \mathbf{1}_{\theta_a(n) \in \frac{\pi}{2}\mathbb{Z}}.
$$

Então $|n|$ é primo se e somente se $M(|n|) = 0$. Os inteiros $0$ (origem) e $\pm 1$ (unidades) possuem classificação própria e não são primos nem compostos. A classificação depende matematicamente de **todas** as camadas até $\lfloor\sqrt{|n|}\rfloor$, independentemente de quantas camadas sejam renderizadas na interface. $\square$

---

## 3. Camadas Vazias, Pré-Nascimento e Interseções

- **Extensão contínua das camadas vazias:** posições vazias da tabela aritmética ($a \nmid n$) correspondem a estados geométricos bem definidos com fase contínua não cardinal ($\theta_a(n) \notin \frac{\pi}{2}\mathbb{Z}$), jamais a ausência de fase.
- **Admissibilidade e pré-nascimento:** a faixa natural $n \ge a^2$ estende-se simetricamente em $\mathbb{Z}$ por $|n| \ge a^2$. Para $0 < |n| < a^2$ a camada está em estado de pré-nascimento, mas sua circunferência rolante e fase contínua permanecem matematicamente definidas.
- **Interseções espaciais vs. coincidências temporais:** dois rastros podem cruzar-se no mesmo ponto $(X, Y)$ em instantes distintos ($t_a \ne t_b$, cruzamento puramente espacial) ou no mesmo instante ($t_a = t_b$, coincidência temporal simultânea, como na origem para a cicloide clássica). Por exemplo, os arcos de $a = 1$ (período $4$) sobre $[0, 8]$ permanecem estritamente contidos sob o arco de $a = 2$ (período $8$), tocando-o apenas nas cúspides simultâneas $t = 0, 8$; já os arcos de $a = 2$ (período $8$) e $a = 3$ (período $12$) apresentam cruzamento espacial com $t_2 \ne t_3$ em $X \in (8, 12)$.

---

## 4. Limitações dos Modelos

1. **Leis que não admitem rolamento uniforme sem deslizamento:**
   - *Sincronizada discreta* (`syncedPhase`): velocidade angular descontínua (nula fora da última unidade antes de cada múltiplo); incompatível com rolamento uniforme.
   - *Referenciais perpendiculares* ($\Omega_a = \frac{\pi}{2}H_a$): nascimento descontínuo em $a^2$ e períodos não inteiros $4/H_a$; quebra a equivalência de alinhamento com $a \mid n$.
   - *Fase logarítmica* ($\theta_a(t) = -t\ln a$): $a = 1$ possui velocidade nula ($R_1 = \infty$) e $a \ge 2$ gera períodos transcendentes $2\pi/\ln a$.
2. **Estatuto epistemológico:** a equivalência $\theta_a(n) \in \frac{\pi}{2}\mathbb{Z} \iff a \mid n$ e a rigidez prima $M(n) = 0$ **recodificam geometricamente** a divisibilidade clássica; elas não fornecem algoritmo sublinear independente para prever o próximo primo.
3. **Limites numéricos:** no modelo 2-ádico, $R_a = 2^a/\pi$ cresce exponencialmente; implementações em ponto flutuante exigem teto explícito de expoente para evitar perda de precisão modular e overflow.

---

## 5. Evidências Experimentais Reprodutíveis

Script aberto independente: `experiments/typescript/qst0004-cycloidal-kinematics.ts`
Artefato de saída: `experiments/results/qst0004-cycloidal-kinematics.json`

Controles exatos executados:
- Verificação integral de $M(n) = 0 \iff n \text{ primo}$ sobre todo $n \in [2, 100\,000]$ contra Crivo de Eratóstenes independente ($\pi(100\,000) = 9\,592$, 0 divergências).
- Verificação exata da equivalência $\theta_a(n) \in \frac{\pi}{2}\mathbb{Z} \iff a \mid n$ para $n \in [-200, 200]$, $a \in [1, 30]$, e concordância com a tabela de camadas original sob $\theta_a^{\text{tab}}$.
- Verificação das simetrias ímpar/par, colapsos radiais em $t = \pm a^2$, sincronizações por $\operatorname{mmc}(a,b)$ e retornos por $4\operatorname{mmc}(a,b)$.

---

## 6. Questões Abertas (Hipóteses Exploratórias — `OPEN`)

1. **Geometria das distâncias angulares residuais:** como se comporta a estatística do mínimo das distâncias angulares $\min_{2 \le a \le \lfloor\sqrt{n}\rfloor} d(\theta_a(n), \frac{\pi}{2}\mathbb{Z})$ em números primos versus semiprimos próximos da diagonal (conectado a `QST-0004`)?
2. **Envelope de interseções espaciais:** qual a distribuição das interseções espaciais puras ($t_a \ne t_b$) entre pares de cicloides multiplicativas em janelas de comprimento $4\operatorname{mmc}(a,b)$?
3. **Relação com a deformação articulada (`QST-0012`):** de que modo as fases contínuas das camadas vazias antes de um primo se comparam às variações de energia articulada registradas em `QST-0012`?
