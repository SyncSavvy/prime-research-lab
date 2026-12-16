# QST-0009 · Inversão da contribuição dos pares com fator comum

**SES-0033 · INV-0010 · Proposta de demonstração para revisão independente.** Continuação de [fator comum](fator-comum.md). Não se pressupõem HR, Hardy–Littlewood ou distribuição de Poisson. As equivalências abaixo não provam os limites que relacionam. Não se reivindica originalidade.

## 1. Enunciado

Fixe $1/3<\alpha<1/2$, $\beta=1-\alpha$, $k=\log(\beta/\alpha)$, $L=\log X$, $Y=X^\alpha$, $y=\lfloor Y\rfloor$, $M=X^\beta$, $\lambda=c/\beta$ e $H=\lfloor cYL\rfloor$ para $c>0$ fixo. Trabalhamos com $X$ inteiro. Escreva $K=\alpha\beta k(1+k)$, constante sem relação com a quantidade de blocos de outras notas. Para $w(t)=(1-|t|)_+$ use a normalização anterior

$$S_\cap(X,c)=\frac{1}{Xb^2D}\sum_{\substack{u,v\in(X,2X],\ u\ne v\\(u,v)>1}}B(u)B(v)w((u-v)/H),$$

com $B$ indicando semiprimos com ambos os fatores maiores que $y$, $b$ sua densidade, $a$ a densidade dos primos e $D=1/a+1/b$. Cada par é contado nas duas ordens.

Para $N\ge2$, $s>0$ defina, com $q,r$ primos,

$$F(N,s)=\frac{\log N}{N}\sum_{\substack{N<q,r\le2N\\q\ne r}}w\left(\frac{q-r}{s\log N}\right),\qquad
A(M,\lambda)=\int_1^\infty F(M/t,\lambda/t)\frac{dt}{t}.$$

Adote $F=0$ para $N<2$. Este $F$ conta pares, não é o campo de contraste das notas anteriores.

**Proposição 1.** Para $\alpha$ fixo, uniformemente em $c$ nos compactos de $(0,\infty)$,

$$K L S_\cap(X,c)=A(M,\lambda)+O(1/L).\tag{1}$$

**Proposição 2.** São equivalentes as seguintes afirmações, ambas abertas nesta nota.

- Para **todo** $c>0$ fixo, $L S_\cap(X,c)\to c/[\alpha\beta^2 k(1+k)]$.
- Para **todo** $s>0$ fixo, $\displaystyle\frac{\log N}{N}\#\{N<q<r\le2N:\ r-q\le s\log N\}\to s$ quando $N\to\infty$.

A segunda condição conta todos os pares, inclusive não consecutivos. É uma lei de segunda ordem na escala do espaçamento médio. Não afirma distribuição conjunta de todas as lacunas, nem implica por este argumento um equivalente em deslocamento fixo. A quantificação em $c$ é essencial no sentido inverso.

## 2. Prova da transferência

### 2.1. Estimativas uniformes

A cota por crivo da [nota anterior](fator-comum.md) dá $F(N,s)\ll s$ para $s$ limitado. Com efeito, escreva $h=s\log N$. Para $h\le1$ a soma é nula. Caso contrário a contagem sem peso até $h$ é $\ll Nh/\log^2 N$ pela soma da série singular majorante. A mesma estimativa de contagem vale em qualquer subintervalo de comprimento $U$ de $[N/2,3N]$, com $N/\log N\le U\le 3N$, substituindo $N$ por $U$ no numerador. Basta aplicar o mesmo grande crivo com raio $U^{1/4}$ ao primeiro primo e usar $\log U\asymp\log N$. Se a faixa for menor, pode-se majorar ampliando-a até $N/\log N$.

Para dois comprimentos $h,h'$ de razão entre $1/2$ e 2, o peso varia no máximo $|h-h'|/\max(h,h')$, com suporte na maior janela. Consequentemente, a soma normalizada varia em $O(|h-h'|/\log N)$ nos comprimentos considerados. Esses fatos também controlam a entrada e a saída de primos pelos extremos.

### 2.2. Troca da ordem dos fatores

Ponha $C=Xb^2D S_\cap$. Para cada par de primos $y<q<r$, ponha $d=r-q$. Os primos comuns admissíveis são exatamente

$$\max(Y,X/q)<p\le 2X/r,\qquad pd<H.$$

Logo $C=2\sum_{q<r}\sum_p(1-pd/H)$ nessas condições. A desigualdade inferior em $Y$ equivale à de $y$ para primos inteiros. Um quadrado não duplica uma representação, pois dois semiprimos distintos não compartilham dois primos. A troca vale também na faixa finita em que o fator comum pode ser o maior.

