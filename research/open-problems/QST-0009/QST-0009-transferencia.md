> **Pendente de revisão independente.** Nota de trabalho de QST-0009. Para a questão prioritária atual, consultar [fator comum](fator-comum.md). Os próximos passos abaixo identificam a etapa histórica de cada argumento.

# QST-0009 · O que uma cota de energia obrigaria os primos a fazer

**INV-0010 · Prime Research Lab · Direção científica de Mateus Nunes · 15/12/2026**

Nota de continuidade para revisão independente. O argumento é uma proposta de demonstração. Não há reivindicação de originalidade, certificação Lean ou alteração no registro. O resultado é uma equivalência entre duas afirmações em aberto. Não demonstra a Hipótese de Riemann (HR).

## 1. Enunciado e alcance

Fixe uma única dupla $1/3<\alpha<1/2$, $c>0$. Para cada inteiro $X$ grande use $L=\log X$, $y=\lfloor X^\alpha\rfloor$, $H=\lfloor cyL\rfloor$, $I=(X,2X]\cap\mathbb Z$. Sejam $P$ o indicador dos primos e $B_y$ o dos produtos de dois primos maiores que $y$, contando quadrados uma vez. Escreva $a=X^{-1}\sum_I P$, $b=X^{-1}\sum_I B_y$, $D=1/a+1/b$. Pelo TNP e integração da contagem de pares, $a\sim 1/L$, $b\sim k/L$, $k=\log((1-\alpha)/\alpha)>0$.

Use os perfis completos em coordenada natural $v$,

$$p_0(v)=1/\log v,\qquad b_y(v)=\frac{1}{\log v}\log\frac{\log v-\log y}{\log y},$$
$$Z_X(n)=\frac{P(n)-p_0(n)}a-\frac{B_y(n)-b_y(n)}b \quad(n\in I),$$

com extensão por zero. Não se renormalizam os perfis por suas próprias integrais. Seja $WU(x)=\sum_{j=1}^H U(x+j)$, $J_X(U)=X^{-1}\sum_{x\in\mathbb Z}|WU(x)|^2$. Considere $U_X=Z_X$ ou $U_X=Z_X-Q_K Z_X$, onde $Q_K$ toma a média em cada um de $K$ blocos iguais com cortes arredondados para baixo, **K fixo**. Esta segunda versão inclui a retirada da média global. Não equivale a retirar a média de $F=P/a-B_y/b$ sem subtrair o perfil.

**Teorema proposto · PROVA PROPOSTA no argumento abaixo, pendente de revisão.** Para cada uma dessas escolhas, as três afirmações são equivalentes.

1. Vale HR.
2. $J_X(U_X)\ll_{\alpha,c,K} H(\log X)^8$ para todo inteiro $X$ suficientemente grande.
3. Para todo $\varepsilon>0$, $J_X(U_X)\ll_{\alpha,c,K,\varepsilon} H X^\varepsilon$ para todo inteiro $X$ suficientemente grande.

O expoente 8 é uma cota conveniente. A implicação 3 ⇒ 1 é a barreira. Basta uma cota para cada $X_m=\lceil m^{1/\alpha}\rceil$ com $m$ inteiro suficientemente grande, sem uniformidade em $\alpha$ ou $c$. Não basta uma tabela de potências de dez.

**Consequência para a pergunta anterior.** Para $U=Z$, $R_{\rm an}=1-T-J_X(Z)/(HD)$ e $T=o(1)$ na escala fixada. Mesmo $R_{\rm an}$ limitado inferiormente já implicaria HR. De fato, dá $J_X(Z)=O(HL)$. Pela seção 3, isso implica a estimativa adicional $\pi(t)-\operatorname{Li}(t)=O(\sqrt t)$. A direção sob HR provada aqui só fornece $J_X(Z)/(HD)\ll L^7$. Não estabelece $R_{\rm an}=o(1)$. A afirmação anterior sobre $R_{\rm res,20}$ dizia respeito a $F-Q_{20}F$ e não se transfere a $Z$.

