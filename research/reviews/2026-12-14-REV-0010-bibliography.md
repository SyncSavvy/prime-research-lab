# Relatório Bibliográfico — Geometria Intrínseca do Espectro Aritmético e Critérios da Linha Crítica (`INV-0008` / `REV-0010`)

- **Data:** 2026-12-14
- **Escopo:** Enquadramento rigoroso na literatura publicada para distinguir (a) fatos clássicos conhecidos, (b) reformulações modernas equivalentes à Hipótese de Riemann e (c) elementos específicos da formulação de `INV-0008` com potencial de originalidade didática ou técnica.

---

## 1. Geometria da Informação, Estado Coerente Aritmético e Gás de Riemann

1. **F. Nielsen (2021/2022)**, *"A note on some information-theoretic divergences between Zeta distributions"*, arXiv:2104.10548 (e trabalhos subsequentes em *Entropy* / geometria da informação de leis de potência discretas).
   - **O que já é conhecido:** A família de distribuições zeta $p_n(s) = n^{-s}/\zeta(s)$ ($s > 1$) forma uma família exponencial discreta com parâmetro natural $\theta = s$, função cumulante $\ln\zeta(s)$, métrica de informação de Fisher $I(s) = (\ln\zeta)''(s) = \operatorname{Var}(\ln n) = V(s)$ e ligação direta com a função de von Mangoldt $\Lambda(n)$.
2. **B. Julia (1990)**, *"Statistical theory of numbers"*, em *Number Theory and Physics* (Springer Proc. Phys. 47, pp. 276–293); **D. Spector (1990)**, *Comm. Math. Phys.* 127, 239–252; **J.-B. Bost & A. Connes (1995)**, *Selecta Math.* 1, 411–457.
   - **O que já é conhecido:** O gás de Riemann (primons) associa o espaço de Hilbert $\mathcal{H} = \ell^2(\mathbb{Z}_{>0})$ ao Hamiltoniano $H\lvert n\rangle = (\ln n)\lvert n\rangle$, função de partição $\zeta(\beta)$ e entropia termodinâmica $H(\beta) = \ln\zeta(\beta) - \beta(\ln\zeta)'(\beta)$ satisfazendo $H'(\beta) = -\beta\,\operatorname{Var}(H)$.
3. **Métrica de Fubini–Study de estados coerentes de famílias exponenciais:**
   - A extensão 2D $(s,t) \mapsto \Psi_n(s,t) = n^{-s/2+it}/\sqrt{\zeta(s)}$ é um mergulho holomorfo (em $w = s/2 - it$) em $\mathbb{P}(\ell^2)$ cuja métrica de Fubini–Study $d\ell^2 = V(s)(ds^2/4 + dt^2)$ combina a informação de Fisher em $s$ com a fase unitária em $t$. Para um único fator geométrico $(1 - p^{-s})^{-1}$, trata-se do pullback da métrica hiperbólica de Poincaré no disco unitário $|w| < 1$ (curvatura constante $-4$ na normalização $\|d\Psi\|^2 - |\langle\Psi, d\Psi\rangle|^2$).
4. **S. W. Golomb (1976)**, *"Formulas for the next prime"*, *Pacific J. Math.* 63(2), 401–404; **A. Kawalec (2020)**, recorrências e fórmulas assintóticas/espectrais para primos e zeros via somas de potências / derivadas de $\zeta$.
   - **O que já é conhecido:** Extrair o próximo primo $q$ a partir do limite $s \to \infty$ de $\zeta(s)$ (ou de quocientes de $\zeta$ após remover fatores de Euler conhecidos) é clássico desde Euler/Golomb. O que a Parte I adiciona de específico é o **lema de reconstrução usando apenas a curvatura gaussiana $K_P(s)$** (sem fornecer $V$ nem $\zeta$ diretamente, exigindo $|P| \ge 2$ e a escala $s$ conhecida) e o **cancelamento exato de $\pi$** via segunda diferença $D(s) = \zeta(s-2)\zeta(s+2)/\zeta(s)^2 \in \mathbb{Q}$.
