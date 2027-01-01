# Quantas colunas da tabela em ℤ bastam para prever a próxima?

INV-0003 · QST-0004 · [INB-0050](../inbox/2027-01-01-INB-0050.md) · proposta para revisão independente. Originalidade não avaliada.

Com oito camadas, esconda os cabeçalhos e compare 8 a 12 com 968 a 972. As marcas e setas coincidem. Depois vem 13 no primeiro trecho e 973 no segundo. A camada 7 fica vazia em 13 e aponta para baixo em 973, pois $973=7\cdot139$. Olhando uma coluna a mais para trás vemos 7 contra 967. Essa diferença é suficiente para decidir se haverá alguma marca interna em **qualquer** trecho de seis colunas com esse corte.

## Observação

Fixamos $A\ge2$ e linhas identificadas $1\le a\le A$ sobre todos os inteiros, inclusive antes de $a^2$. Em cada coluna $n$ observamos uma das duas palavras vetoriais

$$B_a(n)=[a\mid n],\qquad C_a(n)=
\begin{cases}i^{n/a}&a\mid n,\\0&\text{célula vazia}.\end{cases}$$

A origem angular é comum, com seta à direita no zero. As quatro direções seguem direita, cima, esquerda, baixo. A fase completa $z_a(n)=\exp(i\pi n/(2a))$ avança por multiplicação por $z_a(1)$. Guardar apenas as posições cardinais apaga as fases intermediárias. Esse recorte difere dos relógios completos de THM-0029 e THM-0034. Excluímos distâncias, números, classificação, destaque de quadrado e qualquer outra pista.

A janela contém as colunas $t-L,\ldots,t-1$ em ordem, com $L\ge1$ e $t$ oculto. Buscamos o menor $L$ que assegura resposta única para todo $t\in\mathbb Z$.

## 1. Alguma camada interna vai acender?

Se $P$ é o maior primo até $A$, o mínimo para decidir se todas as linhas de 2 a $A$ estarão vazias é **$P-1$**, tanto em B como em C.

Para cada primo $p\le A$, a linha $p$ acenderá se e somente se permaneceu vazia nas últimas $p-1$ colunas. Basta examinar essas linhas, pois toda marca interna implica uma marca prima. Isso também cobre $t=0$.

Para provar a necessidade quando $P>2$, tome $D=4\,\mathrm{mmc}\{a\le A:P\nmid a\}$. Pelo teorema chinês dos restos podemos escolher $t,t'$ ambos congruentes a 1 módulo $D$, com resíduos respectivos 0 e $P-1$ módulo $P$. Todas as linhas sem fator $P$ coincidem até nas setas. Nas últimas $P-2$ colunas nenhuma linha múltipla de $P$ acende. Em $t$ acende $P$, em $t'$ nenhuma linha interna acende. Para $P=2$ um passo basta e uma janela vazia não distingue 1 de 2.

No intervalo $A<t<(A+1)^2$, ausência interna equivale a primalidade, pois todo composto ali tem divisor entre 2 e $A$. O mínimo acima vale sobre todas as fases. Restringir os candidatos a esse intervalo pode mudar o mínimo. Por exemplo, 121 passa sem marcas internas com $A=8$.

## 2. A coluna completa e o número de janelas

Escreva $M=\mathrm{mmc}(1,\ldots,A)$, $E_p=\max\{j:p^j\le A\}$ para primos $p\le A$ e

$$F_p(L)=1+\sum_{j=1}^{E_p}\min(L,p^j-p^{j-1}).$$

As contagens propostas de janelas distintas são

$$N_B(L)=\prod_{p\le A} F_p(L),\qquad
N_C(L)=\left(4+2\sum_{j=1}^{E_2}\min(L,2^j)\right)\prod_{2<p\le A}F_p(L).$$

