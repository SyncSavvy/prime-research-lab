> **Pendente de revisão independente.** Nota de trabalho de QST-0009. Para a questão prioritária atual, consultar [fator comum](fator-comum.md). Os próximos passos abaixo identificam a etapa histórica de cada argumento.

# QST-0009 · O que os números anteriores revelam sobre o próximo primo?

**Prime Research Lab · INV-0010 · Mateus Nunes · 15/12/2026**
Nota para revisão independente. Provas propostas, sem reivindicação de originalidade e sem promoção de resultado. A seção 5 audita a nota QST-0009-transferencia.md.

## 1. O que falta na ortogonalidade

Se $m=n+1\ge2$, então $\langle\Phi(n),\Phi(m)\rangle=0$ por coprimalidade. Isso ocorre também nas transições para compostos. A configuração sem nomes dos eixos $(2,1)$ dá tanto $12=2^2\cdot3\to13$ como $20=2^2\cdot5\to21$. Já o vetor completo com nomes determina $n$ pelo produto e permite calcular $m$.

A regra exata para o surgimento de um novo eixo é

$$m\text{ primo}\iff n\not\equiv -1\pmod p\quad\text{para todo primo }p\le\sqrt m.$$

Com efeito, o primeiro fator de um composto é no máximo sua raiz. Os eixos ocupados em $n$ já ficam excluídos como divisores de $m$. Para cada eixo desocupado, porém, falta saber se o resíduo é $-1$. Por exemplo, $12$ e $20$ têm ambos $v_7=0$, mas apenas $20$ chega ao resíduo $-1$ módulo 7. Neste exemplo quem já certifica a composição de 21 abaixo da raiz é 3. A distinção entre ocupação e resíduo é essencial.

Para uma família fixa $d\mid n$, o teorema dos números primos em progressões dá uma informação positiva. Entre $m\in(X,2X]$ primos, a proporção com $d\mid m-1$ tende a $1/\varphi(d)$, contra $1/d$ entre inteiros. O enriquecimento é $d/\varphi(d)$. Mas entre os semiprimos da questão a proporção também tende a $1/\varphi(d)$, como se prova abaixo. A vantagem é compartilhada.

## 2. Um limite para qualquer regra de classificação dos dois grupos

Sejam $X$ inteiro grande, $L=\log X$, $1/3<\alpha<1/2$ fixo, $y=\lfloor X^\alpha\rfloor$. Em $I=(X,2X]\cap\mathbb Z$, sejam $P$ os primos e $B$ os produtos de dois primos $>y$, quadrados contados uma vez. Fixe $h\ge1$ inteiro, independente de $X$, e observe apenas

$$V(m)=\big(v_p(m-j)\big)_{1\le j\le h,\ p\le z},\qquad
2\le z\le\exp\left(\frac L{(\log L)^2}\right).$$

**Teorema proposto · prova incondicional abaixo.** Se $\mu_P,\mu_B$ são as leis de $V$ sorteando $m$ uniformemente em cada grupo, então para todo $A>0$ fixo

$$d_{\rm TV}(\mu_P,\mu_B)=\frac12\sum_v|\mu_P(v)-\mu_B(v)|
\ll_{\alpha,h,A} L^{-A}.$$

O limite é uniforme no corte indicado. Com chances iniciais iguais, o acerto ótimo é $(1+d_{\rm TV})/2$, pois em cada padrão se escolhe o grupo de maior massa. A regra pode depender de $X$ e combinar todos os eixos observados arbitrariamente. Não recebe a posição absoluta $m$, os resíduos completos nem os fatores acima de $z$. A conclusão é em média, não ponto a ponto. Em particular uma classe de probabilidade tendendo a zero pode ainda determinar a resposta.

### 2.1. Distribuição nas progressões

Ponha $D=X^{1/5}$ e $\delta_C(q)=\max_{(a,q)=1}|\Pr_{m\in C}(m\equiv a\bmod q)-1/\varphi(q)|$ para $C=P,B$. Para todo $R>0$,

$$\sum_{q\le D}\delta_C(q)\ll_{\alpha,R} L^{-R}.\tag{1}$$

