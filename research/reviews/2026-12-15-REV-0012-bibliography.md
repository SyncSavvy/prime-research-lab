# Relatório Bibliográfico — `INV-0009` Parte X: Geometria das Translações Multiplicativas, Estabilidade Espectral e Auditoria de Ordem 256 (`REV-0012`)

- **Data:** 2026-12-15
- **Vínculo:** `INV-0009` (Parte X), `REV-0012`, `SES-0026` (preservando integralmente `REV-0011` / Parte VI)
- **Escopo:** Referências primárias verificadas cobrindo (1) o critério de Nyman–Beurling–Báez-Duarte, (2) estabilidade de equações de renovação de Volterra e passividade de Kronecker–Bohr, (3) primos generalizados de Beurling com grandes oscilações, (4) a fórmula de Riemann–Siegel com cota explícita de Gabcke (1979) usada para certificação puramente intervalar de ordem 256, e (5) comparação estrutural honesta com os desenvolvimentos de Alpöge, Sernau e Rubinstein (nov. 2026), sem importar RH como hipótese.

---

## 1. Critério de Nyman–Beurling e Isomorfismo com Translações Multiplicativas

1. **B. Nyman (1950)**, *On the One-Dimensional Translation Group and Semi-Group in Certain Function Spaces*, Tese de Doutorado, Universidade de Uppsala.
2. **A. Beurling (1955)**, *"A closure problem related to the Riemann zeta-function"*, *Proceedings of the National Academy of Sciences* 41(5), 312–314.
3. **L. Báez-Duarte (2003)**, *"A strengthening of the Nyman–Beurling criterion for the Riemann hypothesis"*, *Rendiconti Lincei — Matematica e Applicazioni* (9) 14(1), 5–11 (arXiv:math/0202141).
   - **Papel na Parte X:** Sob a isometria unitária $(\mathcal{U}f)(t) = e^{-t/2}f(e^{-t}) : L^2((0,\infty), dx) \xrightarrow{\sim} L^2(\mathbb{R}, dt)$, a dilatação $D_n f(x) = f(nx)$ de Nyman–Beurling–Báez-Duarte conjuga-se **exatamente** ao operador de translação ponderado $n^{-1/2} U(\log n)$ da Parte X. A diferença estrutural decisiva é que Nyman–Beurling otimiza coeficientes arbitrários $c_n^{(N)}$ em $L^2$, enquanto a Parte X fixa o inverso exato de Möbius $T_\mu$ aplicado à janela suave rapidamente decrescente $J_q$, trocando distância $L^2$ global pela taxa de crescimento (expoente de Lyapunov) da energia local $E(T)$.

---

## 2. Fórmula Explícita, Somas de Möbius, Oscilações e Equações de Renovação

4. **J. E. Littlewood (1914)**, *"Sur la distribution des nombres premiers"*, *C. R. Acad. Sci. Paris* 158, 1869–1872; **A. Selberg (1943)**, *"On the normal density of primes in small intervals, and the difference between consecutive primes"*, *Arch. Math. Naturvid.* 47(6), 87–105.
   - **Papel na Parte X:** Mostra por que, para janelas descontínuas (como $C = \mathbf{1}_{[0, L]}$), $H_q(t)$ **não** é limitado mesmo sob RH ($\Omega(\log\log t)$, cota superior $O(t^2)$), enquanto a energia média quadrática local $E(T)$ mantém crescimento polinomial (equivalência fina entre limitação pontual vs. crescimento polinomial de $E(T)$).
5. **G. Gripenberg, S.-O. Londen & O. Staffans (1990)**, *Volterra Integral and Functional Equations*, Encyclopedia of Mathematics and Its Applications 34, Cambridge University Press.
   - **Papel na Parte X:** Fundamenta a análise de estabilidade $L^2_\sigma$ da equação causal de renovação $H_q + \sum_{n\ge 2} n^{-1/2} U(\log n) H_q = J_q$ via símbolo de Laplace $\zeta(\tfrac{1}{2}+w)$ e a obstrução de passividade / Lyapunov (Kalman–Yakubovich–Popov / Popov).
6. **H. Bohr & B. Jessen (1930/1932)**, *Acta Math.* 54 e 58; **E. C. Titchmarsh (1986)**, *The Theory of the Riemann Zeta-Function* (2nd ed., Cap. XI: universalidade e teorema de Kronecker sobre $\arg\zeta(\sigma + i\tau)$).
   - **Papel na Parte X:** Pelo teorema de Kronecker sobre a independência linear de $\{\log p\}$ sobre $\mathbb{Q}$, $\inf_\tau \operatorname{Re}\zeta(\sigma + i\tau) < 0$ sempre que $\sum_p \arcsin(p^{-\sigma}) > \pi/2$ (o que já ocorre estritamente à direita de $\sigma = 1$, para $1 < \sigma < \sigma_K$ com $\sigma_K > 1{,}18058$), refutando desigualdades quadráticas ingênuas de Lyapunov / passividade para $T_{\mathbf{1}}$.