Todos os produtos percorrem primos. Os períodos mínimos são $M$ e $4M$, respectivamente, pois cada linha tem período mínimo $a$ ou $4a$. Se janelas iguais sempre dão a mesma próxima coluna, por iteração dão o mesmo futuro infinito. Pela periodicidade, os pontos de partida então coincidem módulo o período mínimo. A recíproca é imediata. Assim o primeiro comprimento em que a contagem atinge o período é o mínimo procurado.

### Prova da contagem binária

Basta guardar as linhas das potências primas, pois a presença na linha composta exige e basta a presença em todas as suas potências primas máximas. As escolhas de resíduos para primos distintos são independentes pelo teorema chinês dos restos.

Fixe $p$ e acrescente $q=p^j$ depois de seus níveis inferiores. Uma marca no atraso $s$ identifica $t\equiv s\bmod q$. Agrupe os resíduos módulo $q$ pelo resíduo pai módulo $h=q/p$. Todo pai visitado por algum atraso $1\le s\le L$ já está isolado pela linha $h$ (trivial se $h=1$). Se esse pai tem $k$ filhos distintos visitados, cada um fica isolado e os filhos restantes, se houver, ficam juntos. O ganho é $\min(k,p-1)$. Pais não visitados não dão ganho. Os atrasos consecutivos distribuem-se pelos $h$ pais com contagens que diferem em no máximo um, visitando filhos distintos até completar $p$. Logo o ganho total é $\min(L,h(p-1))$. Partindo de uma classe obtemos $F_p$.

### Prova da contagem orientada

A linha 1 já revela $t\bmod4$. Em uma linha ímpar ocupada no atraso $s$, a direção é determinada por $(t-s)a^{-1}\bmod4$. Para $a=2^j d$ com $d$ ímpar, a ocupação vem das potências primas e a direção vem do expoente da seta de $2^j$ multiplicado por $d^{-1}$ módulo 4. Assim as linhas ímpares só acrescentam a informação binária, independente dos resíduos de potência de dois.

Ao acrescentar $q=2^j$ temos $\min(L,q)$ resíduos visitados módulo $q$. Para cada um deles os dois resíduos correspondentes módulo $2q$ já estão isolados pela seta da linha $q/2$ no mesmo atraso. Cada um se divide em dois módulo $4q$ pela seta da linha $q$, e antes dessa linha nenhum nível inferior distinguia os dois. Resíduos não visitados não se subdividem. Isso dá o ganho $2\min(L,q)$ a partir das quatro classes iniciais.

### Consequência

Por saturação dos fatores, com máximo vazio igual a zero,

$$L_B=\max_{p^j\le A}(p^j-p^{j-1}),\quad
L_C=\max\left(2^{E_2},\max_{p^j\le A,\ p>2}(p^j-p^{j-1})\right),\quad j\ge1.$$

| Camadas | Ausência interna | Próxima B | Próxima C | Período de C |
|---:|---:|---:|---:|---:|
| 4 | 2 | 2 | 4 | 48 |
| 8 | 6 | 6 | 8 | 3360 |
| 12 | 10 | 10 | 10 | 110880 |

Com oito camadas, 8 e 1688 têm sete colunas orientadas anteriores idênticas. Ambos acendem a linha 8, um para cima e outro para baixo. A diferença entre os mínimos decorre de exigir também a próxima direção. Quem vê C sempre pode apagar as setas para prever B.

## Reprodução e limites

Execute `python3 experiments/python/qst0004_windows.py` na raiz e compare com o [resultado](../../experiments/results/qst0004_windows.json). Para cada corte de 2 a 12 o script percorre um período inteiro de cada modelo, inclusive janelas que cruzam a origem. Agrupa as janelas por igualdade literal, compara os sucessores e testa as fórmulas. Em cada lista counts o primeiro elemento corresponde a $L=1$. O custo da enumeração cresce com o período.

A revisão deve conferir a separação dos resíduos no passo diádico e os mínimos sob restrição do intervalo. As demais propostas de #84 sobre áreas e momentos ficam em triagem. Sem certificação Lean ou conclusão sobre a distribuição dos primos.