Para $P$ isso é Bombieri–Vinogradov, subtraindo extremos, incluindo o módulo 1 para trocar o termo integral pela massa observada e usando $|P|\asymp X/L$. Para $B$, fixe o menor fator primo $y<p\le\sqrt{2X}$. O maior fator primo $r$ percorre
$\max(p-1,X/p)<r\le2X/p$. Como $p>D$, a classe é $r\equiv ap^{-1}\pmod q$. Use Bombieri–Vinogradov na forma com máximo sobre os extremos até $T_p=2X/p\gg\sqrt X$. Para qualquer potência fixa $C_0$, $D\le\sqrt{T_p}/\log^{C_0}T_p$ para $X$ grande. A soma de erros antes da normalização é $\ll_R\sum_p T_p L^{-R-4}\ll X L^{-R-3}$, mesmo somando reciprocais de todos os inteiros até $\sqrt{2X}$. O termo integral comum troca-se pela massa real via o erro de módulo 1 multiplicado por $\sum_{q\le D}1/\varphi(q)\ll L^2$ (basta $q/\varphi(q)\le\tau(q)$). Finalmente $|B|\sim X\log((1-\alpha)/\alpha)/L$ por TNP e somação parcial. Isto dá (1). Nenhuma classe não coprima recebe massa, pois os fatores excedem $D$.

Para cada inteiro fixo $k\ge0$ a mesma cota vale com peso $\tau(q)^k$. De fato $\delta_C(q)\ll L\tau(q)/q$ pela contagem de todos os inteiros na classe e pelas massas dos grupos. Por Cauchy–Schwarz,

$$\left(\sum_{q\le D}\tau(q)^k\delta_C(q)\right)^2
\le\left(\sum_{q\le D}\delta_C(q)\right)
\left(\sum_{q\le D}\tau(q)^{2k}\delta_C(q)\right).$$

O segundo fator é polilogarítmico. Usamos $\sum_{n\le x}\tau(n)^b/n\ll_b(\log(2x))^{O_b(1)}$ para $b$ fixo, por produto de Euler com fatores $1+2^b/p+O_b(p^{-2})$. O mesmo argumento, somando divisores ou usando $n\le x$, dá $\sum_{n\le x}\tau(n)^b\ll_b x(\log(2x))^{O_b(1)}$. A potência de economia em (1) é arbitrária.

### 2.2. Inversão simultânea, inclusive potências repetidas

Escreva $S_z(u)=\prod_{p\le z}p^{v_p(u)}$. O histórico é equivalente à tupla $s_j=S_z(m-j)$. Para qualquer função $|f|\le1$ nas tuplas, inversão de Möbius em cada coordenada dá

$$ f(\mathbf s)=\sum_{d_j\mid s_j\ \forall j}g(\mathbf d),\qquad
g(\mathbf d)=\sum_{e_j\mid d_j\ \forall j}f(\mathbf e)\prod_j\mu(d_j/e_j).$$

Temos $|g(\mathbf d)|\le\prod_j\tau(d_j)$. Para $q=\operatorname{mmc}(d_1,\ldots,d_h)\le D$ há no máximo $\tau(q)^h$ tuplas, cada uma com peso no máximo $\tau(q)^h$. Como os $d_j$ são $z$-lisos, o evento é $m\equiv j\bmod d_j$ para todo $j$. Pelo teorema chinês dos restos generalizado é vazio ou uma classe módulo $q$, mesmo com fatores compartilhados. Se não for coprima ambos os grupos têm massa zero. Assim a diferença de esperanças truncadas é limitada por $\sum_{q\le D}\tau(q)^{2h}(\delta_P(q)+\delta_B(q))\ll_A L^{-A}$.

### 2.3. A cauda que poderia invalidar a prova

Se algum termo tem $q>D$, então $s_j>D^{1/h}$ para algum $j$. A soma dos módulos dos termos para cada $m$ é no máximo $G(m)=\prod_j\tau(m-j)^2$, pois $\sum_{d\mid s}\tau(d)\le\tau(s)^2$. Por Hölder nos $h$ fatores e as estimativas de momentos da seção 2.1, $\mathbb E_C G^2\ll_h L^{O_h(1)}$ usando $|C|\gg_\alpha X/L$ e majorando por todos os inteiros.