7. **H. G. Diamond, H. L. Montgomery & U. M. A. Vorhauer (2006)**, *"Beurling primes with large oscillation"*, *Mathematische Annalen* 334, 1–36.
   - **Papel na Parte X:** Constrói sistemas de primos generalizados de Beurling satisfazendo exatamente toda a álgebra de convolução de Dirichlet, produto de Euler por eixos primos e controle suave $N_{\mathcal{P}}(x) = \kappa x + O(x^\theta)$, mas cuja função zeta possui infinitos zeros fora da linha crítica (até próximo de $\operatorname{Re}(s)=1$) — fornecendo uma obstrução estrutural rigorosa contra provas puramente locais de estabilidade energética.

---

## 3. Certificação Puramente Intervalar de Ordem 256 (Gabcke 1979 e Platt–Trudgian 2021)

8. **W. Gabcke (1979)**, *Neue Herleitung und explizite Restabschätzung der Riemann-Siegel-Formel*, Tese de Doutorado, Georg-August-Universität Göttingen (Satz 1 / Tabela de cotas explícitas).
   - **Papel na auditoria de $r = 256$:** Fornece a cota explícita rigorosa $|R_0(t)| < 0{,}127\, t^{-3/4}$ para todo $t \ge 200$ na fórmula de Riemann–Siegel com termo $C_0(p) = \frac{\cos(2\pi(p^2-p-1/16))}{\cos(2\pi p)}$, permitindo substituir avaliações pontuais em ponto flutuante por **englobamentos intervalares puros com arredondamento direcionado** (`mpmath.iv` 160 bits) de $Z(t)$ em todos os 512 extremos diádicos de $r = 256$ ($g_i > 202{,}49 > 200$).
9. **NIST DLMF §5.11.9** (F. W. J. Olver et al.) & **E. T. Whittaker & G. N. Watson (1927)**, *A Course of Modern Analysis* (§12.32, segunda fórmula de Binet).
   - **Papel:** Cota explícita do resto da série de Stirling–Stieltjes para $\ln\Gamma(\frac{1}{4}+\frac{it}{2})$ em $|\arg z| < \pi/2$, garantindo intervalo rigoroso para $\theta(t)$ com resto explícito $|R_3(z)| < t^{-5}$ em $t \ge 200$.
10. **D. J. Platt & T. S. Trudgian (2021)**, *"The Riemann hypothesis is true up to $3\cdot 10^{12}$"*, *Bull. London Math. Soc.* 53(3), 792–797 (arXiv:2004.09765).

---

## 4. Comparação Estrutural com Alpöge, Sernau e Rubinstein (Novembro de 2026) — Sem Importar RH

11. **L. Alpöge (com Claude, 20 nov. 2026)**, anúncio de formalização em Lean 4 da Hipótese de Riemann e GRH para $L$-funções de Dirichlet (~17,4M linhas); **L. Sernau (25 nov. 2026)**, refatoração/encurtamento formal em Lean 4; **M. Rubinstein (Univ. of Waterloo, 21 nov. 2026 e notas subsequentes)**, *"The Alpöge–Claude proof of the Riemann hypothesis explained for the Riemann zeta function"*.
    - **Posição de governança do Prime Research Lab:** Conforme diretriz permanente e instrução explícita desta sessão, **não importamos RH como teorema demonstrado nem como hipótese** em nenhum resultado da Parte X.
    - **Comparação puramente metodológica:** Segundo os guias expositivos de Rubinstein, a arquitetura Alpöge–Sernau *não* obtém cancelamento de $\mu(n)$ nem limitação $L^2$ diretamente da álgebra de translações multiplicativas de $\mathbb{N}$ (como Nyman–Beurling ou a Parte X); em vez disso, introduz estrutura aritmética/automórfica externa (levantamentos teta, derivadas de funções teta com multiplicação complexa gerando divisibilidade prescrita por potências de primos, somas restritas sobre primos inertes em corpos quadráticos e médias de caracteres levando a cotas unilaterais para somas suavizadas de potências de primos). Esse contraste corrobora diretamente a conclusão da Parte X: a álgebra de translações multiplicativas pura de $\mathbb{N}$ não distingue $\zeta(s)$ de sistemas de Beurling ou perturbações espectrais sintéticas sem injeção de rigidez aritmética aditiva/automórfica adicional.
