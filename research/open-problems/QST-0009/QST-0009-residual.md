> **Pendente de revisão independente.** Nota de trabalho de QST-0009. Para a questão prioritária atual, consultar [fator comum](fator-comum.md). Os próximos passos abaixo identificam a etapa histórica de cada argumento.

# INV-0010 · QST-0009 | O que resta dentro de cada bloco

**Prime Research Lab · Direção científica de Mateus Nunes · 15 de dezembro de 2026**
Nota matemática para revisão independente pelo Antigravity. Classificações referem-se às provas nesta nota. Sem promoção no registro, sem reivindicação de prioridade e sem execução Lean.

## A–B. Resultado e convenções

**PROVA PROPOSTA nesta nota, sujeito a revisão.** Sejam $X$ inteiro tendendo ao infinito, $1/3<\alpha<1/2$ e $c>0$ fixos,
$L=\log X$, $k=\log((1-\alpha)/\alpha)$, $y=\lfloor X^\alpha\rfloor$, $H=\lfloor cyL\rfloor$.
Em $I=(X,2X]\cap\mathbb Z$, $P$ indica primos, $B$ indica produtos de dois primos maiores que $y$, com quadrados contados uma vez. Para $X$ grande, $(y+1)^3>2X$, logo $A=P+B$ indica os sobreviventes. Denote as densidades por $a,b,\rho=a+b$, $w=a/\rho$, $D=1/a+1/b$, $F=P/a-B/b$. As densidades são positivas para $X$ grande.

Escreva $\|U\|^2=X^{-1}\sum_{\mathbb Z}|U|^2$, $W U(x)=\sum_{j=1}^H U(x+j)$, $J(U)=\|WU\|^2$. Estenda os campos por zero. $Q$ substitui valores pela média de **todos os sítios** de cada um dos $K$ blocos de extremos $X+\lfloor jX/K\rfloor$ e vale zero fora. Use $E=1-Q$ em campos suportados em $I$.