5. **E. L. Post (1930)**, *Trans. AMS* 32, 723–781; **D. V. Widder (1934)**, *Trans. AMS* 36, 107–200; **NIST DLMF §§ 25.2, 25.6, 25.10, 27.4**.
   - **O que já é conhecido:** Fórmula de inversão real de Laplace (Post–Widder), expansão de Hadamard para $(\ln\zeta)''$, números de Bernoulli para $\zeta(2k)/\pi^{2k}$ e fórmula explícita de Riemann–von Mangoldt.

---

## 2. Problema dos Momentos de Stieltjes, Critério de Li, Laguerre–Pólya e Linha Crítica (Fase 6)

6. **T.-J. Stieltjes (1894–1895)**, *"Recherches sur les fractions continues"*, *Ann. Fac. Sci. Toulouse* 8–9; **H. Hamburger (1920)**; **J. A. Shohat & J. D. Tamarkin (1943)**, *The Problem of Moments*; **N. I. Akhiezer (1965)**, *The Classical Moment Problem*.
   - **Resultado central:** Uma sequência real $(m_k)_{k \ge 0}$ é a sequência de momentos de uma medida de Borel positiva em $[0, \infty)$ se, e somente se, as matrizes de Hankel $H_r = (m_{i+j})_{0 \le i,j < r}$ e $H'_r = (m_{i+j+1})_{0 \le i,j < r}$ forem semidefinidas positivas para todo $r \ge 1$ (e estritamente positivas quando o suporte é infinito).
   - **Funções de Stieltjes / Pick / Herglotz (Nevanlinna–Pick):** Funções analíticas em $\mathbb{C} \setminus (-\infty, 0]$ que mapeiam o semiplano superior em si mesmo (ou no inferior, conforme sinal) admitem representação integral $\int_0^\infty \frac{d\mu(t)}{z+t}$. Para $G(z) = F'(z)/F(z)$ com $F(z) = \xi(\tfrac{1}{2}+\sqrt{z})$, $G$ pertence à classe de Stieltjes se e somente se todos os zeros de $F$ estiverem em $(-\infty, 0)$, isto é, **exatamente se RH vale**.
7. **G. Pólya (1927)**; **G. Csordas, T. S. Norfolk & R. S. Varga (1986)**, *"The Riemann hypothesis and the Turán inequalities"*, *Trans. AMS* 296, 521–541; **M. Griffin, K. Ono, L. Rolen & D. Zagier (2019)**, *"Jensen polynomials for the Riemann zeta function and other sequences"*, *PNAS* 116(23), 11103–11110.
   - **Resultado central:** RH equivale a $\xi(\tfrac{1}{2}+it)$ pertencer à **classe de Laguerre–Pólya** $\mathcal{LP}$, o que equivale à hiperbolicidade (todas as raízes reais) de **todos** os polinômios de Jensen $J^{d,n}$ associados aos coeficientes de Taylor de $\xi(\tfrac{1}{2}+w)$ (para $d=2$, recai nas desigualdades de Turán $a_k^2 \ge \frac{k+1}{k} a_{k-1} a_{k+1}$, provadas para todo $k$ em 1986; Griffin–Ono–Rolen–Zagier provaram para cada grau $d$ fixo e $n$ suficientemente grande, mas o conjunto completo de todos os pares $(d,n)$ permanece aberto e equivalente a RH).
8. **J. B. Keiper (1992)**, *Math. Comp.* 58, 765–773; **X.-J. Li (1997)**, *"The positivity of a sequence of numbers and the Riemann hypothesis"*, *J. Number Theory* 65, 325–333; **E. Bombieri & J. C. Lagarias (1999)**, *"Complements to Li's criterion for the Riemann hypothesis"*, *J. Number Theory* 77, 274–287.
   - **Resultado central:** $\text{RH} \iff \lambda_n > 0\ \forall n \ge 1$, onde $\lambda_n = \sum_\rho [1 - (1 - 1/\rho)^n]$. Bombieri–Lagarias mostraram que o critério de Li é equivalente à **positividade de Weil (1952)** para uma família específica de funções teste.
9. **A. Weil (1952)**, *"Sur les 'formules explicites' de la théorie des nombres premiers"*, *Comm. Sém. Math. Univ. Lund*.
   - **Resultado central:** RH equivale à positividade da distribuição explícita $W(f * \tilde{f}) \ge 0$ para toda função teste suave de suporte compacto.
