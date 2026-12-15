# Contraexemplos, Degenerescências e Limitações — `INV-0008` (Geometria Intrínseca do Espectro Aritmético)

- **Data:** 2026-12-14
- **Vínculo:** Revisão adversarial `REV-0010` / experimento `EXP-0008`

Este arquivo preserva sistematicamente todos os **contraexemplos, falhas numéricas, degenerescências e obstruções** identificados durante a auditoria adversarial das Fases 3–6, conforme o protocolo de honestidade científica do Prime Research Lab.

---

## 1. Degenerescências e Limites da Geometria Intrínseca $K_P(s)$

1. **Degenerescência de primo único ($|P| = 1$):**
   Para qualquer primo $p$ (ex.: $p = 2, 3, 5, 101$), o fator único $(1 - p^{-s})^{-1}$ produz $V_p(s) = (\ln p)^2 p^{-s}(1 - p^{-s})^{-2}$ com $(\ln V_p)'' = 2 V_p$, donde $K_{\{p\}}(s) \equiv -4$ **identicamente** (confirmado com erro $< 2{,}6 \times 10^{-81}$ em 120 dígitos). Logo $K_{\{2\}} \equiv K_{\{3\}} \equiv K_{\{101\}} \equiv -4$: a curvatura não distingue conjuntos unitários.
2. **Família de 2 parâmetros da EDO de Liouville para $K \equiv -4$:**
   A EDO $u'' = -\frac{1}{2}(-4)e^u = 2e^u$ admite a solução geral $V(s) = c^2/\sinh^2(c(s - s_0))$ para quaisquer $c > 0, s_0 \in \mathbb{R}$. Sem fixar a classe de produtos de Euler e a coordenada $s$, $K$ sozinho não determina $V$.
3. **Dependência obrigatória da origem e da escala de $s$:**
   Substituir $K(s)$ por $K(s + 0{,}05)$ sem corrigir $s$ deslocou as estimativas iniciais de $(2, 3)$ para $(2{,}0104;\, 3{,}0313)$ e **interrompeu a recuperação já no 2º primo** (`[2, 3]`, falhando completamente em $p_3 = 5$). Analogamente, um sistema de primos de Beurling $\{p^\alpha\}$ gera $K_\alpha(s) = K(\alpha s)$, indistinguível sem escala fixa.
4. **Sinal positivo em truncamentos finitos pequenos ($N = 2$):**
   Para a soma truncada $\zeta_2(s) = 1 + 2^{-s}$ (sistema finito de 2 estados em $\mathbb{CP}^1$), $(\ln V_2)'' = -2 V_2$, donde **$K_2(s) \equiv +4 > 0$** (esfera), com sinal **oposto** ao do fator de Euler infinito ($K_{\{2\}} \equiv -4$, plano hiperbólico). Assim, $K < 0$ depende crucialmente da série geométrica infinita (ou da positividade de todos os coeficientes de Dirichlet de $V$).
5. **Subconjuntos sem divergência para $-\infty$:**
   Para $P = \{2, 5, 7, 11, 13\}$ (omitindo $3$), temos $2a - b = \ln(4/5) < 0$, logo $K_P(s) \to -4^-$ quando $s \to +\infty$ ($K_P(60) = -4{,}0000289$, $K_P(68) = -4{,}0000048$). O comportamento $K(s) \to -\infty$ vale para $\mathbb{P}$ (porque $2^2 = 4 > 3$), mas **não** para todo subconjunto $P \subseteq \mathbb{P}$.
6. **Limite em $s \to 1^+$ dependente da ordem do polo:**
   Se $Z_P(s) \sim c(s-1)^{-\alpha}$ (ex.: primos de densidade natural $\alpha > 0$), então $V_P(s) \sim \alpha(s-1)^{-2}$ e **$K_P(s) \to -4/\alpha$** (para $\alpha = 1/2$, $K_P \to -8$, não $-4$). Para subconjunto finito $|P| \ge 2$, o polo está em $s = 0$ e $K_P(s) \to -4/|P|$ quando $s \to 0^+$.