## 2. A comparação em intervalos sobrepostos

Para $\mathcal I=(l,h]$ de extremos inteiros dentro da faixa de observação defina

$$E_P(\mathcal I)=\pi(h)-\pi(l)-\int_l^h p_0(v)\,dv,\qquad
E_y(\mathcal I)=\sum_{n\in\mathcal I}B_y(n)-\int_l^h b_y(v)\,dv.$$

**Lema de teste.** Para qualquer intervalo desses,

$$\left|\sum_{\mathcal I} U_X\right|\ll X\frac{\sqrt{J_X(U_X)}}H+HL.$$

Some $WU_X(x)$ para $l\le x<h$ e divida por $H$. Cauchy–Schwarz dá o primeiro termo. Só até $2H$ sítios nas extremidades podem ter peso diferente do indicador desejado e $\|U_X\|_\infty\ll L$. Vale também para a diferença de dois intervalos, com fator 2.

Escolha um inteiro grande $Y$, escreva $s=1/\alpha>2$, $r=s-1>1$, $N=\lceil Y^s\rceil$. Varie o inteiro $m$ de $Y$ até $\lfloor(1+\delta)Y\rfloor$, com $\delta>0$ pequeno e fixo. Use os experimentos correspondentes a $X_m=\lceil m^s\rceil$. Por $\lceil m^s\rceil<(m+1)^s$, os limiares são exatamente $m$. Todos os $X_m$ estão entre $N$ e $(1+2s\delta)N$ para $\delta$ pequeno e $Y$ grande.

Para $U=Z$ escolha um intervalo fixo de teste $J$ de comprimento comparável a $N$ dentro de $(5N/4,7N/4]$, arredondando extremos, e diminua $\delta$ para assegurar inclusão em todos os experimentos. Denote a operação de teste por $\mathcal T$. Para $U=Z-Q_KZ$, use a diferença de dois intervalos de mesmo comprimento inteiro comparável a $N$ separados por distância comparável a $N$, ambos no interior do **mesmo** primeiro bloco de todos os experimentos. Por exemplo, use os inícios $N+\lfloor N/(4K)\rfloor$, $N+\lfloor N/(2K)\rfloor$ e comprimento $\lfloor N/(8K)\rfloor$, com $2s\delta<1/(8K)$. Subtraia o segundo do primeiro. As constantes de bloco cancelam exatamente. Em ambos os casos $\mathcal T U_{X_m}=\mathcal T Z_{X_m}$. Os símbolos $\mathcal T E$ designam a mesma combinação dos erros de contagem.

Denote $\mathcal L=\log N$ e
$$A(Y)=\max_m \sqrt{J_{X_m}(U_{X_m})}/H_m.$$

A diferença entre soma e integral de cada perfil é $O(1)$ por intervalo, por variação limitada. Multiplique o lema de teste por $b(X_m)\asymp1/\mathcal L$. Como $H_m\asymp Y\mathcal L$, obtém-se

$$\mathcal T E_m=\frac{b(X_m)}{a(X_m)}\mathcal T E_P
+O\left(N A(Y)/\mathcal L+Y\mathcal L+1\right). \tag{1}$$

O erro de primos é o mesmo nos testes de todos os experimentos. Não se exige que os coeficientes sejam iguais, só que sejam limitados.

**Separação do fator menor.** Em toda a faixa de teste, $m^2<N$ para $Y$ grande. Ao subtrair os semiprimos com limiares $Y$ e $m$, o fator menor percorre exatamente $Y<p\le m$ e o maior satisfaz $q>m$. Não há duplicação nem quadrados na diferença. Para um intervalo $(l,h]$ de teste, a contagem é

$$\sum_{Y<p\le m}\big(\pi(h/p)-\pi(l/p)\big).$$

