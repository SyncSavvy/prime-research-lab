# Relatório Bibliográfico — Revisão da Parte VI de `INV-0009` e Obstruções Além da Ordem 128 (`REV-0011`)

- **Data:** 2026-12-15
- **Vínculo:** `INV-0009` (Parte VI — `INB-0017`, `SES-0024`), `REV-0011`, `SES-0025`
- **Escopo:** Referências primárias verificadas que fundamentam (a) a verificação incondicional de altura finita usada na Parte VI, (b) as equivalências clássicas entre positividade infinita de Hankel/Stieltjes, positividade total, operadores de Jacobi, critério de Weil, espaços de de Branges e a Hipótese de Riemann, e (c) a teoria de funções de Christoffel que explica o crescimento linear $O(d)$ vs. quadrático $O(d^2)$ dos envelopes de interpolação.

---

## 1. Verificação Numérica Incondicional dos Zeros de $\zeta(s)$ e Produto de Hadamard

1. **D. J. Platt & T. S. Trudgian (2021)**, *"The Riemann hypothesis is true up to $3\cdot 10^{12}$"*, *Bulletin of the London Mathematical Society* 53(3), 792–797 (arXiv:2004.09765).
   - **Papel em `INV-0009` Parte VI:** Único insumo numérico externo sobre zeros de $\zeta(s)$ usado para justificar incondicionalmente que todos os primeiros $12{,}363{,}153{,}437{,}138$ zeros não triviais com $0 < \operatorname{Im}(\rho) \le 3\times 10^{12}$ são simples e satisfazem $\operatorname{Re}(\rho) = 1/2$. A Parte VI usa o recorte conservador $T = 2\times 10^{12} < 3\times 10^{12}$.
2. **H. M. Edwards (1974)**, *Riemann's Zeta Function*, Academic Press / Dover; **H. Davenport (2000)**, *Multiplicative Number Theory* (3rd ed., Springer GTM 74); **E. C. Titchmarsh (1986)**, *The Theory of the Riemann Zeta-Function* (2nd ed., rev. D. R. Heath-Brown, Oxford University Press).
   - **Papel:** Fatoração de Hadamard de $\xi(s)$, ordem $1$, gênero $1$ em $s$ (e ordem $1/2$, gênero $0$ em $z = (s - 1/2)^2$ após pareamento $(\rho, 1-\rho)$), fórmula de Riemann–von Mangoldt e cotas explícitas para $\psi(s) = \Gamma'(s)/\Gamma(s)$.

---

## 2. Problema de Momentos de Stieltjes, Positividade Total e Operadores de Jacobi

3. **T.-J. Stieltjes (1894–1895)**, *"Recherches sur les fractions continues"*, *Annales de la Faculté des Sciences de Toulouse* 8 (1894), J1–J122; 9 (1895), A1–A47.
   - **Papel:** Uma sequência real $(m_k)_{k \ge 0}$ provém de uma medida positiva em $[0, \infty)$ (com suporte infinito) se e somente se as matrizes de Hankel $H_r = (m_{i+j})_{0 \le i,j < r}$ e deslocadas $H'_r = (m_{i+j+1})_{0 \le i,j < r}$ forem estritamente positivas para todo $r \ge 1$. Aplicado a $G(z) = F'(z)/F(z)$, estabelece a equivalência exata: $H_{r,k}(a) \succ 0\ \forall r \ge 1, k \in \{0,1\} \iff$ todos os zeros de $F(z)$ são reais e $\le a$.