7. **Obstrução ao mergulho isométrico de revolução em $\mathbb{R}^3$:**
   A condição $z'(s)^2 = \frac{V(s)^2 - V'(s)^2}{4V(s)} \ge 0 \iff |V'(s)| \le V(s)$ (formalizada em Lean 4: `rev_embed_cond`) **falha em todo o intervalo $1 < s < s_{\text{crit}} \approx 4{,}009364$**. Logo, qualquer gráfico 3D exibido nessa faixa é uma visualização ilustrativa, **não** uma imersão isométrica em $\mathbb{R}^3$.

---

## 2. Resultados Negativos Experimentais (Falsos Positivos, Truncamento e Condicionamento)

1. **Falsos positivos compostos quando $s$ é insuficiente para primos gêmeos:**
   - Em `s = 80, h = 8, N = 512, dps = 400`, a recuperação por $K(s)$ acertou 34 primos e produziu o **falso positivo composto `150`** (erro $0{,}470$, pois $(149/151)^{80} \approx 0{,}34$ contamina o par gêmeo $(149, 151)$).
   - Em `s = 120, h = 8, N = 1024, dps = 600`, acertou 42 primos e produziu o **falso positivo composto `192`** (erro $0{,}438$, par gêmeo $(191, 193)$).
   - Para separar primos gêmeos $(q, q+2)$ exige-se $s \gtrsim \frac{q}{2}\ln(2q)$ e precisão $\gtrsim s \log_{10}(q/3)$ dígitos.
2. **Barreira de truncamento ($N < q$):**
   Truncando $\sum_{n=1}^N n^{-s}$ em $N = 30$ ou $N = 50$ ($s = 80$), a ausência do composto $N+1$ inverte o sinal de $u = K_N - K_A$ imediatamente após o último primo $\le N$ (parando em 10 primos para $N=30$ e 15 primos para $N=50$).
3. **Sensibilidade extrema a ruído em $K(s)$ (`s = 80, h = 8`):**
   Perturbação relativa em $K(s)$ de $10^{-16}$ (precisão dupla IEEE-754) recupera apenas **2 primos** (`[2, 3]`); $10^{-40}$ recupera **4**; $10^{-80}$ recupera **9**; $10^{-120}$ recupera **20** (gerando composto `74`); somente $10^{-160}$ recupera os 25 primos até 97.
4. **Mal-condicionamento extremo da matriz de Hankel de Prony:**
   No estimador local (`espectro_local.py`, $n = 100, d = 12$), a matriz de Hankel escalada tem número de condição $\kappa(A) \approx 3{,}04 \times 10^{40}$, tornando a precisão dupla totalmente inviável e exigindo $\ge 180$–$230$ dígitos.
5. **Inviabilidade computacional de Post–Widder:**
   Embora exata no limite $j \to \infty$, a inversão de Post–Widder possui núcleo Gama com largura $\sigma_j \approx t/\sqrt{j}$, exigindo $j \gg (N \ln N)^2$ derivadas para resolver saltos unitários em torno de $N$ (para $N = 1000$, $j \gtrsim 5 \times 10^7$).

---

## 3. Contraexemplos à Linha Crítica (Fase 6A)

1. **Perturbação por quarteto fora da linha crítica ($f(s) = \xi(s)\cdot Q_{\sigma,\tau}(s - 1/2)$):**
   Com $Q_{\sigma,\tau}(w) = ((w-\sigma)^2 + \tau^2)((w+\sigma)^2 + \tau^2) = (w^2 + \tau^2 - \sigma^2)^2 + 4\sigma^2\tau^2$, a função $f(s)$ é inteira de ordem 1, satisfaz **exatamente** $f(s) = f(1-s)$ e $\overline{f(\bar{s})} = f(s)$, é **estritamente positiva em toda a reta real $\mathbb{R}$**, e ainda assim possui **quatro zeros fora da linha crítica** em $s = \frac{1}{2} \pm \sigma \pm i\tau$. Testada numericamente em `EXP-0008`, essa perturbação quebra explicitamente a positividade dos determinantes de Hankel $H_r, H'_r$.
2. **Contraexemplo de Davenport–Heilbronn (1936):**
   Série de Dirichlet satisfazendo a equação funcional simétrica $\Xi_D(s) = \Xi_D(1-s)$ sem produto de Euler, com infinitos zeros fora da linha crítica (inclusive em $\operatorname{Re}(s) > 1$). Confirma que a simetria funcional isolada nunca força $\operatorname{Re}(\rho) = 1/2$.
