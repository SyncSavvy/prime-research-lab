# Bibliografia Verificada — REV-0014 (`INV-0010`, Energia de Contraste Espectral Primo–Semiprimo)

**Sessão:** `SES-0028` · **Investigação:** `INV-0010` · **Issue:** [#42 (comentário #7738362107)](https://github.com/SyncSavvy/prime-research-lab/issues/42#issuecomment-7738362107)
**Escopo:** Revisão bibliográfica independente para classificar originalidade, evitar falsas reivindicações de descoberta e enquadrar rigorosamente a energia de contraste $J(H)$, o modelo nulo condicionado ao crivo, a identidade de polarização $f_P + f_B - f_A$, a conexão com a função de Liouville $\lambda(n)$ e as correlações de quase-primos.

---

## 1. Referências Primárias Verificadas

1. **H. L. Montgomery & K. Soundararajan (2004).** *"Primes in short intervals."* *Communications in Mathematical Physics* 252, 589–617. DOI: `10.1007/s00220-004-1222-4`.
   - **Relevância direta:** Estabelece a expansão assintótica condicional (via Hardy–Littlewood quantitativo) da variância de primos em intervalos curtos $(x, x+H]$, mostrando a supressão logarítmica $f_P(H) \approx 1 - \frac{\ln H + \gamma + \ln(2\pi) - 1}{\ln X}$ e a identidade de Fejér $2\sum_{d=1}^{H-1}(H-d)(\mathfrak{S}(d)-1) = -H\ln H + (1 - \gamma - \ln(2\pi))H + O(H^{1/2+\varepsilon})$. Na `REV-0014`, $f_P(H)$ em $X = 10^7$ coincide com esta curva até $\approx 0{,}01$ em três ordens de grandeza de $H$, e a contribuição `P_resid` mede precisamente o excesso de supressão além de $\mathfrak{S}(d)$.

2. **K. Matomäki & M. Radziwiłł (2016).** *"Multiplicative functions in short intervals."* *Annals of Mathematics* 183(3), 1015–1056. DOI: `10.4007/annals.2016.183.3.6` (arXiv:1501.04585).
   - **Relevância direta:** Demonstra incondicionalmente que funções multiplicativas limitadas a valores reais — em particular a função de Liouville $\lambda(n)$ — têm médias em quase todos os intervalos curtos $(x, x+H]$ ($H \to \infty$ arbitrariamente devagar) próximas da sua média global. No regime cúbico $A = P + B$, nossa identidade exata $F(n) = -\frac{A(n)(\lambda(n) - m)}{2\rho w(1-w)}$ mostra que $J(H)$ é a variância em intervalos curtos da função de Liouville **restrita ao suporte dos $y$-rugosos $A$** (o que difere de $\lambda(n)$ irrestrito pela exclusão dos fatores primos $\le y$).

3. **K. Matomäki, M. Radziwiłł & T. Tao (2015).** *"An averaged form of Chowla's conjecture."* *Algebra & Number Theory* 9(9), 2167–2196. DOI: `10.2140/ant.2015.9.2167` (arXiv:1503.05121).
   - **Relevância direta:** Prova a forma promediada da conjectura de Chowla para correlações $\sum_{n \le X} \lambda(n+h_1)\cdots\lambda(n+h_k)$ em médias sobre deslocamentos $h_i \le H$. A energia de contraste $\Delta(H) = 2\sum_{d=1}^{H-1}(H-d)\bigl[C(d) + \frac{\sigma^2}{M-1}K_{AA}(d)\bigr]$ é precisamente uma **média ponderada por Fejér** das autocovariâncias de $\lambda$ condicionadas aos sobreviventes $y$-rugosos $A$.

4. **O. Gorodetsky (2024).** *"The variance of integers without small prime factors in short intervals."* *Mathematische Zeitschrift* 308, Article 59. DOI: `10.1007/s00209-024-03601-w` (`arXiv:2111.00853`, corrigindo identificador arXiv citado na revisão anterior).
   - **Relevância direta e restrição de hipótese (`REV-0015`):** Analisa rigorosamente a variância $V(X, H, y)$ de inteiros $y$-rugosos em intervalos curtos de comprimento $H$ frente à densidade periódica $P_y$, exigindo $u = \ln X/\ln y \to \infty$ (não se aplica diretamente ao regime cúbico $u = 1/\alpha \in (2, 3)$ fixo de `QST-0009`, mas governa a energia periódica $E_{Q_y}(H)$ via $\Psi(H, y)$ na escala de potência $H = X^\theta$).

5. **N. Evans (2023).** *"Correlations of almost primes."* *Mathematical Proceedings of the Cambridge Philosophical Society* 174(2), 301–344. DOI: `10.1017/S0305004122000251` (`arXiv:2102.12297`, corrigindo fascículo, páginas e identificador arXiv).
   - **Relevância direta e restrição de hipótese (`REV-0015`):** Estuda correlações em média de semiprimos $E_2$–$E_2$ ($\log^{19+\varepsilon} X \le H \le X^{1-\varepsilon}$) e $P$–$E_2$ ($X^{1/6+\varepsilon} \le H \le X^{1-\varepsilon}$) sob restrição superior no tamanho de um dos fatores primos; **não** se aplica diretamente ao conjunto $B = \{pq : X^\alpha < p \le q\}$ na escala $H = c X^\alpha \log X$, onde todo fator primo satisfaz $p > H/\log X$.

6. **P. X. Gallagher (1976).** *"On the distribution of primes in short intervals."* *Mathematika* 23(1), 4–9. DOI: `10.1112/S0025579300016442`.
   - **Relevância direta:** Resultado clássico que deduz (sob Hardy–Littlewood) que a distribuição de primos em intervalos de comprimento $H \sim c \ln X$ é assintoticamente Poissoniana (correspondendo a $f_P(H) \to 1$ quando $H/\ln X$ é fixo, coerente com nossa observação $R(H) \approx 1$ para $H \le 30 \ll y$).

7. **D. A. Goldston & H. L. Montgomery (1987).** *"Pair correlation of zeros and primes in short intervals."* Em *Analytic Number Theory and Diophantine Problems* (Stillwater, 1984), Progress in Mathematics 70, Birkhäuser, 183–203.
   - **Relevância direta:** Estabelece (sob RH) a equivalência entre a conjectura de correlação de pares dos zeros de $\zeta(s)$ e a assintótica da variância de primos em intervalos curtos $H = X^\theta$, mostrando por que controlar rigorosamente o resíduo `P_resid` para $H$ grande ultrapassa os métodos elementares de crivo.

8. **J. Friedlander & H. Iwaniec (2010).** *Opera de Cribro.* AMS Colloquium Publications, vol. 57. (E **H. Iwaniec & E. Kowalski (2004)**, *Analytic Number Theory*, AMS Colloq. Publ. 53; **A. Selberg (1949)** sobre o fenômeno de paridade.)
   - **Relevância direta:** Referência padrão para o regime cúbico $A = P + B$ ($\frac{1}{3} < \alpha < \frac{1}{2}$, identidade de Buchstab para $y$-rugosos) e para o **fenômeno de paridade de Selberg**, que explica por que crivos lineares clássicos não distinguem sozinhos a paridade do número de fatores primos ($\lambda(n) = -1$ em $P$ vs. $\lambda(n) = +1$ em $B$).

9. **M. Rubinstein & P. Sarnak (1994).** *"Chebyshev's bias."* *Experimental Mathematics* 3(3), 173–197.
   - **Relevância direta:** Quantifica o viés entre classes residuais quadráticas e não-quadráticas (ex.: $3 \bmod 4$ vs. $1 \bmod 4$ para primos $P$ vs. semiprimos $B$), motivando o controle estratificado `blocos × mod 12` da Etapa 5 (onde verificamos empiricamente que o efeito sobre $R(H)$ em $(X, 2X]$ é $< 2\times 10^{-4}$ para $X \ge 10^7$).

10. **W. G. Cochran (1977).** *Sampling Techniques* (3ª ed., Wiley) — Teoria clássica de amostragem finita sem reposição (variância hipergeométrica $\frac{c(M-c)}{M-1}\sigma^2$ e amostragem estratificada com decomposição entre-estratos + intra-estratos).
    - **Relevância direta:** As fórmulas $\mathbb{E}_0[J(H)]$ (Etapa 2) e $\mathbb{E}_{\mathcal{S}}[J(H)] = J_{\text{het},\mathcal{S}}(H) + J_{\text{fluct},\mathcal{S}}(H)$ (Etapa 5) são aplicações exatas da teoria clássica de amostragem finita sem reposição (hipergeométrica) ao suporte fixado do crivo $S_A$.

---

## 2. Avaliação de Originalidade (Sem Reivindicações Infladas)

| Componente | Classificação | Justificativa |
|---|---|---|
| Identidade de autocovariância $J(H) = H(1/a+1/b) + 2\sum (H-d)C(d)$ | **`conhecido`** | Expansão quadrática padrão / identidade de Parseval–Fejér aplicada a sinais de suporte finito. |
| Esperança nula global $\mathbb{E}_0[J(H)]$ e estratificada $\mathbb{E}_{\mathcal{S}}[J(H)] = J_{\text{het}} + J_{\text{fluct}}$ | **`reformulacao`** | Aplicação exata da variância hipergeométrica (amostragem sem reposição) e da Lei da Variância Total ao campo de contraste condicionado ao suporte do crivo $S_A$. |
| Identidade de polarização $J_{\text{det}}/((1/a+1/b)H) = f_P + f_B - f_A$ e fórmula de cauda $C_{\text{HL}}(d) = (\mathfrak{S}(d) - G_{Q_y}(d))/(1-w)^2$ | **`derivado`** | Identidade algébrica exata combinando $P + B = A$ com a série singular truncada $G_{Q_y}(d)$ (`THM-0022`) e os fatores de Fano de Montgomery–Soundararajan (2004) / Gorodetsky (2024). |
| Diagnóstico empírico-analítico da inversão de sinal em $\alpha = 0{,}45$ (deriva espacial de $B$ vs. cauda de congruências $p > y$ + resíduo finito-$X$) | **`derivado`** | Diagnóstico metodológico novo dentro de `INV-0010`, apoiado integralmente em mecanismos aritméticos clássicos (densidade de Buchstab de semiprimos, exclusões CRT de $p > y$, e variância de intervalos curtos). Não constitui "nova propriedade misteriosa dos primos". |