Na escala considerada $p\le H$, $r\le2M$ e $d\ll L$. Para cada par fixo o peso em $p$ com corte de intervalo tem variação total limitada. Substituir a medida de primos por $du/\log u$ tem custo $\ll H\exp(-b_0\sqrt L)$ por par por somação parcial e TNP clássico, com $b_0>0$ dependente de $\alpha$. Há $O(ML)$ pares candidatos até mesmo contando inteiros. Como $Y M=X$, o custo total é $O_R(XL^{-R})$ para qualquer $R$ fixo.

Troque soma e integral e escreva $u=Yt$. Em $1\le t\le H/Y=O(L)$ tem-se $N=M/t>y$ eventualmente. Portanto

$$C=Y\int_1^{H/Y}\frac{1}{\log(Yt)}
\sum_{\substack{M/t<q,r\le2M/t\\q\ne r}}
 w\left(\frac{q-r}{H/(Yt)}\right)dt+O_R(XL^{-R}).$$

Defina $s_t=H/(Yt\log(M/t))$. A última expressão equivale à identidade com erro

$$\frac{L^2 C}{X}=\int_1^{H/Y}
\frac{L^2 F(M/t,s_t)}{\log(Yt)\log(M/t)}\frac{dt}{t}+O_R(L^{-R}).\tag{2}$$

Temos $s_t=\lambda/t+O((1+\log t)/(tL))$. O mesmo erro vale para a diferença de valores de $F$ pela seção 2.1. O coeficiente exterior é $1/(\alpha\beta)+O(\log t/L)$. Como $F\ll1/t$ e $\int_1^\infty(1+\log t)dt/t^2<\infty$, o erro integrado é $O(1/L)$. A extensão do integral de referência até infinito custa $O(1/L)$ pelo mesmo majorante. Finalmente $b^2D=k(1+k)/L+O(L^{-2})$ pela [expansão dos perfis](QST-0009-residual.md). Isto prova (1). A mesma prova cobre $H=\lfloor cyL\rfloor$, pois a alteração relativa é $O(1/Y)$. Para um mero equivalente $H\sim cYL$ sem taxa a conclusão geral tem erro $o(1)$.

## 3. Prova da inversão

A identidade que recupera uma faixa curta de escalas é, para $b_1>1$,

$$A(M,\lambda)-A(M/b_1,\lambda/b_1)=\int_1^{b_1} F(M/t,\lambda/t)\,\frac{dt}{t}.\tag{3}$$

Ela segue da mudança de variável no segundo integral. Para $1\le t\le e^\delta$, $0<\delta<1/4$, as estimativas da seção 2.1 dão

$$|F(M/t,\lambda/t)-F(M,\lambda)|\ll_\lambda\delta+1/\log M.$$

De fato, os dois extremos percorrem intervalos de comprimento $O(\delta M)$. Para os pares que entram ou saem, majoramos o número de parceiros de cada primo de borda em ambas as direções pela estimativa de pares em intervalo ampliado de comprimento $O((\delta+1/\log M)M)$. Para os restantes, tanto a mudança relativa de normalização quanto a de comprimento são $O(\delta)$. Em particular,

$$F(M,\lambda)=\frac{A(M,\lambda)-A(Me^{-\delta},\lambda e^{-\delta})}{\delta}
 +O_\lambda(\delta+1/\log M).\tag{4}$$

Para estender um limite de $A(X^\beta,\lambda)$ a todo $M$ real, escolha $X=\lfloor M^{1/\beta}\rfloor$. A razão dos argumentos tende a 1. Em cada $t$ fixo o mesmo controle de borda, agora variando apenas $M$, dá diferença tendendo a zero, dominada por $O_\lambda(1/t)$ integrável contra $dt/t$. Assim não se pressupõe uma interpolação dos primos.

Se o limite de $L S_\cap$ da proposição vale para todo $c$, então (1) dá $A(M,\lambda)\to\lambda$ para todo $\lambda>0$. Em (4) passe primeiro $M\to\infty$ com $\delta$ fixo e só depois $\delta\downarrow0$. Como $(1-e^{-\delta})/\delta\to1$, obtemos $F(M,\lambda)\to\lambda$. Reciprocamente, este limite para $F$ implica o de $A$ por convergência dominada, pois $\int_1^\infty\lambda\,dt/t^2=\lambda$.

Por fim, designe a contagem normalizada sem peso da proposição 2 por $G(N,s)$, com cada par contado uma vez. Vale exatamente

$$s F(N,s)=2\int_0^s G(N,v)\,dv.$$

