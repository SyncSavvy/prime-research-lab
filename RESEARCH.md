# RESEARCH.md — Programa Científico do Prime Research Lab

Este documento resume as **12 linhas permanentes de investigação** e sua conexão direta com a agenda de **Geometria Multiplicativa** de Mateus Nunes (Frentes A–F de `prompt.txt`).

## Frentes Prioritárias (A–F)

- **A — Monoide Comutativo Livre (`DEF-0002`, `THM-0002`, `INV-0001`):** $v : \mathbb{Z}_{>0} \to \mathbb{N}^{(\mathbb{P})}$, $v(n) = (\nu_p(n))_p$, $\Phi(a) = \prod_p p^{a_p}$, $v(1)=0$, $v(mn)=v(m)+v(n)$. Distinção estrita: monoide livre, não espaço vetorial sobre um corpo.
- **B — Translações Primas (`DEF-0003`, `LEM-0001`, `INV-0001`):** $T_p(a) = a + e_p$, $S_p(n) = pn$, conjugação $v(S_p(n)) = T_p(v(n))$, iteração $T_p^k(a) = a + k e_p$, comutatividade.
- **C — Adição Transportada (`DEF-0004`, `LEM-0002`, `CON-0001`, `INV-0002`):** $a \oplus b = v(\Phi(a) + \Phi(b))$, não-linearidade ($v(2) \oplus v(3) = v(5)$), fatoração do suporte comum $g = \min(a,b)$ e emergência de novos suportes primos.
- **D — Geometria dos Divisores (`DEF-0005`, `THM-0003`, `LEM-0003`, `INV-0003`):** Pares $(d, n/d)$ na hipérbole $xy=n$, circunferências $x^2+y^2 = d^2+(n/d)^2$, contagem $c(n) = \lceil \tau(n)/2 \rceil$, caso de fronteira $n=1$ no filtro $\lfloor 1/c(n) \rfloor$ e bijeção com $k^2 - h^2 = 4n$.
- **E — Ponte Analítica (`THM-0004`, `DEF-0006`, `THM-0005`, `INV-0004`):** Para $\operatorname{Re}(s) > 1$, $\sum c(n)n^{-s} = (\zeta(s)^2 + \zeta(2s))/2$, distinção entre $\zeta(s)$ e $P(s) = \sum_{n \ge 2} \lfloor 1/c(n) \rfloor n^{-s}$ (fronteira natural em $\operatorname{Re}(s)=0$).
- **F — Distribuição de Primos e Problemas Abertos (`OPN-0001`, `OPN-0002`):** Conexão com $\pi(x)$, Produto de Euler, Hipótese de Riemann e Conjectura abc, sem alegações indevidas de resolução.

## Índice das 12 Linhas Permanentes

1. Fundamentos dos números naturais e inteiros positivos (`src/content/docs/fundamentals/natural-numbers.mdx`)
2. Teorema fundamental da aritmética (`src/content/docs/fundamentals/fundamental-theorem.mdx`)
3. Geometria multiplicativa dos inteiros positivos (`src/content/docs/multiplicative-geometry/exponent-space.mdx`)
4. Representação multidimensional por expoentes primos (`src/content/docs/multiplicative-geometry/exponent-space.mdx`)
5. Operadores de translação elementar (`src/content/docs/multiplicative-geometry/translation-operators.mdx`)
6. Interação entre adição aritmética e multiplicação (`src/content/docs/multiplicative-geometry/addition-vs-multiplication.mdx`)
7. Geometria dos divisores e famílias de circunferências (`src/content/docs/divisor-geometry/divisor-circles.mdx`)
8. Hipérboles e critérios de primalidade (`src/content/docs/divisor-geometry/hyperbolas-primality.mdx`)
9. Séries de Dirichlet (`src/content/docs/analytic-number-theory/dirichlet-series.mdx`)
10. Produto de Euler e função zeta de Riemann (`src/content/docs/analytic-number-theory/euler-product-zeta.mdx`)
11. Distribuição dos números primos (`src/content/docs/analytic-number-theory/prime-distribution.mdx`)
12. Problemas em aberto da teoria dos números (`src/content/docs/analytic-number-theory/open-problems.mdx`)
