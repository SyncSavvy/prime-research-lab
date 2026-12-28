# QST-0004 · Fases relativas dos pares de divisores

Proposta para revisão independente · INB-0048 · SES-0069. A pergunta sobre a distribuição dos ângulos hiperbólicos pertence a QST-0004. A comparação com THM-0027 usa somente a definição de $R$. Nenhuma reivindicação de ineditismo, promoção formal ou consequência para a hipótese de Riemann.

## Da camada ao ângulo

Sejam $n\ge1$ inteiro, $a,b$ inteiros positivos com $ab=n$, $a\le b$ e $t$ real. Escreva $u=\ln(b/a)$ para separar a coordenada da camada do parâmetro de animação. Para $D=\sqrt2(b-a)$,

$$
\sinh(u/2)=\frac{b-a}{2\sqrt n},\qquad
u=2\operatorname{arsinh}\left(\frac{D}{2\sqrt{2n}}\right).
$$

A primeira igualdade segue da definição exponencial do seno hiperbólico. Como $x^{-s}$ tem fase $-t\ln x$ para $s=\sigma+it$, a fase **de a menos a de b** é $+tu$. Inverter a ordem conjuga o vetor. A fase do produto é sempre $-t\ln n$.

$$
R(n)=\sum_{\substack{ab=n\\a\le b}}i^{b-a},\qquad
L_t(n)=\sum_{\substack{ab=n\\a\le b}} e^{itu}.
$$

São duas atribuições de fase sobre as mesmas células ocupadas. Para $12$, os pares $(1,12),(2,6),(3,4)$ dão $R(12)=-i+1+i=1$ e
$L_t(12)=e^{it\ln12}+e^{it\ln3}+e^{it\ln(4/3)}$.

## Pares ordenados e prova proposta

Cada par estrito ocorre junto de seu conjugado. A diagonal $a=b$ contribui uma vez. Escrevendo $q(n)$ para o indicador de quadrado perfeito,

$$
F_t(n)=\sum_{ab=n}(b/a)^{it}=2\Re L_t(n)-q(n).
$$

Para $\sigma>1$, a soma dos módulos sobre todos os pares positivos é $\zeta(\sigma)^2<\infty$. Logo é lícito reagrupar por produto e separar as variáveis,

$$
\sum_{n\ge1}\frac{F_t(n)}{n^s}
=\sum_{a,b\ge1}a^{-s-it}b^{-s+it}
=\zeta(s+it)\zeta(s-it).
$$

Como a série de $q$ é $\zeta(2s)$, segue no mesmo domínio

$$
\sum_{n\ge1}\frac{\Re L_t(n)}{n^s}
=\frac{\zeta(s+it)\zeta(s-it)+\zeta(2s)}2.
$$

O produto sozinho não representa a série de $L_t$. A identidade da série não justifica somar em $\sigma=1/2$.

## Controles e protocolo exploratório

- $n=1$ dá $L=F=1$. Em $t=0$, $L$ conta pares sem repetição e $F$ conta divisores.
- Para primo $p$, $|L_t(p)|=1$ mas $F_t(p)=2\cos(t\ln p)$ pode zerar. Para $p^2$, $L_t=1+e^{2it\ln p}$ zera em $t=\pi/(2\ln p)$, quando $F_t=-1$.
- Para 6, $R(6)=0$ e $L_0(6)=2$. A anulação discreta não se transfere automaticamente.
- Comparar $|L_t|/L_0$ em 1, 5, 6, 9, 12 e 16. Registrar máximos, mínimos e retornos próximos ao vetor inicial com passo, intervalo e tolerância explícitos. Separar recorrência aproximada de período exato.
- Comparar janelas de mesma largura nas ordenadas de zeros e em pontos de controle fixados antes da análise. Um mínimo numérico não prova anulação. As ordenadas servem como parâmetros reais do polinômio finito.
