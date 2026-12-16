# QST-0009 · Pares de semiprimos com um fator comum

**SES-0032 · INV-0010 · Prova proposta para revisão independente.** Sem hipótese de Riemann ou conjectura de pares. Sem alegação de originalidade. O objeto abaixo é uma parcela da energia real. Não é a predição HL nem o residual completo.

## Resultado

Fixe $1/3<\alpha<1/2$, $L=\log X$, $y=\lfloor X^\alpha\rfloor$, $k=\log((1-\alpha)/\alpha)$. Em $I=(X,2X]$, $P$ indica primos e $B$ produtos de dois primos maiores que $y$, quadrados uma vez. Com massas por unidade $a,b$, seja $D=1/a+1/b$. Usamos $a\sim1/L$, $b\sim k/L$ pelo TNP aplicado à soma sobre pares ordenados, conforme [perfil, seção C2](QST-0009-residual.md). Ponha $w(t)=(1-|t|)_+$.

Isole na expansão de $J(P/a-B/b)/(HD)$ a parcela fora da diagonal com dois semiprimos distintos que compartilham fator, contando ambas as ordens,

$$S_\cap=\frac{1}{Xb^2D}\sum_{\substack{u,v\in I,\ u\ne v\\(u,v)>1}}
 B(u)B(v)w((u-v)/H).$$

1. Para $H\sim cyL$, todo $c>0$ fixo, $S_\cap\asymp_{\alpha,c}1/L$.
2. Para $H=\lfloor X^\theta\rfloor$, $\alpha<\theta<1$ fixo, $S_\cap\asymp_{\alpha,\theta} H/(yL^2)$.
3. Se ainda $\theta>\alpha+(1-\alpha)/6$, vale o equivalente

$$S_\cap\sim\frac{H}{\alpha k(1+k)(1-\alpha)^2 y L^2}.$$

## Contagem exata e limite superior

Dois semiprimos distintos têm no máximo um primo em comum, inclusive se um deles é quadrado. Para cada primo $y<p\le 2X/y$ defina $N=X/p$, $h=H/p$, $\mathcal Q_p=\{q\text{ primo}:q>y,\ N<q\le2N\}$. Logo

$$Xb^2D S_\cap=\sum_p U_p,\qquad U_p=\sum_{q\ne r\in\mathcal Q_p} w((q-r)/h).$$

O índice $p$ pode ser o maior fator. Para $H<2\sqrt X$ ele não pode exceder $\sqrt X$ pois $|q-r|\ge2$ para $y\ge2$. Esse argumento não autoriza eliminar tal canal em amostras com $H>2\sqrt X$. O simples evento $p\mid(u-v)$ não basta para garantir $p\mid u$.

Uniformemente $N\ge y/2$, $\log N\asymp_\alpha L$, $h=o(N)$. Temos $U_p\ll N h/L^2$. De fato, para $h\le2$ não há pares. Para cada diferença par $0<d<h$, o crivo superior de dimensão dois dá

$$\#\{N<q\le2N:q,q+d\text{ primos}\}
\ll\frac{N}{\log^2 N}\prod_{\ell\mid d,\ \ell>2}\frac{\ell-1}{\ell-2}.$$

Para explicitar a uniformidade, use a desigualdade do grande crivo para um conjunto que evita $\nu_\ell$ classes módulo cada primo $\ell\le R=N^{1/4}$, com $\nu_\ell=1$ se $\ell\mid d$, 2 caso contrário. O denominador é $\sum_{s\le R}\mu^2(s)\prod_{\ell\mid s}\nu_\ell/(\ell-\nu_\ell)$ e o numerador é $O(N+R^2)$. Restrinja os primos a $\ell\le R^{1/10}$. No produto de Euler expandido a média ponderada de $\log s$ é $\sum \nu_\ell\log\ell/\ell\le(1/5+o(1))\log R$ por Mertens. Assim pelo menos metade do produto permanece em $s\le R$. O produto é $\gg\log^2 R$ vezes o inverso do fator de correção exibido, por Mertens. A soma dos fatores de correção até $h$ é $O(h)$, expandindo por divisores e usando $\prod_{\ell>2}(1+1/(\ell(\ell-2)))<\infty$.

Como $b^2D\sim k(1+k)/L$, a contribuição de $p>Ay$ para qualquer $A\ge1$ fixo é

$$\ll_\alpha\frac H L\sum_{p>Ay}p^{-2}\ll_\alpha\frac H{AyL^2}.$$

## Limite inferior na escala crítica

Restrinja a $y<p\le2y$. Então $N>y$ eventualmente e $h\ge cL/3$. Escolha $\eta>0$ fixo suficientemente pequeno para o Teorema 2 de Goldston, Pintz e Yıldırım e $\eta<c/10$. A fórmula (3.26) garante $\gg_\eta N/\log N$ primos em $(N,2N]$ com lacuna seguinte no máximo $\eta\log N$. A versão com $N$ real segue arredondando para baixo, removendo no máximo dois extremos. No máximo um par atravessa $2N$. Cada par retido pesa pelo menos $1/2$. Portanto $U_p\gg_c N/L$. Como $\sum_{y<p\le2y}1/p\sim(\log 2)/(\alpha L)$, segue $S_\cap\gg_{\alpha,c}1/L$. Não se usou uma estimativa para deslocamento fixo.