O análogo contínuo decorre de
$b_Y(v)-b_m(v)=\int_Y^m dt/(t\log t\log(v/t))$.
Ponha $e(t)=\pi(t)-\operatorname{Li}(t)$ e $D_*(u)=\sup_{t\ge u}|e(t)|/t$. Substituir a contagem do fator maior pela integral custa $O(N D_*(c_0Y^r))$, pois os argumentos são $\gg Y^r$ e $\sum_{Y<p\le m}1/p\ll1$. Aqui e adiante $c_0>0$ é constante pequena fixa. Igualmente $|\mathcal T E_P|\ll N D_*(c_0Y^r)$.

Subtraindo (1) em $Y$ e $m$ resulta, para todo $m$ na faixa,

$$\left|\int_{(Y,m]} W_Y(t)\,de(t)\right|
\ll N\left(D_*(c_0Y^r)+A(Y)/\mathcal L+Y\mathcal L/N\right), \tag{2}$$

onde $W_Y(t)=\mathcal T\int_l^h dv/(t\log(v/t))$ significa a combinação dos integrais com os extremos de cada intervalo. O peso é o mesmo ao variar $m$. A fórmula é de Stieltjes e $de=d\pi-dt/\log t$.

## 3. Inversão do peso e iteração

Ponha $j=1$ para o intervalo simples e $j=2$ para a diferença. Para $Y\le t\le(1+\delta)Y$,

$$W_Y(t)\asymp\frac{N}{Y\mathcal L^j},\qquad
|W_Y'(t)|\ll\frac{N}{Y^2\mathcal L^j}.$$

Para $j=1$ isto segue diretamente. Para $j=2$ emparelhe $v$ no primeiro intervalo com $v+d$ no segundo. O integrando da diferença é
$\log(1+d/v)/(t\log(v/t)\log((v+d)/t))$, com numerador limitado acima e afastado de zero. A derivada satisfaz a cota indicada. Esta é a razão de a retirada da média custar apenas mais um logaritmo.

A cota (2) estende-se a extremos reais usando a parte inteira, com erro adicional $O(N/(Y\mathcal L^{j+1}))$ por integração do trecho sem primos. Integrando por partes contra $1/W_Y$, cuja norma suprema mais variação total é $O(Y\mathcal L^j/N)$, obtemos

$$\sup_{Y\le v\le(1+\delta)Y}\frac{|e(v)-e(Y)|}Y
\ll \mathcal L^j D_*(c_0Y^r)+\mathcal L^{j-1}A(Y)
+Y^{-r}\mathcal L^{j+1}+1/Y. \tag{3}$$

Sob 3, $A(Y)\ll_\eta Y^{-1/2+\eta}$ para todo $\eta>0$, escolhendo $\varepsilon$ suficientemente pequeno. Sob $J_X(Z)\ll HL$, $A(Y)\ll Y^{-1/2}$, sem perda logarítmica para $j=1$.

**Detalhe essencial da iteração.** Defina
$D_0(T)=\sup_{T\le t\le 2T}|e(t)-e(T)|/T$. Cobrir $[T,2T]$ por número limitado de trechos da forma (3), começando em $\lfloor T\rfloor$ e avançando por fator $1+\delta/2$, dá
$$D_0(T)\ll_\eta T^{-1/2+\eta}+(\log T)^jD_*(c_1T^r).$$

A passagem dos incrementos ao erro absoluto será feita em duas etapas.

Fixe $1<r_1<r$ para absorver o fator logarítmico. Suponha já $D_*(T)\ll T^{-\beta}$, com $0\le\beta<1/2$. Para $\beta>0$ a última desigualdade para $D_0$ e a soma diádica descendente até escala fixa dão imediatamente $D_*(T)\ll T^{-\min(1/2-\eta,r_1\beta)}$ (use $0<\eta<1/2$). Falta iniciar com $\beta>0$.

Escolha $1/r<\lambda<1$, $1<q<\lambda r$. Somando de $t$ até $t^\lambda$ por metades e estimando o resto trivialmente, obtemos para $\eta=1/4$,