4. **F. R. Gantmacher & M. G. Krein (1937)**, *"Sur les matrices complètement non négatives et oscillatoires"*, *Compositio Mathematica* 4, 445–476; **S. Karlin (1968)**, *Total Positivity*, Vol. I, Stanford University Press; **A. Pinkus (2009/2010)**, *Totally Positive Matrices*, Cambridge Tracts in Mathematics 181, Cambridge University Press (Seção 4.6: matrizes de Hankel).
   - **Papel (Avenida 3):** Uma matriz de Hankel infinita $(m_{i+j})_{i,j \ge 0}$ é totalmente positiva (todos os menores $p\times p$, inclusive não principais, são estritamente positivos) se e somente se $(m_k)$ for uma sequência de momentos de Stieltjes com suporte infinito em $(0, \infty)$. Assim, positividade total de $H_\infty(a)$ é **exatamente equivalente** à Hipótese de Riemann — não uma condição mais fraca nem mais forte do que $H_r, H'_r \succ 0$ para todo $r$.
5. **N. I. Akhiezer (1965)**, *The Classical Moment Problem and Some Related Questions in Analysis*, Oliver & Boyd; **J. A. Shohat & J. D. Tamarkin (1943)**, *The Problem of Moments*, AMS Mathematical Surveys 1; **B. Simon (1998)**, *"The classical moment problem as a self-adjoint finite difference operator"*, *Advances in Mathematics* 137(1), 82–203.
   - **Papel (Avenidas 2 e 4):** Associa a qualquer sequência estritamente positiva de momentos um operador tridiagonal simétrico de Jacobi $J$ em $\ell^2(\mathbb{N})$ com subdiagonais $b_n^2 = D_{n+1} D_{n-1} / D_n^2 > 0$. Para a medida espectral de $F(z)$ em $(0, \gamma_1^{-2}]$ (compactamente suportada), $J$ é limitado e automaticamente autoadjunto *se* $b_n^2 > 0$ para todo $n \ge 1$ — mas a positividade de todos os $b_n^2$ pressupõe $D_r > 0\ \forall r$, isto é, a própria RH.

---

## 3. Polinômios Ortogonais e Funções de Christoffel

6. **P. Nevai (1986)**, *"Géza Freud, orthogonal polynomials and Christoffel functions. A case study"*, *Journal of Approximation Theory* 48(1), 3–167.
7. **V. Totik (2000)**, *"Asymptotics for Christoffel functions for general measures on the real line"*, *Journal d'Analyse Mathématique* 81, 283–303; **B. Simon (2008)**, *"The Christoffel–Darboux kernel"*, em *Perspectives in Partial Differential Equations, Harmonic Analysis and Applications*, AMS Proc. Sympos. Pure Math. 79, pp. 295–335.
   - **Papel (Avenida 1):** O menor valor possível da constante de avaliação pontual $B_{\text{opt}}(d, w) = \sup_{P \in \mathcal{P}_{d-1}} |P(w)|^2 / \int |P|^2 x\,d\nu(x)$ é exatamente o núcleo reprodutor (inverso da função de Christoffel) $K_d(w, w) = \sum_{n=0}^{d-1} \varphi_n(w)^2$. Como a densidade assintótica dos nós $x_n = (a+\gamma_n^2)^{-1}$ perto da origem obedece $d\mu(x) = x\,d\nu(x) \sim \frac{\ln(1/x)}{8\pi}\,x^{-1/2}\,dx$ (expoente de Jacobi $\beta = -1/2$ em $x = 0$), a teoria de Nevai–Totik prevê crescimento **linear** $K_d(0,0) = O(d)$ (sujeito a fator logarítmico fraco), explicando quantitativamente por que a matriz de Gram em `deslocamentos.py` atingiu $B = 65{,}23$ em $d = 128$ contra $3{,}17\times 10^9$ da interpolação de Lagrange (crescimento quadrático $O(d^2)$ via produto de Wallis).

---

## 4. Critério de Weil, Critério de Li, Espaços de de Branges e Zeta Secundária

8. **A. Weil (1952)**, *"Sur les 'formules explicites' de la théorie des nombres premiers"*, *Comm. Sém. Math. Univ. Lund*, Tome Supplémentaire, 252–265; **E. Bombieri (2000)**, *"Remarks on Weil's quadratic functional in the theory of prime numbers, I"*, *Rend. Mat. Acc. Lincei* (9) 11, 183–233.
   - **Papel (Avenida 5):** A positividade de $H_{r,k}(a)$ para todo $r$ e $k \in \{0,1\}$ equivale à positividade da distribuição explícita de Weil restrita a uma família explícita de funções-teste racionais em $\gamma^2$ (ou transformadas de Fourier exponenciais).
