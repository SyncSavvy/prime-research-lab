# Relatório Bibliográfico — Propagação da Energia do Crivo, Correlações CRT e Transferência Global–Local (`INV-0010` / `REV-0013`)

- **Data:** 2026-12-15
- **Vínculo:** Issue #42, `INB-0019`, `INV-0010`, `REV-0013`, `SES-0027`
- **Escopo:** Referências primárias verificadas para distinguir com honestidade absoluta (a) fatos clássicos da teoria dos números e do crivo, (b) resultados recentes da literatura de variância em intervalos curtos, e (c) o escopo específico das contribuições de Issue #42 e desta revisão.

---

## 1. Variância de Inteiros Crivados e Primos em Intervalos Curtos

1. **O. Gorodetsky (2024)**, *"The variance of integers without small prime factors in short intervals"*, *Mathematische Zeitschrift* 308, Paper No. 59 (24 pp., DOI: `10.1007/s00209-024-03601-w`, arXiv:2111.00853).
   - **Papel central:** Estabelece fórmulas assintóticas incondicionais para a variância de inteiros $y$-rugosos ($P^-(n) > y$, exatamente o indicador $A_{Q_y}(n)$ da Issue #42!) em intervalos curtos de comprimento $H$, mostrando a transição de regime onde a variância cai abaixo da previsão ingênua de Poisson/Cramér assim que $H$ atinge uma potência de $y$ — diretamente conectado à supressão de baixas frequências observada em `EXP-C` e ao termo $-\log H$ vindo das séries singulares.
2. **H. L. Montgomery & K. Soundararajan (2004)**, *"Primes in short intervals"*, *Communications in Mathematical Physics* 252, 589–617 (arXiv:math/0409258).
   - **Papel central:** Demonstra (sob conjectura quantitativa de Hardy–Littlewood para $k$-uplas) que a variância de $\psi(x+H)-\psi(x)$ em intervalos curtos $N^\delta \le H \le N^{1-\delta}$ satisfaz $\operatorname{Var} \sim H\log(N/H) - (\gamma + \log 2\pi) H$, governada pela média da série singular $\sum_{d=1}^{H-1}(H-d)(\mathfrak{S}(d)-1) = -\frac{H}{2}\log H + O(H)$. Explica exatamente o coeficiente $V_{1000}/H = 6{,}28$ obtido em `EXP-C` para os primos reais (contra $13{,}72$ no controle i.i.d. e $11{,}53$ no controle roda mod 30).
3. **D. A. Goldston & H. L. Montgomery (1987)**, *"Pair correlation of zeros and primes in short intervals"*, em *Analytic Number Theory and Diophantine Problems* (Birkhäuser, Progress in Math. 70, pp. 183–203).
   - **Papel na Pergunta Central (§6):** Demonstra que, sob RH, a assintótica $\operatorname{Var}(\psi(x+H)-\psi(x)) \sim H\log(X/H)$ para intervalos curtos é **equivalente à Conjectura de Correlação de Pares de Montgomery** para os zeros de $\zeta(s)$. Isso prova por que transferir o controle da variância periódica $E_{Q_y}(H)$ para primos reais em $y = \sqrt{2X}$ não pode ser um corolário elementar de identidades finitas de CRT.

---

## 2. Teoria Clássica do Crivo, Função de Buchstab, Séries Singulares e Barreira de Paridade

4. **F. Mertens (1874)**, *"Ein Beitrag zur analytischen Zahlentheorie"*, *J. Reine Angew. Math.* 78, 46–62.
   - **Papel:** Terceiro teorema de Mertens $\rho_{Q_y} = \prod_{p \le y}(1 - 1/p) \sim e^{-\gamma}/\log y$, origem direta do fator $e^\gamma/2 \approx 0{,}890536$ no desvio de densidade global–local.
5. **A. A. Buchstab (1937)**, *"Asymptotic estimates of a general number-theoretic function"*, *Mat. Sbornik* (N.S.) 2(44), 1239–1246; **J. Friedlander & H. Iwaniec (2010)**, *Opera de Cribro*, AMS Colloquium Publications 57.
   - **Papel:** Generaliza o desvio $e^\gamma/2$ de $y = \sqrt{2X}$ para todo regime $y = X^\alpha$ via $\rho_{\text{local}}/\rho_{Q_y} \to e^\gamma \omega(u)$ ($u = \ln X / \ln y$), prevendo inclusive o **overshoot positivo** $e^\gamma \omega(2{,}5) > 1$ observado em `EXP-B` para $\alpha = 0{,}4$ ($+0{,}38\%$ em $X = 10^4\dots 10^8$).
6. **G. H. Hardy & J. E. Littlewood (1923)**, *"Some problems of 'Partitio numerorum'; III: On the expression of a number as a sum of primes"*, *Acta Mathematica* 44, 1–70; **P. X. Gallagher (1976)**, *"On the distribution of primes in short intervals"*, *Mathematika* 23, 4–9.
   - **Papel:** A correlação periódica normalizada $G_{Q_y}(d)$ da Seção 4 converge incondicionalmente (sem assumir a conjectura dos primos gêmeos!) à série singular $\mathfrak{S}(d) = 2C_2\prod_{p\mid d, p>2}\frac{p-1}{p-2}$ com erro $O((y\log y)^{-1})$ para $y \ge P^+(d)$.
7. **A. Selberg (1949)**, *"On an elementary method in the theory of primes"*, *Norske Vid. Selsk. Forh.* 19; **E. Bombieri (1977)**, *"The asymptotic sieve"*, *Rend. Accad. Naz. XL*.
   - **Papel (Obstrução fundamental):** A **barreira de paridade** do crivo demonstra que métodos baseados apenas em informações de divisibilidade por primos $p \le y$ (sem informação bilateral de somas de tipo II) não distinguem números com número ímpar de fatores primos (como primos) de números com número par (como semiprimos $p_1 p_2$ com $p_1, p_2 > y$).

---

## 3. Classificação Honesta de Originalidade (`REV-0013`)

| Item | Classificação na Literatura |
|---|---|
| Conservação da média global, CRT, lei da variância total, Parseval finito | **Clássico / Elementar** (probabilidade finita + CRT + DFT) |
| Fatoração de $K_Q(d)$, $G_Q(d) \to \mathfrak{S}(d)$ (Hardy–Littlewood) e desvio $e^\gamma/2$ (Mertens + PNT) / $e^\gamma\omega(u)$ (Buchstab) | **Clássico / Conhecido** (Mertens 1874, Hardy–Littlewood 1923, Buchstab 1937) |
| Variância de inteiros $y$-rugosos e primos em intervalos curtos | **Literatura ativa estabelecida** (Goldston–Montgomery 1987, Montgomery–Soundararajan 2004, Gorodetsky 2024) |
| Recorrência exata explícita para $p \ge H$, formulação unificada de propagação ortogonal por eixos primos, diagnóstico quantitativo do cancelamento do fator de Buchstab em $G_{\text{loc}}(d)$ vs. persistência em $\operatorname{Var}_{\text{loc}}(F)/E_Q$ (já em $H=1$), e formalização em Lean 4 (`SieveEnergyCRT.lean`) | **Contribuição metodológica, diagnóstica e formalizadora do laboratório** (sem reivindicação de teorema novo sobre primos ou RH) |