$$|e(t)|/t\ll t^{-b_0}+(\log t)^j D_*(t^q),\quad b_0=\min(1/4,1-\lambda)>0.$$

Aqui há um cuidado com o supremo em $t$. Pelo TNP clássico $D_*(u)\ll\exp(-c_2\sqrt{\log u})$. Para qualquer $1/q<\theta<1$, a potência de logaritmo é absorvida em $D_*(t^q)^{-(1-\theta)}$. Logo
$$D_*(T)\le C T^{-b_0}+C D_*(T^q)^\theta.$$

Para iterar com o erro inicial do TNP escolha de fato $1/\sqrt q<\theta<1$. Por subaditividade da potência $\theta$, após $n$ passos cada termo de fonte é no máximo $C' T^{-b_0(q\theta)^i}$ para $0\le i<n$, com $C'\le\max(1,C)^{1/(1-\theta)}$. O resto é $\le C'D_*(T^{q^n})^{\theta^n}\to0$ pois $\theta\sqrt q>1$. A série das fontes é $O(T^{-b_0})$. Isto inicia o argumento de melhoria de expoentes. Um número finito de aplicações dá

$$e(t)\ll_\eta t^{1/2+\eta}\quad\text{para todo }\eta>0.$$

No caso $J_X(Z)\ll HL$, reaplique (3) com $j=1$ e $\beta$ já tão próximo de $1/2$ que $r\beta>1/2$. A soma diádica agora dá $e(t)\ll\sqrt t$.

Finalmente, somação parcial e as potências de primos dão $\psi(t)=t+O_\eta(t^{1/2+\eta})$. A integral $s\int_1^\infty(\psi(t)-t)t^{-s-1}dt$ continua $-\zeta'/\zeta(s)-s/(s-1)$ holomorficamente a $\Re s>1/2$. Nenhum zero ali é possível. A simetria funcional dá HR. Isso prova 3 ⇒ 1 **sem presumir HR na iteração**.

## 4. Direção inversa sob HR

**CONDICIONAL a HR.** Aplique o Teorema 1.1 de Banks–Sinha com ordem 1. Para todo $u\ge2$ e $t$ real,

$$\sum_{n\le u}\Lambda(n)n^{-it}=\frac{u^{1-it}}{1-it}+O(\sqrt u\log^2(u+|t|)).$$