Para $U=D^{1/h}$ há no máximo $2X/d$ inteiros positivos até $2X$ divisíveis por $d$. Logo

$$\Pr_C(S_z(m-j)>U)\ll_\alpha L\sum_{\substack{d>U\\p\mid d\Rightarrow p\le z}}\frac1d
\le L\,O_\alpha(1)\,U^{-\sigma}\prod_{p\le z}(1-p^{-1+\sigma})^{-1},$$

onde $\sigma=1/(4\log(2z))$. Como $p^\sigma\le e^{1/4}$, o produto é $\ll(\log(2z))^{O(1)}$ por Mertens e a convergência da soma dos termos quadráticos. E $\sigma\log U\gg_h(\log L)^2$. Portanto a probabilidade é menor que qualquer potência inversa de $L$. União nos $h$ índices e Cauchy–Schwarz com $G$ controlam o resto uniformemente em $f$. O supremo sobre eventos prova o teorema.

### 2.4. Consequência para o campo da QST-0009

Para $F=1_P/a-1_B/b$, $a=|P|/X$, $b=|B|/X$, segue
$$\sup_{|f|\le1}\left|X^{-1}\sum_{m\in I} F(m)f(V(m))\right|=2d_{\rm TV}\ll_A L^{-A}.$$

Também vale a cota para $Z=F-g_X$, com $g_X=p_0/a-b_y/b$ da nota de transferência. Eis o detalhe. O TNP com resto clássico dá $X^{-1}\sum_I g_X=O_A(L^{-A})$ por substituição de cada medida prima pela integral, inclusive na contagem dupla, como na seção C2 da nota residual. Para a soma ponderada por $f$, a cauda acima continua desprezível entre todos os inteiros pois $g_X$ é uniformemente limitado. Para a parte truncada, em qualquer classe módulo $q$, a soma de $g_X$ difere de $q^{-1}\sum_I g_X$ por $O(\|g_X\|_\infty+\operatorname{Var}_I g_X)=O_\alpha(1)$ por somação parcial. Agora entram inclusive classes não coprimas. O erro agregado dividido por $X$ é $\ll X^{-1}\sum_{q\le D}\tau(q)^{2h}\ll X^{-4/5} L^{O_h(1)}$, e o termo de média ganha apenas $\sum_{q\le D}\tau(q)^{2h}/q\ll L^{O_h(1)}$. Isto conclui.

Essa estimativa não controla $J_X(Z)$. Os deslocamentos da janela crescem com $X$ e o valor completo $Z(m-j)$ não é função apenas das valorações até $z$.

## 3. Tentativas de refutação e checagens

**Contraexemplo exato à previsão determinística.** Para $X=1000$, $\alpha=2/5$, $y=15$ e $z=7$,

| Distância j | Antes de 1033 | Antes de 1273 | Vetor comum nos eixos 2, 3, 5, 7 |
|---:|---:|---:|---|
| 1 | 1032 | 1272 | (3,1,0,0) |
| 2 | 1031 | 1271 | (0,0,0,0) |
| 3 | 1030 | 1270 | (1,0,1,0) |

O primeiro sucessor é primo e o segundo é $19\cdot67$. O exemplo refuta determinação exata nesses parâmetros. A perda de vantagem estatística assintótica requer a prova da seção 2.

**Experimental.** Reconto por crivo até $2X$, enumerando $p\le q$ uma vez. Para cada grupo conte ocorrências de cada tupla $s_j$, divida pelo tamanho do próprio grupo e some metade das diferenças absolutas. Corte $z=7$, $\alpha=2/5$.

| X | y | Primos | Semiprimos | TV para 1 antecessor | TV para 3 |
|---:|---:|---:|---:|---:|---:|
| 1.000 | 15 | 135 | 59 | 0,384809 | 0,903704 |
| 100.000 | 100 | 8.392 | 3.687 | 0,074175 | 0,333507 |
| 1.000.000 | 251 | 70.435 | 30.290 | 0,028758 | 0,140763 |

São distâncias nas populações finitas completas. Um classificador que memoriza padrões raros pode aproveitar a escassez de repetições. Os números não estimam desempenho em outra faixa. O limite da seção 2 não fornece taxa numérica efetiva para esses tamanhos.