9. **X.-J. Li (1997)**, *"The positivity of a sequence of numbers and the Riemann hypothesis"*, *Journal of Number Theory* 65(2), 325–333; **E. Bombieri & J. C. Lagarias (1999)**, *"Complements to Li's criterion for the Riemann hypothesis"*, *Journal of Number Theory* 77(2), 274–287; **A. Voros (2003)**, *"Zeta functions for the Riemann zeros"*, *Annales de l'Institut Fourier* 53(3), 665–699.
   - **Papel:** Conecta os momentos $m_k = c_k(0) = \sum_{\gamma>0} m_\gamma \gamma^{-2k-2}$ diretamente aos valores pares da função zeta secundária de Voros e enquadra critérios de positividade infinita na classe de equivalências conhecidas de RH.
10. **L. de Branges (1968)**, *Hilbert Spaces of Entire Functions*, Prentice-Hall; **J. B. Conrey & X.-J. Li (2000)**, *"A note on some positivity conditions related to zeta- and $L$-functions"*, *International Mathematics Research Notices* 2000(18), 929–940 (arXiv:math/9812166); **J. C. Lagarias (2006)**, *"Hilbert spaces of entire functions and Dirichlet $L$-functions"*, em *Frontiers in Number Theory, Physics, and Geometry I* (Springer), pp. 367–379 (arXiv:math/0411145).
    - **Papel (Avenida 6):** Conrey e Li demonstraram explicitamente que a condição de positividade exigida pelo teorema estrutural de de Branges **falha** para $\xi(1 - iz)$ e para $L$-funções de Dirichlet (mesmo sob RH!), mostrando que a abordagem de de Branges não elimina a barreira da positividade sem reformulação estrutural profunda (Lagarias 2006).

---

## 5. Síntese de Originalidade e Status na Literatura (`REV-0011`)

| Elemento | Classificação Honesta |
|---|---|
| Equivalência $H_{r,k}(a) \succ 0\ \forall r \iff \text{RH}$ | **Clássico / Conhecido** (Stieltjes 1894, Hamburger 1920, Voros 2003) |
| Positividade total infinita de $H_\infty(a) \iff$ Stieltjes $\iff$ RH | **Clássico / Conhecido** (Gantmacher–Krein 1937, Karlin 1968, Pinkus 2009) |
| Falha da condição de positividade de de Branges para $\xi$ | **Conhecido** (Conrey–Li 2000; Lagarias 2006) |
| Certificação incondicional uniforme em $a \in [0, 9/4]$ e todo $k \ge 0$ de $H_{r,k}(a) \succ 0$ via cancelamento de $a$ na interpolação de Lagrange + Platt–Trudgian (`INB-0017`) | **Construção técnica original e válida** dentro do paradigma de verificação de altura finita ($r = 128$ em `INB-0017`) |
| Aperfeiçoamento em 4× da cota incondicional de cauda ($\varepsilon_{\text{sharp}} = \frac{3\ln T}{2T}$), redução do corte de $Q_k^{(N)}$ para $N \ge 10^{5.6 + 3.4k}$, explicação pelo produto de Wallis/Christoffel e extensão certificada incondicional para $r = 160$ e **$r = 256$** (`REV-0011`) | **Contribuição técnica original desta revisão independente**, estritamente incondicional (dependente apenas de Platt–Trudgian 2021) |
| Teorema da Barreira de Altura Finita (impossibilidade lógica de remover a cota finita em $r$ usando apenas zeros até $T$ + massa de cauda) | **Proposição estrutural rigorosa**, formalizando exatamente por que $r \to \infty$ exige nova aritmética equivalente a RH |