A [SES-0028](https://github.com/SyncSavvy/prime-research-lab/blob/research/issue-42-prime-semiprime-contrast/research/sessions/2026-12-15-SES-0028.md), a [REV-0014](https://github.com/SyncSavvy/prime-research-lab/blob/research/issue-42-prime-semiprime-contrast/research/reviews/2026-12-15-REV-0014.md), o [registro](https://github.com/SyncSavvy/prime-research-lab/blob/research/issue-42-prime-semiprime-contrast/research/registry.json) e a [rotina do EXP-0010](https://github.com/SyncSavvy/prime-research-lab/blob/research/issue-42-prime-semiprime-contrast/experiments/python/prime_semiprime_contrast.py) dão, tomando a primeira igualdade do registro como definição,

$$R_{\rm det,K}=\frac{J(EF)}{HD}=f_P+f_B-f_A,\qquad
R_{\rm res,K}=1-R_{\rm det,K}-T,$$

onde $f_U=J(EU)/(H\,\mathrm{dens}(U))$. Basta expandir $EA=EP+EB$ para verificar a polarização. A rotina usa **K = 20**. O texto da questão não fixa uma lei $K(X)$. A branch de base research/issue-42-sieve-energy-correlations consultada não continha QST-0009 no registro. O regime $cy\log y$ corresponde à troca de $c$ por $c\alpha$ em primeira ordem. A prova também vale se $H\sim cX^\alpha L$.

Se $Q_K^*$ é a média por intervalos iguais de $[1,2]$ com medida de Lebesgue, ponha

$$V_K=\int_1^2(\log z-Q_K^*\log z)^2\,dz,\qquad
C_K=\frac{V_K}{(1-\alpha)^2k(1+k)}.$$

**Teorema.** Uniformemente para $1\le K\le L^B$ com $B$ fixo,

$$R_{\rm res,K}=-C_K\frac{H}{L^3}\left(1+O_{\alpha,c,B}(L^{-1})\right).$$

Em particular as duas alternativas do registro, limite positivo finito e $O(1/L)$, ficam **REFUTADAS para K fixo**, inclusive para a soma dos três resíduos do código. O resultado não decide o limite após remoção integral do perfil. Para $\alpha=0{,}4$, $V_{20}\simeq0{,}00010414643$, $C_{20}\simeq0{,}0005076546$. São avaliações da constante, sem previsão de precisão em amostras pequenas.

## C1. Correção finita antes de tomar limites

**PROVA PROPOSTA.** Denote por $S_3$ a soma P_resid + A_resid + PA_resid calculada nos deslocamentos positivos. Então

$$R_{\rm res,K}=S_3+\Delta_K,\qquad \Delta_K=\|QF\|^2/D\in[0,1].$$

Com efeito $F=D(P-wA)$, $a/(1-w)=Da^2$. Na soma das três expressões do programa a parte empírica é a autocorrelação de $EF$ dividida por $D$ com peso $-2(H-d)/H$, e a referência soma $-T$. A diagonal de $EF$ é $D-\|QF\|^2$ por Pitágoras. A igualdade sem correção vale exatamente quando cada bloco tem média de contraste nula. A identidade sobre a diagonal do controle global em THM-0023 permanece válida.

**Contraexemplo exato.** $X=16,\alpha=0{,}4,y=3,K=2,H=1$. Primos 17, 19, 23, 29, 31 e semiprimo 25. Médias $6/5,-6/5$, $D=96/5$. As somas vazias dão $S_3=T=0$, mas $R_{\rm res,2}=3/40$. O caso $H=1$ testa a identidade finita, não a escala assintótica.

## C2. Perfil e prova independente de divergência

Defina $u=\log z$, $\bar u=2\log2-1$,
$f_P(z)=1/\log(Xz)$ e $f_B(z)=\log((\log(Xz)-\log y)/\log y)/\log(Xz)$ (nesta seção $f$ designa perfil, não fator de Fano). Use $m(n)=f_P(n/X)/a-f_B(n/X)/b$, $Z=F-m$ em $I$. Se for preciso massa exatamente zero, subtraia de $m$ sua média e acrescente-a a $Z$. Isso não muda $Em$ nem $EZ$.

Para todo $N$ fixo, em qualquer subintervalo de $I$ a discrepância entre cada contagem e a soma do perfil correspondente é $O_N(XL^{-N})$. Para $P$ é o PNT com erro clássico. Para $B$ conte metade dos pares ordenados com ambos os fatores acima de $y$ e some metade dos quadrados, $O(\sqrt X)$. Para $v\in[X,2X]$ a contagem cumulativa ordenada é $\sum_{y<p\le v/y}(\pi(v/p)-\pi(y))$. O erro interno após PNT é $\ll XL\exp(-c_\alpha\sqrt L)$. A troca externa por integração tem a mesma cota por somação parcial, pois o integrando é $\ll X/p$ com derivada $\ll X/p^2$. Diferenciar a integral dupla dá $\frac12\int_y^{v/y}dt/(t\log t\log(v/t))=f_B(v/X)$. A discretização custa $O(1)$.

Expandindo, com erros também em derivada em $z$,

$$a=L^{-1}-\bar u L^{-2}+O(L^{-3}),\quad
b=k/L+[(1-\alpha)^{-1}-k]\bar u/L^2+O(L^{-3}),$$
$$m=-\frac{u-\bar u}{(1-\alpha)kL}+O_{C^1}(L^{-2}),\quad
D=L(1+1/k)+O(1).$$

O piso em $y$ produz erro menor que qualquer potência inversa de $L$. A cota de derivada faz o erro em $Em$ cair para $O(1/(KL^2))$. A variância de uma função num intervalo é metade da média do quadrado das diferenças entre dois pontos independentes. Como $1/2\le u'\le1$,
$1/(48K^2)\le V_K\le1/(12K^2)$, e Taylor em cada bloco dá $V_K\sim(12K^2)^{-1}\int_1^2z^{-2}dz=1/(24K^2)$ ao crescer $K$. Para $K$ polilogarítmico, erros de Riemann $O(K/X)$ são desprezíveis. Assim

$$\|Em\|^2=\frac{V_K}{(1-\alpha)^2 k^2 L^2}(1+O(L^{-1})).$$

Para $g=Em$, fora de $O(KH)$ inícios junto aos cortes e bordas, $Wg=Hg(x)+O(H^2/(XL))$. Nos cortes ambos são $O(H/(KL))$. Em particular $J(g)=H^2\|g\|^2(1+O(KH/X))$. Além disso $\|QZ\|_\infty\ll_N L^{-N}$ para $K$ polilogarítmico, pela discrepância acima. Somação parcial contra $g$, de variação total $O(1/L)$, dá $\langle EZ,g\rangle\ll_N L^{-N}$. Para deslocamentos $|d|<H$ o custo de transladar $g$ nesse produto é $O(H/X)$ pela variação total e $\|EZ\|_\infty=O(L)$. Logo

$$|\langle Wg,WEZ\rangle|\ll_N H^2(L^{-N}+H/X).$$

Isto controla o termo cruzado sem hipótese estatística. Descartar $J(EZ)\ge0$ já prova $\limsup R_{\rm res,K} L^3/(HC_K)\le-1$ usando C5. Para $K=1$, $QF=0$, $V_1=1-2\log^22$. A esperança global da questão é $HD(1+O(H/M+1/M))$ por $c_x\le H$, $\sum c_x=MH$. Recupera-se a obstrução global e, com C3–C4, seu equivalente.

## C3. Segundo momento dos semiprimos

**PROVA PROPOSTA com insumos clássicos.** Para qualquer $N$ fixo,

$$J(B-f_B)\ll_{\alpha,c,N}H^2L^{-N}.$$

Aqui e abaixo os perfis discretos são restritos a $I$. A prova usa transformada de Mellin apenas como instrumento de estimativa de contagens. O espectro do problema continua sendo aditivo.

**Passo 1. Retângulos.** Particione $(y,3X/y]$ em intervalos diádicos truncados $(U,U']$, $U'\le2U$. Para cada par ordenado cujo retângulo intercepta $X<pq\le2X$, as escalas $M\ge N_0$ satisfazem $MN_0\asymp X$, $M\gg\sqrt X$, $N_0\ge y$. Há $O(L^2)$ pares no máximo. Em cada um defina

$$P_U(t)=\sum_{U<p\le U'}p^{-1-it},\qquad I_U(t)=\int_U^{U'}v^{-1-it}\frac{dv}{\log v},\qquad
G=P_M P_{N_0}-I_M I_{N_0}.$$

Os extremos superiores em cada símbolo são os do respectivo intervalo. Fixe $\eta$ com $1-\alpha<\eta<2/3$, $T_*=X^\eta$. Provaremos $\int_{-T_*}^{T_*}|G|^2dt\ll_A L^{-A}$ para todo $A$.

**Passo 2. Estimativa uniforme para primos.** Para $|t|\le T_*$,
$P_U(t)=I_U(t)+O_J(L^{-J})$ para cada $J$. Eis uma justificativa da versão uniforme. Aplique Perron truncado à soma de $\Lambda(n)n^{-it}$ até $v\asymp U$ com extremo semi-inteiro, reta $1+1/L$ e altura $X^5$. O erro é $O(vL^2/X^5)$ pela soma do núcleo $\min(1,1/(X^5|\log(v/n)|))$ ponderado por $\Lambda(n)(v/n)^{1+1/L}$, separando $n\asymp v$ do resto. Mova a reta para $1-\delta$ com $\delta=c_0 L^{-2/3}(\log L)^{-1/3}$. Pela região livre de zeros de Vinogradov–Korobov, escolhendo $c_0$ pequeno, todos os zeros até altura $2X^5+2$ têm parte real $\le1-2\delta$. A expansão local de $\zeta'/\zeta$ em zeros a distância vertical até 1 e a contagem $O(\log(3+|\tau|))$ desses zeros dão $O(L/\delta+L)$ nos três novos lados para $-\zeta'/\zeta(s+it)$, incluindo o polo com distância pelo menos $\delta$ na vertical. O resíduo é $v^{1-it}/(1-it)$, o erro $\ll v^{1-\delta}L^4+vL^4/X^5$. Voltar a extremos reais custa $O(\log v)$, e potências superiores custam $O(\sqrt v L^2)$. Somação parcial com $1/(v\log v)$ conclui, pois $\log U\gg_\alpha L$. Também $I_U(t)\ll(1+|t|)^{-1}$ por integração por partes. A aproximação uniforme sozinha não pode ser integrada ao quadrado em comprimento polinomial.

**Passo 3. Quarto momento do fator maior.** Para $V>0$ a medida dos $t\in[-T_*,T_*]$ com $|P_M(t)|\ge V$ é

$$\ll L^2\left(V^{-2}+T_*M^{-2}V^{-6}\right).$$

Para verificar, selecione pontos 1-separados maximais, cujos intervalos de raio 1 cobrem o conjunto. Para $R$ desses pontos em trecho de comprimento $U_0$, aplique a desigualdade de Gram à sequência de coeficientes $1_{\mathbb P}(n)/n$ de norma quadrada $\ll1/M$ e vetores $(n^{it_j})_{M<n\le M'}$. Para $h=|t_j-t_i|\ge1$ o produto interno é $\ll M/h+\sqrt h$. De fato, para $h\le M$ use o teste da primeira derivada na fase $h\log x/(2\pi)$, cuja derivada está entre $h/(4\pi M)$ e $1/(2\pi)$. Para $h>M$ use o teste da segunda derivada, que dá $\ll\sqrt h+M/\sqrt h$. A norma da matriz de Gram é limitada pela maior soma absoluta de linha. Portanto
$RV^2\ll L+R\sqrt{U_0}/M$.
Subdivida em trechos de comprimento $U_0=c_1M^2V^4$ com $c_1$ pequeno e absorva o segundo termo. Isso prova a estimativa, mesmo se $U_0<1$.

Em $L^B<|t|\le T_*$, com $B$ arbitrariamente grande, o passo 2 dá $|P_M|\ll L^{-B}$. Para níveis diádicos $V\le |P_M|<2V$ com $V\ge M^{-1/4}$, a contribuição ao quarto momento é
$\ll L^2(V^2+T_*M^{-3/2})$. Para valores abaixo de $2M^{-1/4}$ use o segundo momento clássico de polinômios de Dirichlet, obtendo $\ll M^{-1/2}(1+T_*/M)$. Como $T_*M^{-3/2}\ll X^{\eta-3/4}$, somar $O(L)$ níveis dá qualquer economia logarítmica escolhendo $B$ grande.

Para o menor fator, o mesmo teorema de valor médio aplicado a $P_{N_0}^2$ dá $\int_{-T_*}^{T_*}|P_{N_0}|^4\ll 1+T_*/N_0^2\ll1$, pois cada produto tem no máximo duas representações ordenadas e $\eta<2\alpha$. Cauchy–Schwarz trata o produto em frequências altas. Para $I_M I_{N_0}$ basta o decaimento do passo 2. Em $|t|\le L^B$ use o passo 2 com $J$ suficientemente grande. Isto prova a afirmação sobre $G$.

**Passo 4. Transferência à janela aditiva.** Seja $\mu$ a diferença entre a medida de produtos de primos do retângulo e a imagem de $du\,dv/(\log u\log v)$ pelo produto. Então $G(t)=\int r^{-1-it}d\mu(r)$. Por inversão de Mellin, $\mu((x,x+H])$ é dada quase em toda parte pela integral com medida $dt/(2\pi)$ de

$$G(t)\frac{(x+H)^{1+it}-x^{1+it}}{1+it}.$$

Pode-se truncar simetricamente e passar ao limite em média quadrática pelo controle das caudas abaixo e inversão de Fourier para funções de variação limitada em $\log r$. Em $|t|\le T_*$ escreva o quociente como $\int_0^H(x+v)^{it}dv$. Minkowski e Plancherel em $\log(x+v)$ limitam a norma $L^2(dx/X)$ para $X\le x\le2X$ por $O(H\|G\|_2)$. Em $U<|t|\le2U$ acima de $T_*$ separe os dois extremos. A mesma norma é
$\ll(X/U)(1+U/X)^{1/2}$ pelo valor médio do polinômio produto de comprimento $O(X)$ e coeficientes $\le2/n$, e pelo decaimento da integral contínua. A soma é $\ll X/T_*+\sqrt{X/T_*}=o(HL^{-A})$ para todo $A$. Somar os retângulos mantém a economia arbitrária.

Para $x\in[X,2X-H]$ a soma dos termos contínuos dividida por dois é $\int_x^{x+H}f_B(v/X)dv$. A metade da contagem dos quadrados deve ser somada à metade da contagem ordenada. Como $H=o(\sqrt X)$ é $O(1)$ por janela. Para $x$ entre inteiros consecutivos a contagem inteira é constante, e trocar a integral pela soma discreta custa $O(1)$. Os $O(H)$ inícios de borda contribuem $O(H^3/X)$ à energia, absorvível. Isto conclui C3.

## C4. Primos, conclusão e alcance

O Lema 7 de Languasco–Zaccagnini, citando Saffari–Vaughan, dá para $\theta(x)=\sum_{p\le x}\log p$ a média quadrática $\ll_N H^2L^{-N}$ de $\theta(x+H)-\theta(x)-H$ em $[X,2X]$ para $H\ge(2X)^{1/6}\log^{B(N)}(2X)$ no regime aqui usado. Dividir por $\log x$ e substituir os pesos dentro da janela custa $O(H^2/X+1)$ por janela, pois $\log(x+H)-\log x\le H/X$. Tratar a borda como em C3 dá $J(P-f_P)\ll_N H^2L^{-N}$. Por $1/a,1/b=O(L)$ segue

$$J(Z)+J(EZ)\ll_N H^2L^{-N},$$

usando também $\|QZ\|_\infty\ll_N L^{-N}$ de C2. Inserir isto e o termo cruzado de C2 na expansão de $J(EF)$ prova o equivalente de A–B depois de C5. A economia supera qualquer potência de logaritmo, mas **não** dá $J(Z)=O(HL)$. A escala de comparação é essencial.

## C5. Auditoria da cauda

**PROVA PROPOSTA.** Para $d>0$, use $\mathfrak S(d)$ e $G_{Q_y}(d)$ dados respectivamente pelo produto sobre todos os primos e sobre $p\le y$ dos fatores $(1-\nu_p/p)/(1-1/p)^2$, com $\nu_p=1$ se $p\mid d$, 2 caso contrário. Seja $M(t)=\sum_{1\le d<t}(t-d)\mathfrak S(d)$ e $U=\prod_{p>y}(1+1/[p(p-2)])$. Como $H<y^2$, cada $d<H$ tem no máximo um fator acima de $y$. Para $d=pr$ com $p>y$ tem-se $p\nmid r$ e $\mathfrak S(pr)=(p-1)\mathfrak S(r)/(p-2)$. Assim

$$\frac{HT(1-w)}{2a}=(U-1)M(H)-U\sum_{y<p<H}\frac p{p-2}M(H/p).$$

Por Goldston, fórmula (47) de Montgomery–Soundararajan e interpolação linear, $M(t)=t^2/2-(t/2)\log t+O(t)$. Escreva $\ell=\log(H/y)$. A contribuição quadrática após multiplicar a direita por $2/H$ é $O(1/\log H+H/(y\log y)^2)$ por expansão de $U$ e PNT para a cauda $p\ge H$. Os demais termos, salvo $U\sum_{y<p<H}\log(H/p)/(p-2)$, são $O(\log H/(y\log y)+\ell/\log y)$. A soma restante equivale por somação parcial e PNT a $\int_0^\ell(\ell-v)/(\log y+v)\,dv\sim\ell^2/(2\log y)$. Logo

$$T\sim\frac{1+k}{2\alpha k}\frac{(\log L)^2}{L^2}.$$

A alegação $\Theta(1)$ é **REFUTADA**. A série singular entrou somente como referência definida, sem hipótese sobre pares reais.

## D–F. O que medir depois e o que a literatura permite

**PROVA PROPOSTA.** Defina separadamente $R_{\rm an}=1-T-J(Z)/(HD)$. Há uma relação exata, válida para qualquer partição,

$$R_{\rm res,K}-R_{\rm an}=-\frac{\|Wr\|^2+2\langle WZ,Wr\rangle}{HD},\qquad r=Em-QZ.$$

Portanto a diferença entre as raízes das energias normalizadas é no máximo $\sqrt{H/D}(\|Em\|+\|QZ\|)$. O termo suave isolado contribui à energia normalizada com ordem $H/(K^2 L^3)$ para $KH=o(X)$, pelo argumento local de C2 (a variância discreta de índices num bloco de tamanho $d$ é $(d^2-1)/12$). Assim $K\gg\sqrt H/L^{3/2}$ com razão tendendo ao infinito remove esse viés na escala unitária. Não se deduz daí que a média empírica $QZ$ seja inócua.

**Uma escolha com garantia espectral.** Tome $K=\lceil\sqrt H\rceil$, largura mínima $d=\lfloor X/K\rfloor$. Então $d/H\to\infty$ e $J(Em)/(HD)=O(L^{-3})$. Para controlar a perda de flutuações, seja $\Pi$ a projeção ortogonal no espaço dos vetores $Wq$ com $q$ constante por bloco e zero fora. Use produto interno das janelas com peso $1/X$. A energia alternativa $J_\perp=\|(1-\Pi)WF\|^2$ satisfaz

$$J(EF)=J_\perp+\|\Pi WEF\|^2,\qquad
\left|\sqrt{J_\perp/(HD)}-\frac{\|(1-\Pi)WZ\|}{\sqrt{HD}}\right|\le O(L^{-3/2}).$$

A primeira igualdade segue de $WQF$ estar no espaço projetado. A segunda usa o mesmo fato para $WQm$. A perda real de energia de $WZ$ projetado é exatamente $\|\Pi WZ\|^2$. A matriz de Gram é invertível porque convolução por uma janela não nula é injetiva em sequências finitas, pelo primeiro termo não nulo. A projeção equivale a mínimos quadrados nas janelas.

Se $\mathcal B$ é qualquer banda aditiva $\|\theta\|_{\mathbb R/\mathbb Z}\ge\epsilon/H$ com $\epsilon>0$ fixo, então

$$\|\mathbf1_{\mathcal B}\widehat{\Pi v}\|_{L^2(d\theta/X)}
\ll_\epsilon\sqrt{H/d}\,\|v\|.$$

De fato, para $u=Wq$, as janelas internas dão $\|u\|^2\ge H^2(1-(H-1)/d)\|q\|^2$. Já $u(x+1)-u(x)=q(x+H+1)-q(x+1)$ só envolve saltos em faixas de largura $H$, logo sua norma quadrada é $\le4H\|q\|^2/d$, incluindo os extremos externos. Por Parseval o multiplicador da diferença tem módulo $\ge4\epsilon/H$ na banda. Aplicar a $u=\Pi v$ prova a cota. Por dualidade, se $v$ está na banda, a fração de energia perdida é $O_\epsilon(H/d)$. A garantia é relativa. Não exclui perda de modos mais lentos nem garante erro absoluto pequeno na escala $HD$ para um sinal misto.

O controle global divide $J(F)$ por uma esperança de permutação. O estratificado mantém o mesmo numerador e troca a esperança. Sua média condicional de campo é $A(n)\mu_s$, com $\mu_s$ a média entre sobreviventes do estrato, incluindo classes residuais se usadas. Já $QF$ no bloco espacial é a proporção de sobreviventes vezes essa média, em todos os sítios. Nem a projeção de janelas nem $R_{\rm an}$ são essas razões. Subtrair $T$ em $R_{\rm an}$ conserva a convenção comparativa, sem provar que a mesma cauda descreva o processo projetado.

**Paridade e precisão necessária.** Com $\lambda=(-1)^\Omega$, $F=-A(\lambda-(1-2w))/(2\rho w(1-w))$ por avaliação nos três casos. O mesmo crivo e as mesmas massas permitem permutar os sinais entre sobreviventes, alterando pares sem alterar os dados marginais. No exemplo de C1, o sítio 25 tem um vizinho sobrevivente a distância 4 (29) e 17 não tem nenhum. Trocar os rótulos de 25 e 17 altera a soma de produtos a distância 4. Isto prova insuficiência dos dados marginais, sem afirmar que rótulos permutados sejam multiplicativos.

Mais precisamente, com $C_Z(h)=X^{-1}\sum Z(n)Z(n+h)$,

$$R_{\rm an}=1-T-\|Z\|^2/D-\frac2D\sum_{1\le h<H}(1-h/H)C_Z(h).$$

Por C2, $\|Z\|^2=D-\|m\|^2+O_N(L^{-N})$ e a correção normalizada é $O(L^{-3})$. Para decidir $R_{\rm an}=o(1)$ equivale controlar a soma ponderada por $o(L)$. Para decidir $LR_{\rm an}\to0$ exige-se $o(1)$, pois $LT\to0$. Um erro uniforme por deslocamento $o(L/H)$ seria suficiente para o primeiro alvo, embora cancelamento médio baste. Para o produto de Liouville condicionado antes da normalização, o fator de conversão é da ordem de $L^2$. A escala suficiente correspondente é $o(1/(HL))$ por deslocamento, após descontar os termos de perfil. Aqui está a lacuna quantitativa.

### Fontes e limites de transferência

- [Evans, Correlations of almost primes](https://doi.org/10.1017/S0305004122000251), [versão consultada](https://arxiv.org/pdf/2102.12297), Teoremas 1.1 e 1.4. O primeiro trata quase todos os deslocamentos de módulo até $H$ entre $\log^{19+\varepsilon}X$ e $X\log^{-A}X$, $A>3$, com um fator em $(P,P^{1+\delta}]$ nas escalas subpolinomiais especificadas. O misto usa $E_2$ integral e $X^{1/6+\varepsilon}\le H\le X\log^{-A}X$, $A>5$. Nenhum isola diretamente ambos os fatores acima de $X^\alpha$ com a precisão necessária.
- [Gorodetsky](https://doi.org/10.1007/s00209-024-03601-w), [Teorema 1.1](https://arxiv.org/pdf/2111.00853). A condição (1.7) requer $(1+\log\log H/\log y)\log H/\log\log H\le(1-\varepsilon)\log X/\log y$. O lado esquerdo diverge e o direito é limitado aqui.
- [Montgomery–Soundararajan](https://arxiv.org/pdf/math/0409258), fórmula (47) incondicional para a série singular. O Teorema 3 sobre momentos requer (20), erro uniforme em tuplas, e $H\le N^{1/K}$ para momento de ordem $K$. Não foi usado como previsão demonstrada.
- [Matomäki–Radziwiłł–Tao](https://arxiv.org/pdf/1503.05121), Teorema 1.1 para $10\le H\le X$ e ordem fixa, média sobre deslocamentos da correlação de Liouville. Não entrega a precisão acima para o peso raro variável nem uma assintótica em deslocamento fixo.
- [Languasco–Zaccagnini, definição (3.12) e Lema 7](https://www.impan.pl/shop/publication/transaction/download/product/83630), para C4. Em C3 usam-se Perron, região de [Vinogradov–Korobov](https://par.nsf.gov/servlets/purl/10152051), expansão local da derivada logarítmica, testes de derivada de van der Corput, valor médio clássico e Plancherel. A estimativa de grandes valores foi deduzida no texto.
- [Issue 42](https://github.com/SyncSavvy/prime-research-lab/issues/42), comentários [paridade](https://github.com/SyncSavvy/prime-research-lab/issues/42#issuecomment-7738362107), [cota](https://github.com/SyncSavvy/prime-research-lab/issues/42#issuecomment-7742229353), [cauda](https://github.com/SyncSavvy/prime-research-lab/issues/42#issuecomment-7747640153) e [perfil](https://github.com/SyncSavvy/prime-research-lab/issues/42#issuecomment-7753543496). A prova de C2 recupera o caso global. A de C5 confirma o equivalente, sem interpretação causal.

## G. Única questão de continuidade

**ABERTA.** Na mesma escala, para $Z$ definido em C2 com os perfis completos, vale $\sum_{1\le h<H}(1-h/H)C_Z(h)=o(L)$? É equivalente à anulação de $R_{\rm an}$ em primeira ordem. O resultado para os 20 blocos não responde a essa questão.

## H. Pacote de revisão para o Antigravity

1. Manter INV-0010 e QST-0009 abertas. Reproduzir a convenção da branch científica, sem misturar o controle de 100 blocos com os 20 de EXP-0010. Comparar em aritmética racional $1-R_{\rm det}$ com a soma de diagonal perdida e deslocamentos empíricos. Cancelar simbolicamente as referências antes de usar racionais. Para o exemplo de C1 exigir $3/40$.
2. Em Lean, priorizar três lemas finitos. Para blocos não vazios disjuntos cobrindo $I$, provar $\sum(F-QF)^2=\sum F^2-\sum_s(\sum_s F)^2/|s|$, onde a soma externa percorre blocos. Aplicar a expansão triangular a $EF$ com extensão por zero. Por fim provar Pitágoras para a projeção na imagem das constantes por bloco sob $W$. Testar $K=1$, $K=X$, blocos desiguais e $H=1$. Não marcar a análise assintótica como formalizada por esses lemas.
3. Revisar C3 independentemente, especialmente a uniformidade em $t$, a separação dos níveis em $M^{-1/4}$, a desigualdade $\eta<2\alpha$, os quadrados e a passagem de Mellin à janela. Se C3 ficar pendente, reter separadamente a divergência de C2 com C5.
4. Para conferir constantes sem gerar primos, em cada intervalo $[r,s]$ de largura $1/K$ somar $[z((\log z)^2-2\log z+2)]_r^s-K([z(\log z-1)]_r^s)^2$. Para ensaio de escala registrar $-R_{\rm res,K} L^3/H$ e $C_K$, além de $J(Z)/(HD)$ e do termo cruzado em separado. Não interpretar oscilações finitas como refutação de um limite sem taxa efetiva. Nenhuma nova série empírica foi usada nesta nota.