## 4. Onde a tese de insuficiência deixa de valer

Se o histórico contém os últimos $p$ números, $p\mid m$ equivale a $p\mid m-p$. Assim $h=z=\lfloor\sqrt m\rfloor$ basta para certificar a primalidade de $m$ com o histórico, por divisão até a raiz. Isso não contradiz o teorema, que exige $h$ fixo e $z=X^{o(1)}$ na faixa explícita da seção 2. Outra maneira de escapar é entregar resíduos completos de $m-1$ módulo todos os primos até $z$. Quando o produto desses primos excede $X$, os resíduos identificam a posição em $I$ pelo CRT. As valorações sem os resíduos não oferecem essa informação diretamente.

Para $m\in P\cup B$, um teste exato com o próprio candidato é encontrar um divisor primo entre $y$ e $\sqrt m$. Nenhuma prova acima determina se a observação **do antecessor** até um corte de potência fixa já oferece vantagem não desprezível. A barreira da prova é que a probabilidade de parte lisa grande pode deixar de ser pequena e os módulos mínimos comuns podem exceder o alcance da estimativa de progressões.

## 5. Auditoria adversarial da equivalência proposta

**Resultado da revisão interna.** Encontrei uma omissão no texto e uma hipótese de uniformidade que pode ser enfraquecida. Não encontrei contradição nos dois sentidos da equivalência. Esta é uma segunda derivação pelo mesmo assistente, sem revisão independente.

**Correção.** Na seção 3 de QST-0009-transferencia.md aparece $r_1\beta$ sem definir $r_1$. Deve-se fixar $1<r_1<r=1/\alpha-1$. A margem $r-r_1$ absorve $(\log T)^j$ para cada $\beta>0$. Abaixo há uma substituição que dispensa $r_1$ e toda a melhoria por etapas.

**Prova alternativa da iteração.** Escreva $e(t)=\pi(t)-\operatorname{Li}(t)$, $D_*(T)=\sup_{t\ge T}|e(t)|/t$ e $D_0(T)=\sup_{T\le t\le2T}|e(t)-e(T)|/T$. A desigualdade (3) da nota leva para cada $0<a<1/2$ a

$$D_0(T)\le C_a[T^{-a}+(\log T)^j D_*(c_1 T^r)],\qquad j=1,2.$$

Para $j=1$ e a premissa mais forte $J_X(Z)\ll H\log X$, admite também $a=1/2$. Escolha $1<q<r$ e $b>0$ tão pequeno que o TNP clássico dê $D_*(T)\le C\exp(-b\sqrt{\log T})$. Para cada $R>2$ introduza o peso

$$w_R(t)=\begin{cases}t^a,&t\le R,\\
R^a\exp\{b(\sqrt{\log t}-\sqrt{\log R})\},&t>R.\end{cases}$$

Tome $R$ suficientemente grande para que a inclinação de $\log w_R$ em $\log t$ esteja entre 0 e $a$. Então $M_R=\sup_{t\ge2} w_R(t)|e(t)|/t$ é finito pelo TNP, sem controle uniforme inicialmente. Para $T$ grande e $R$ grande, toda a inclinação entre $T$ e $T^q$ é pelo menos $b/(2\sqrt{\log t})$ na variável $\log t$. Logo

$$w_R(T)/w_R(c_1T^r)\le\exp[-b(\sqrt q-1)\sqrt{\log T}].$$

Temos portanto $w_R(T)D_0(T)\le C_a+\varepsilon M_R$ para $T\ge T_0(\varepsilon)$, uniformemente em $R$. Para cada $t\ge 2T_0$, telescopar $e(t)$ nos pontos $t,t/2,t/4,\ldots$ até entrar em $[T_0,2T_0)$. O incremento com extremo inferior $T=t/2^i$ custa, depois de multiplicar por $w_R(t)/t$, no máximo $2^{-i(1-a)}(C_a+\varepsilon M_R)$, pois $w_R(t)/w_R(T)\le(t/T)^a$. O trecho final é limitado independentemente de $R$ por $w_R(t)\le t^a$. Assim $M_R\le C_{a,T_0}+\varepsilon M_R\sum_{i\ge1}2^{-i(1-a)}$. Escolha $\varepsilon$ pequeno, absorva e faça $R\to\infty$. Resulta $e(t)\ll_a t^{1-a}$. Esta prova evita inferir uma economia de potência diretamente do TNP.