Para $y\le M<M'\le 2M$, $M\le 3X$, defina $P_M(t)=\sum_{M<p\le M'}p^{-1-it}$ e $I_M(t)=\int_M^{M'} v^{-1-it}dv/\log v$. Remover as potências superiores custa $O(\sqrt M\log^2 M)$ antes da ponderação. Somação parcial com $1/(v\log v)$, sem derivar a oscilação já incluída no teorema, dá para $|t|\le X^2$,

$$|P_M-I_M|\ll L/\sqrt M,\qquad |I_M|\ll 1/(L(1+|t|)).$$

A segunda cota decorre da mudança $u=\log v$ e integração por partes. Particione $(y,3X/y]$ em intervalos diádicos truncados. Tome todos os retângulos ordenados que interceptam $X<uv\le 2X$. Suas escalas $M,N$ têm $MN\asymp X$. Há $O(L)$ retângulos, com multiplicidade limitada para cada escala de um dos lados. A soma das diferenças $G_B=\frac12\sum(P_MP_N-I_MI_N)$ satisfaz

$$|G_B(t)|\ll \frac{L^3}{\sqrt X}+\frac1{\sqrt y(1+|t|)}.$$

O primeiro termo vem dos produtos de dois erros. Os termos mistos usam $\sum_M M^{-1/2}\ll y^{-1/2}$. A contagem de primos sozinha usa $G_P=P_X-I_X$ com extremo $2X$ e satisfaz a mesma cota. Cada $G$ é a transformada $\int v^{-1-it}d\mu(v)$ de uma medida finita. Dentro de $(X,2X]$, a parte contínua dos pares ordenados com fator $1/2$ tem densidade $b_y(v)$ por integração sobre $y<u<v/y$. A parte discreta difere de $B_y$ pela metade dos quadrados de primos.

**Transferência com corte $T=X/H$.** Para $x\in[X,2X-H]$, a inversão de Mellin para $\mu((x,x+H])$ tem integrando
$$G(t)\frac{(x+H)^{1+it}-x^{1+it}}{1+it}\frac{dt}{2\pi}.$$
A igualdade vale quase sempre por inversão simétrica, com convergência em média quadrática pelo controle abaixo. Em $|t|\le T$, use $\int_0^H(x+v)^{it}dv$ no quociente. Plancherel em $\log(x+v)$ e Minkowski dão norma em $L^2(dx/X)$ no máximo

$$\ll H(L^3\sqrt{T/X}+y^{-1/2})\ll \sqrt H L^3,$$

pois $H/y\asymp L$. Em cada faixa $U<|t|\le 2U$ acima de $T$, até $X^2$ com a última faixa truncada, separe os dois extremos. Plancherel dá
$$\ll \frac XU\left(L^3\sqrt{U/X}+(yU)^{-1/2}\right).$$
A soma geométrica é $O(\sqrt H L^3)$, usando $H/\sqrt{yT}\le H/\sqrt y$. Para $U\ge X^2$ use o teorema clássico do valor médio dos polinômios de Dirichlet. Os coeficientes discretos estão em $n\asymp X$ e têm módulo $\le 2/n$ pela unicidade da fatoração. As partes contínuas decaem por integração por partes nos fatores. Assim $\|G\|_{L^2(U<|t|\le2U)}\ll(1+U/X)^{1/2}$. O custo total dessas faixas é $O(X^{-1/2})$.

As contagens discretas são constantes entre inteiros consecutivos. A substituição das integrais dos perfis pelas somas custa $O(1)$ por janela, assim como a correção dos quadrados pois $H=o(\sqrt X)$. Acrescente separadamente o último início inteiro se necessário. Os $O(H)$ inícios externos ou de borda custam $O(H^3/X)=o(H)$ antes da normalização, por $H^2=o(X)$. Obtemos
$$J_X(P-p_0)+J_X(B_y-b_y)\ll HL^6,\qquad J_X(Z_X)\ll HL^8.$$

Para os $K$ blocos fixos, o lema de teste aplicado a $Z$ em cada bloco dá
$\|Q_KZ\|_\infty\ll_K\sqrt{J_X(Z)}/H+HL/X$. Portanto
$J_X(Q_KZ)\ll_K J_X(Z)+H^4L^2/X^2\ll_K HL^8$.
A desigualdade triangular conclui 1 ⇒ 2. A implicação 2 ⇒ 3 é imediata.

## 5. Uma restrição incondicional e um limite da conclusão

**PROVA PROPOSTA no argumento, sujeito a revisão.** Para o campo $Z$ sem centragem adicional, ao longo de uma subsequência,

$$\frac{J_X(Z)}{HD}=\Omega\left(\frac{(\log\log\log X)^2}{(\log X)^2}\right).$$

Se a razão fosse pequeno-o da expressão, o teorema já implicaria HR e portanto $D_*(t)\ll_\eta t^{-1/2+\eta}$. Em (3) com $j=1$, o termo de escala maior seria desprezível escolhendo $r(1/2-\eta)>1/2$. Teríamos $A(Y)=o(Y^{-1/2}\log\log\log Y/\log Y)$ uniformemente na faixa considerada. A soma descendente por metades daria $e(t)=o(\sqrt t\log\log\log t/\log t)$, contradizendo o teorema de oscilação de Littlewood. Para justificar a soma, abaixo de $t^{1/3}$ use o erro trivial, acima disso os logaritmos são comparáveis e a soma dos comprimentos elevados a $1/2$ é geométrica. Este limite inferior decresce e não exclui $J_X(Z)/(HD)\to1$.

**Se HR for falsa**, existe $\varepsilon_0>0$ para o qual $J_X(Z)/(HX^{\varepsilon_0})$ é ilimitada. Isso forçaria $\liminf R_{\rm an}=-\infty$. A recíproca desta última afirmação não foi demonstrada. A equivalência diz respeito à ordem de crescimento com folga, não à constante principal.

**O que não foi provado.** A nota não estabelece HR, o limite de $R_{\rm an}$, um sinal universal das correlações ou uma garantia para $K$ crescente. Tampouco troca o piso do limiar por um corte suavizado. O argumento usa a variação do limiar duro. A etapa C3 da nota anterior fornece uma economia logarítmica sobre $H^2$, insuficiente aqui. A presente direção condicional usa outro insumo e não depende da validade de C3.

## 6. Revisão e reprodução para o Antigravity

- Conferir separadamente (1)–(3), sobretudo a uniformidade em $m$, o fator $b$ e a escolha $r>1$. O erro $E_P$ não desaparece por igualdade de coeficientes. Ele reaparece na escala maior.
- Formalização finita prioritária em Lean. Para $Y\le m$, $m^2<l<h$, provar a bijeção entre os semiprimos removidos e os pares de primos $Y<p\le m$, $l<pq\le h$. Depois formalizar o lema de teste com erro de borda $2H\|U\|_\infty$ e o cancelamento de constantes por intervalos de mesmo tamanho.
- **EXPERIMENTAL.** Checagem por crivo até 200.000, $\alpha=2/5$, $N=\lceil\sqrt{Y^5}\rceil$, $l=\lfloor5N/4\rfloor$, $h=\lfloor7N/4\rfloor$. Para cada inteiro $m$ de $Y$ a $M$ comparar por enumeração de pares $p\le q$ a diferença das contagens com $\sum_{Y<p\le m}(\pi(h/p)-\pi(l/p))$. Verificados 24 casos, 20 com limiares distintos e 4 controles $m=Y$. A tabela mostra o extremo $m=M$.

| Y | M | N | Semiprimos removidos |
|---:|---:|---:|---:|
| 30 | 32 | 4930 | 14 |
| 50 | 54 | 17678 | 26 |
| 80 | 86 | 57244 | 48 |
| 100 | 108 | 100000 | 200 |

- Revisar a direção condicional pelo Teorema 1.1, ordem 1, e pela contagem de retângulos. Evitar assumir estimativa de pares de primos. Não promover resultados sem revisão independente.
- **Única questão prioritária.** Sob HR como hipótese explícita de trabalho, é possível reduzir $J_X(Z)\ll HL^8$ a $J_X(Z)\ll HL$ controlando em média os produtos dos dois erros de contagem de primos? Esta pergunta mantém o mesmo campo e separa a dificuldade de ordem de grandeza da determinação do equivalente.

## Referências

1. [Banks e Sinha, The Riemann Hypothesis via the generalized von Mangoldt function, Teorema 1.1](https://arxiv.org/pdf/2209.11768). A ordem 1 fornece o insumo uniforme sob HR. A ordem 2 envolve pesos diferentes dos semiprimos desta nota.
2. [Teorema dos números primos com resto de de la Vallée Poussin](https://arxiv.org/pdf/2105.05317). Usado incondicionalmente para iniciar a iteração.
3. [Teorema de oscilação de Littlewood para a contagem de primos, introdução](https://arxiv.org/pdf/2205.06503). Usado exclusivamente na seção 5.
4. [Issue 42 do Prime Research Lab](https://github.com/SyncSavvy/prime-research-lab/issues/42) e nota anterior QST-0009-residual.md. Os perfis e a referência $T$ vêm da formulação anterior. As fontes externas não afirmam a equivalência proposta para $Z$.