Se $G(N,s)\to s$, a cota do crivo permite integrar. No outro sentido, a monotonicidade de $G$ limita seu valor em $s$ pelas médias em $[s-\varepsilon,s]$ e $[s,s+\varepsilon]$. Os limites dessas médias são $s-\varepsilon/2$ e $s+\varepsilon/2$. Faça $\varepsilon\downarrow0$. O fator 2 das duas ordens é essencial.

## 4. Segunda ordem separada do erro aritmético

Use a série singular de pares $\mathfrak S(d)$ com a convenção da [seção C5](QST-0009-residual.md). Defina a referência para o canal compartilhado por

$$F_0(N,s)=\frac{2}{\log N}\sum_{1\le d<s\log N}
  \left(1-\frac d{s\log N}\right)\mathfrak S(d),\qquad
\Delta(M,\lambda)=\int_1^\infty (F-F_0)(M/t,\lambda/t)\frac{dt}{t}.$$

Adote $F_0=0$ para $N<2$. Esta é uma referência definida aqui, sem identificação automática com HL_full. A fórmula (47) de Montgomery–Soundararajan, devida a Goldston, com interpolação linear para $h=s\log N\ge1$, dá

$$F_0(N,s)=s-\frac{\log h}{\log N}+O(1/\log N).$$

Para $h<1$ a soma é vazia. Integre com $N=M/t$, $s=\lambda/t$. Escreva $B_0=\log M$ e $T_0=\lambda B_0$. Em $t>T_0$ a soma é nula. Até $T_0$, $\log(M/t)=B_0-\log t$ e $\log h=\log(T_0/t)+O(\log t/B_0)$. Na estreita região onde $h<1$ mas $t\le T_0$, a expansão continua válida com erro $O(1/B_0)$ pois $h$ está entre $1-\log T_0/B_0$ e 1. Integrando, os erros da troca do denominador são $O((\log B_0)^3/B_0^2)$ e o erro de Goldston é $O(\log B_0/B_0)$. O termo principal integra para $\lambda-1/B_0$. A integral de $\log(T_0/t)$ contra $dt/t$ é $\frac12\log^2 T_0$. Assim

$$K L S_\cap=\lambda+\Delta(M,\lambda)-\frac{(\log L)^2}{2\beta L}
 +O_{\alpha,c}\left(\frac{\log L}{L}\right).\tag{5}$$

A fórmula **não** afirma que $\Delta$ seja pequena. Mesmo $\Delta=o(1)$ para todo $\lambda$ já equivale à lei de pares da proposição 2. Para determinar a segunda ordem a partir apenas da referência seria preciso $\Delta=o((\log L)^2/L)$.

## 5. O que resta para o contraste aditivo

Use $R_Z=J(Z)/(HD)$ e $E_{\rm resto}$ da [nota anterior](fator-comum.md), incluindo os termos cruzados de perfil. De $1-R_Z=-S_\cap-E_{\rm resto}+O(L^{-3})$ e (5) obtemos

$$1-R_Z=-E_{\rm resto}-\frac{\lambda+\Delta(M,\lambda)}{KL}
+\frac{(\log L)^2}{2\beta K L^2}
+O_{\alpha,c}\left(\frac{\log L}{L^2}\right).$$

Logo $E_{\rm resto}+S_\cap=o(1/L)$ equivale a $KL E_{\rm resto}+\lambda+\Delta(M,\lambda)=o(1)$. Não é preciso supor separadamente a lei de pares se o restante cancelar também o erro $\Delta$. O resultado fornece um teste mais preciso para a segunda ordem. Se $KL E_{\rm resto}+\lambda+\Delta=o((\log L)^2/L)$, então a supressão terá coeficiente $1/(2\beta K)$ diante de $(\log L/L)^2$. Este é um condicional, sem atribuir esse coeficiente ao modelo paralelo. Para o residual $1-R_Z-T$ subtrai-se ainda a cauda $T$.

**Próximo passo único.** Estimar a combinação $KL E_{\rm resto}+\lambda+\Delta$ sem descartar $\Delta$. O alvo de primeira ordem é $o(1)$. As notas de transferência explicam a dificuldade de uma estimativa uniforme para o campo completo.

## Referências

- [Montgomery e Soundararajan, Primes in short intervals, fórmula (47)](https://arxiv.org/pdf/math/0409258). Apenas a identidade assintótica para a série singular entra em (5).
- [Gallagher, On the distribution of primes in short intervals](https://www.cambridge.org/core/journals/mathematika/article/on-the-distribution-of-primes-in-short-intervals/DCE557AC8750333E68426FCEEC11858C). Contexto para a lei de Poisson sob hipóteses de tuplas. Não usamos tais hipóteses e a proposição 2 trata somente pares.
- [Prova do majorante pelo grande crivo](fator-comum.md) e [expansões pelo TNP](QST-0009-residual.md). A inversão permanece proposta interna para revisão.