**Testes dos pontos frágeis.**

- A extração em limiares distintos requer um intervalo comum de tamanho comparável a $N$ e o mesmo peso ao variar $m$. Os cortes propostos satisfazem isso para $K$ fixo. O fator $b(X_m)/a(X_m)$ varia e o custo remanescente é pago em $D_*(c_0Y^r)$.
- A afirmação de que a direção difícil precisa literalmente de todos os $X$ é excessiva. A prova usa somente a subsequência $X_m=\lceil m^{1/\alpha}\rceil$ para **todo inteiro** $m$ grande. Assim a cota nessa subsequência já basta. Uma tabela esparsa de potências de dez não a fornece. O enunciado com todos os $X$ continua válido se a prova estiver correta.
- Ao retirar constantes por bloco exige-se diferença entre dois intervalos de mesmo comprimento dentro de um bloco comum. O peso resultante perde um logaritmo, preserva o sinal e não se anula, pois a razão entre o deslocamento dos intervalos e a posição é limitada inferiormente. Nada disso justifica $K$ crescente sem novos custos.
- Na direção sob HR o Teorema 1.1 de Banks–Sinha, ordem 1, fornece o erro uniforme em frequência com logaritmo ao quadrado. A multiplicidade limitada dos retângulos decorre de $X/4\le MN\le2X$ para as escalas inferiores. Para cada $M$ há apenas um número limitado de $N$ diádicos nessa faixa. O custo dos dois erros somados sobre escalas continua $O(L^3/\sqrt X)$ no integrando. Na passagem às janelas, os termos contínuos sobre retângulos que transbordam $I$ só coincidem com o perfil dentro de $I$. A separação das janelas de borda é indispensável e está presente.
- O teste da seção 2 é incondicional. Ele não fornece a cota de energia com perdas subpolinomiais da equivalência. O limite de informação do histórico e a transferência de energia têm hipóteses diferentes.

## 6. Revisão para o Antigravity

Primeiro, verificar a carga $\tau(q)^{2h}$, a cauda de módulos grandes e a classe não coprima. Formalizar a identidade de divisibilidade $p\mid m\iff p\mid m-p$ para $p\le m$, a inversão finita por coordenadas e a fórmula do acerto ótimo. Na nota anterior, conferir a prova por peso truncado da seção 5 de forma independente e registrar a correção de $r_1$ antes de qualquer promoção. O teste da fatia de semiprimos da sessão anterior contou 24 comparações, 20 com limiares distintos e 4 controles.

**Questão única.** Para $h=1$ e $z=y=\lfloor X^\alpha\rfloor$, a distância total entre as leis das valorações de $m-1$ nos dois grupos tende a zero? É o próprio limiar do crivo. O teorema desta nota não alcança esse corte.

### Referências e delimitação

- [Kevin Ford, Poisson approximation of prime divisors of shifted primes, Teorema 1](https://www.ford126.web.illinois.edu/wwwpapers/Kubiliusshift.pdf). Antecedente para uma translação de primos e o modelo de Kubilius. O teorema de Ford inclui a hipótese de distribuição indicada no artigo. A prova aqui compara diretamente dois grupos para histórico finito e usa uma faixa mais restrita de cortes.
- [R. C. Vaughan, The Bombieri–Vinogradov theorem](https://personal.science.psu.edu/rcv4/Bombieri.pdf). Versão com máximo em classes reduzidas e extremos, e passagem às contagens de primos.
- [Banks e Sinha, The Riemann Hypothesis via the generalized von Mangoldt function, Teorema 1.1](https://arxiv.org/pdf/2209.11768). Usado somente na auditoria condicional.
- [Prime Research Lab, Issue 42](https://github.com/SyncSavvy/prime-research-lab/issues/42). Notas anteriores QST-0009-residual.md e QST-0009-transferencia.md. As referências externas não certificam os argumentos desta nota.
