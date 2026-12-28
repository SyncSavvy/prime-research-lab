# QST-0009 · Termo cruzado nas interfaces de THM-0024

**Nota de trabalho para revisão independente.** Mantém-se CHANGES_REQUESTED.
Usamos a extensão nula de [SES-0034](../../reviews/2026-12-15-SES-0034-auditoria.md)
e a projeção sobre sítios da [nota residual](QST-0009-residual.md).
Aqui $Q$ projeta antes da janela. A projeção ortogonal no espaço das janelas é outra operação.

## Identidade finita proposta

Translade o suporte para $1,\dots,X$. Divida-o em $K$ blocos contíguos de
comprimentos inteiros $w_r\ge H\ge1$, possivelmente diferentes.
Sejam $Y$ real, $M=QY$ com média $m_r$ por bloco, $Z=Y-M$ e
$m_0=m_{K+1}=0$. Ponha $\Delta_r=m_{r+1}-m_r$ para $0\le r\le K$.
Escreva $T_HY(x)=\sum_{j=1}^H Y(x+j)$ e $J(Y)=X^{-1}\sum_{x\in\mathbb Z}(T_HY(x))^2$.
Denote por $L_r(j),R_r(j)$ as somas de $Z$ nos primeiros e últimos $j$ sítios do bloco.

O termo original $2\langle T_HY,T_HM\rangle/X$ vale $2J(M)+C$,
com produto interno sem normalização. Portanto $J(Z)=J(Y)-J(M)-C$, onde

$$
C=\frac{2}{X}\langle T_H Z,T_H M\rangle
=\frac{2}{X}\sum_{r=1}^K\sum_{j=1}^{H-1}(H-j)
\left[\Delta_r R_r(j)-\Delta_{r-1} L_r(j)\right].
$$

**Demonstração.** Expandindo as duas janelas, um par de sítios separados
por $h$ aparece em $(H-|h|)_+$ janelas. No sítio $i$ do bloco $r$,
subtraia $H^2 m_r$ de $(T_H^*T_H M)(i)$. Isso não altera o produto
com $Z$ após soma, pois cada bloco tem resíduo de soma zero.
Para cada distância $1\le j<H$, o vizinho à direita tem diferença
$\Delta_r$ exatamente nos últimos $j$ sítios e zero nos demais.
À esquerda a diferença é $-\Delta_{r-1}$ nos primeiros $j$ sítios.
A largura mínima impede atravessar dois limites na mesma direção.
Se as faixas se sobrepõem, cada direção contribui separadamente.
Somar com peso $H-j$ dá a fórmula, inclusive nas bordas externas.
Para $H=1$ a soma é vazia. A localização vale para o produto acima,
sem afirmar que o comutador da janela com $Q$ tenha suporte nas bordas.

## Critério suficiente, sem hipótese estatística

Ponha $B=\max_{r,1\le j<H}\max(|L_r(j)|,|R_r(j)|)$ (zero para $H=1$)
e $V_m=\sum_{r=0}^K|\Delta_r|$. Pela desigualdade triangular e
$\sum_{j=1}^{H-1}(H-j)=H(H-1)/2$, cada salto aparece no máximo duas vezes, logo

$$|C|\le \frac{2H(H-1)}{X}B V_m.$$

Assim, para a normalização $HD$ da nota residual, $D=1/a+1/b>0$,
bastaria $(H-1)B V_m=o(XD)$ para obter $C/(HD)=o(1)$.
A condição ainda precisa ser demonstrada no regime aritmético de interesse.
A cota pode perder cancelamentos. Ela não estabelece a largura ótima nem a taxa residual.

## Testes e refutação de uma simplificação

Para $H=2$, larguras $(2,2)$, os vetores $(2,0,0,-2)$ e $(0,2,-2,0)$
têm o mesmo $M=(1,1,-1,-1)$ e a mesma energia residual $J(Z)=1/2$.
O termo $C$ vale respectivamente $1$ e $-1$. As médias e a energia
residual, sozinhas, não determinam sequer o sinal da correção.

Execute na raiz:

~~~sh
python3 experiments/python/qst0009_interfaces.py
~~~

O programa compara o produto de janelas por somas prefixadas com as somas
de interfaces usando aritmética inteira escalada. Verifica 37.128 combinações
de campos ternários de comprimento 1 a 6, todas as partições contíguas
e todas as larguras de janela admissíveis. Também testa os dois exemplos acima.

Para $X=10000$, $y=39$, $H=359$ em $(X,2X]$, use $F=P/a-B_s/b$,
onde $P$ indica primos e $B_s$ semiprimos com ambos os fatores maiores que $y$.
As contagens são 1.033 e 460, respectivamente. Como $40^3>2X$, basta
classificar compostos pelo menor divisor. Para blocos iguais, valores arredondados:

| K | Largura | C |
|---:|---:|---:|
| 5 | 2000 | 55,171493 |
| 10 | 1000 | 247,928862 |
| 20 | 500 | 355,723678 |
| 25 | 400 | −575,198140 |

O sinal muda mesmo com o campo fixo. O exemplo não implica mudança de sinal
assintótica. Próximo passo: estimar as somas de borda e sua correlação com
os saltos no campo aritmético, sem supor independência entre blocos.