10. **A. Voros (2003, 2006)**, *"Zeta functions for the Riemann zeros"*, *Ann. Inst. Fourier* 53(3), 665–699, e *"Sharpenings of Li's criterion for the Riemann hypothesis"*, *Math. Phys. Anal. Geom.* 9, 53–63.
    - **Resultado central:** Introduz sistematicamente as funções zeta secundárias sobre os zeros $\sum_\rho \rho^{-s}$ e $\sum_{\gamma>0} \gamma^{-s}$ — nossos momentos $m_k = \sum_{\gamma>0} m_\gamma \gamma^{-(2k+2)}$ são **precisamente os valores pares** da função zeta secundária de Voros em $s = 2k + 2$!
11. **H. Davenport & H. Heilbronn (1936)**, *"On the zeros of certain Dirichlet series"*, *J. London Math. Soc.* 11, 181–185 e 307–312.
    - **Contraexemplo clássico decisivo para a Fase 6A:** Constrói uma série de Dirichlet $D(s)$ que satisfaz a equação funcional exata do tipo Riemann $\Xi_D(s) = \Xi_D(1-s)$, é real em $\mathbb{R}$, **não** possui produto de Euler, e possui infinitos zeros fora da linha crítica (inclusive com $\operatorname{Re}(s) > 1$). Prova conclusivamente que simetria funcional sem estrutura aritmética multiplicativa não obriga $\operatorname{Re}(\rho) = 1/2$.
12. **M. V. Berry & J. P. Keating (1999)**, *SIAM Review* 41(2), 236–266; **A. Connes (1999)**, *Selecta Math.* 5, 29–106; **C. M. Bender, D. C. Brody & M. P. Müller (2017)**, *Phys. Rev. Lett.* 118, 130201 (e a crítica de **J. V. Bellissard (2017)**, arXiv:1704.02644).
    - **Situação do programa de Hilbert–Pólya (Fase 6C):** Permanece inteiramente em aberto construir um operador autoadjunto genuíno, independente dos zeros, cujo espectro coincida com $\{\gamma_n\}$. O operador $xp$ de Berry–Keating enfrenta obstruções de domínio/condições de contorno; a construção $\mathcal{PT}$-simétrica de Bender–Brody–Müller (2017) não resolveu a autoadjunção rigorosa no espaço de Hilbert nem a biunivocidade do espectro (Bellissard 2017); a abordagem adélica de Connes obtém uma fórmula de traço de absorção cuja positividade equivale à positividade de Weil (e portanto à própria RH).

---

## 3. Síntese Honesta sobre Originalidade

- **Clássico / conhecido na literatura:** Família exponencial zeta e métrica de Fisher $V(s)=(\ln\zeta)''$ (Nielsen 2021); termodinâmica $H'=-sV$ (Julia/Spector 1990); fórmulas de próximo primo via $\zeta(s)$ (Golomb 1976); inversão de Post–Widder (1930–1934); extração de zeros via derivadas de $\ln\zeta$ em $s=2$ (Keiper/Kawalec); equivalências RH ↔ Stieltjes–Hankel / Li / Laguerre–Pólya / Turán / Jensen / Weil / zeta secundária de Voros.
- **Potencial de originalidade técnica/unificadora (sujeito a busca bibliográfica adicional antes de qualquer reivindicação formal):**
  1. A **identificabilidade inversa do conjunto de primos $P$ ($|P| \ge 2$) puramente pelo perfil da curvatura gaussiana intrínseca $K_P(s)$** via o lema $K_P - K_A \sim -2r^2(r-1)^2 e^{(2a-b)s}$ e a equação integral de Liouville $u(s) = 2\ln a - as - \frac{1}{2}\int_s^\infty (v-s)K(v)e^{u(v)}\,dv$.
  2. A **observação geométrica da singularidade removível de $K(s)$ em $s = 1$** ($K(1) = -4$, ampliando o raio de convergência em $s = 2$ de $R_V = 1$ para $R_K \approx 2{,}30$) e o **limiar exato de mergulho isométrico de revolução** $s_{\text{crit}} \approx 4{,}009364$ ($|V'(s)| = V(s)$) estabelecidos nesta revisão adversarial.
  3. O **algoritmo racional livre de $\pi$** via $D(s) = \zeta(s-2)\zeta(s+2)/\zeta(s)^2$ com cota explícita certificada em $\mathbb{Q}$ para $q \le 100, s \ge 1024$.