## Potências e equivalente

Na mesma faixa de primos, se $\theta>\alpha$, $h/\log N\to\infty$. Ponha $C_p(x)=\#(\mathcal Q_p\cap(x,x+h])$. Pela sobreposição real de intervalos,

$$U_p+\#\mathcal Q_p=h^{-1}\int_{\mathbb R} C_p(x)^2\,dx.$$

A integral de $C_p$ é $h\#\mathcal Q_p$, e seu suporte tem comprimento no máximo $N+h$. Cauchy–Schwarz e o TNP dão $U_p\ge(1-o(1))Nh/\log^2 N$, pois a diagonal é desprezível. Somar em $y<p\le2y$ prova 2.

Para 3, fixe $A>1$ e $y<p\le Ay$. A margem estrita no expoente assegura $h\ge(2N)^{1/6}\log^B(2N)$ para todo $B$ fixo e $X$ suficientemente grande. O Lema 7 de Languasco–Zaccagnini (Saffari–Vaughan) aplicado à função de Chebyshev $\vartheta$ em $[N,2N]$ fornece erro quadrático integrado $o(Nh^2)$ para $\vartheta(x+h)-\vartheta(x)-h$. No interior todos os pesos primos são $\log N+O(1)$, o que dá $\int_N^{2N-h} C_p^2\sim Nh^2/\log^2 N$. As duas bordas custam $O(h^3)=o(Nh^2/\log^2 N)$ pois $h/N=H/X$. Assim $U_p\sim Nh/\log^2 N$ uniformemente. Agora $\log N\sim(1-\alpha)L$ e $\sum_{y<p\le Ay}p^{-2}\sim (1-1/A)/(y\log y)$ por somação parcial. Aplicar a cota de cauda e depois deixar $A\to\infty$ conclui.

## O cancelamento que falta medir ou provar

Para o campo aditivo $Z=F-m$, $F=P/a-B/b$ e $m$ o perfil completo da nota residual, defina $R_Z=J(Z)/(HD)$, e $C_Z(d)=X^{-1}\sum Z(n)Z(n+d)$ com extensão por zero. Ponha

$$E_{\rm resto}=\frac{2}{D}\sum_{1\le d<H}(1-d/H) C_Z(d)-S_\cap.$$

Isso retira **apenas** os produtos brutos $B(u)B(v)/b^2$ com fator comum. Todos os termos cruzados do perfil ficam no resto. Pela seção C2, $\|Z\|^2/D=1+O(L^{-3})$. Assim

$$1-R_Z=-S_\cap-E_{\rm resto}+O(L^{-3}).$$

Na escala crítica, $T=\mathrm{HL\_tail}\asymp(\log L/L)^2=o(S_\cap)$ pela seção C5. Se a supressão real for da ordem prevista pelo modelo informado, então **necessariamente** $E_{\rm resto}=-S_\cap+O((\log L/L)^2)$. Em particular $E_{\rm resto}/S_\cap\to-1$. Não é lícito atribuir a $S_\cap$ sozinho o sinal de uma supressão. O termo entra positivamente na energia. Em escala de potência, mesmo uma energia normalizada limitada exigiria o cancelamento de uma parcela divergente.

O mesmo raciocínio não identifica sem definições as grandezas chamadas F_add, F_star, F_loc ou HL_full no trabalho paralelo. Para perfis que alteram os pesos dos rótulos é preciso recalcular os coeficientes. Esta nota não supõe disponíveis os resultados de task-2581.

**Próxima questão única.** Para o campo aditivo acima, vale $E_{\rm resto}+S_\cap=o(1/L)$ na escala crítica? Isso testaria a primeira ordem de cancelamento, ainda sem identificar o coeficiente de segunda ordem. A [nota de transferência](QST-0009-transferencia.md) explica por que mesmo uma cota uniforme mais fraca requer cautela.

A [continuação da SES-0033](inversao-pares.md) inverte o termo compartilhado e explicita o erro de pares que precisa entrar nesse cancelamento.

## Fontes

- [Goldston, Pintz e Yıldırım, Primes in Tuples IV, Teorema 2, (3.26)](https://arxiv.org/pdf/1103.5886). A formulação diádica é essencial.
- [Languasco e Zaccagnini, definição (3.12) e Lema 7](https://www.impan.pl/shop/publication/transaction/download/product/83630). Só se aplica na subfaixa do resultado 3.
- Grande crivo em forma aritmética de Montgomery, teorema dos números primos e estimativas de Mertens. Nenhum dos enunciados externos afirma o resultado para esta normalização.
