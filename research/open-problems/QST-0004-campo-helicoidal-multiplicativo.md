# QST-0004 / QST-0012 · Campo Helicoidal Multiplicativo

Proposta para revisão independente · `INB-0050` · `SES-0071` · Vinculada à implementação 3D em `SyncSavvy/zeta-lab` (`feat/multiplicative-helical-field`) e às frentes existentes de escadas de 90°, hélices, camadas multiplicativas e rigidez prima (`QST-0004`, `QST-0012`, `THM-0027`, `THM-0030`).

Nenhuma conjectura é promovida a teorema, nenhuma investigação redundante é aberta e nenhuma alteração é feita em `research/registry.json`.

---

## 1. Convenções Geométricas (Escolhas de Representação)

Para $x \in \mathbb{R}_{\ge 1}$ e camada inteira $a \in \mathbb{Z}_{>0}$, definimos o estado da camada por:

$$
k_a(x) = \frac{x}{a} - a, \qquad \theta_a(x) = \frac{\pi k_a(x)}{2}, \qquad z_a(x) = \frac{k_a(x)}{4}, \qquad \varphi_a(x) = \frac{\pi x}{2a}.
$$

A hélice coaxial associada a um **estado fixo** $x \ge a^2$ inicia na altura de referência comum $z = 0$ e é parametrizada por $u \in [0, k_a(x)]$:

$$
\gamma_a(u) = \Bigl(R_a \cos\frac{\pi u}{2},\; R_a \sin\frac{\pi u}{2},\; \frac{u}{4}\Bigr).
$$

### Convenções selecionáveis de raio $R_a$

- **Separação visual (padrão de apresentação):** $R_a = 1/\sqrt{a}$ — escolhe raios concêntricos estritamente decrescentes para evitar sobreposição visual entre hélices coaxiais. **Não** representa uma grandeza aritmética intrínseca.
- **Raio unitário:** $R_a = 1$ — projeta todas as camadas sobre o mesmo cilindro unitário.
- **Raio físico de rolamento:** $R_a^{\text{roll}} = 2a/\pi$ — raio único que realiza rolamento uniforme sem deslizamento ($C_a = 4a$, $d\varphi_a/dx = 1/R_a^{\text{roll}}$).

### Distinção entre parametrização da hélice e evolução temporal

A curva $\gamma_a(u)$ ($u \in [0, k_a(x)]$) descreve a trajetória helicoidal acumulada de um estado $x$ fixo. O **rastro temporal** acompanha o deslocamento da extremidade $\gamma_a(k_a(x))$ à medida que $x$ percorre uma janela $[x_0, x_1]$. Embora ambas residam sobre o mesmo cilindro para uma camada individual, o rastro temporal é parametrizado por $x$ (com velocidade angular $\omega_a = \pi/(2a)$ distinta por camada).

---

## 2. Identidades Demonstradas (Elementares e Verificáveis)

### Identidade 1 (Deslocamento constante entre fase de rolamento e fase helicoidal)

Para todo $x \in \mathbb{R}$ e todo inteiro $a \ge 1$:

$$
\varphi_a(x) - \theta_a(x) = \frac{\pi x}{2a} - \frac{\pi}{2}\Bigl(\frac{x}{a} - a\Bigr) = \frac{\pi a}{2}.
$$

Como $\frac{\pi a}{2} \in \frac{\pi}{2}\mathbb{Z}$, a condição de alinhamento cardinal coincide nas duas fases: $\varphi_a(n) \in \frac{\pi}{2}\mathbb{Z} \iff \theta_a(n) \in \frac{\pi}{2}\mathbb{Z} \iff a \mid n$. $\square$

### Identidade 2 (Nascimento natural e classificação exata)

Para $n \in \mathbb{Z}_{>0}$ e $a \in \mathbb{Z}_{>0}$:
- $k_a(a^2) = 0 \implies \theta_a(a^2) = 0$ e $z_a(a^2) = 0$ (nascimento da camada $a$ no quadrado perfeito $a^2$).
- $n < a^2 \implies k_a(n) < 0$ (camada ainda não nascida).
- Para $a^2 \le n$, a camada é **divisora** se e somente se $a \mid n$ (verificado por resto exato `BigInt`, nunca por tolerância trigonométrica), e **intermediária** caso contrário.

### Identidade 3 (Conservação exata do comprimento no desenvolvimento cilíndrico plano e identidade $R_a \theta_a = x - a^2$)

Para qualquer raio constante $\rho_a > 0$ e $k_a(x) \ge 0$, o vetor velocidade da hélice $\gamma_a(u)$ possui norma constante:

$$
\left\|\gamma_a'(u)\right\| = \sqrt{\Bigl(\frac{\pi \rho_a}{2}\Bigr)^2 + \frac{1}{16}}.
$$

Logo o comprimento de arco tridimensional de $u = 0$ até $u = k_a(x)$ coincide identicamente com o comprimento no desenvolvimento cilíndrico plano $(u_a, z_a) = (\rho_a \theta_a(x), z_a(x))$:

$$
S_a^{\text{3D}}(x) = \sqrt{\bigl(\rho_a \theta_a(x)\bigr)^2 + z_a(x)^2}.
$$

Em particular, quando o raio helicoidal coincide com o raio físico de rolamento multiplicativo $\rho_a = R_a = \frac{2a}{\pi}$:

$$
u_a(x) = R_a \theta_a(x) = \frac{2a}{\pi}\cdot\frac{\pi}{2}\Bigl(\frac{x}{a} - a\Bigr) = x - a^2 = s_a(x).
$$

Assim, o deslocamento horizontal no desenvolvimento cilíndrico coincide **exatamente** com o deslocamento aritmético $s_a(x) = x - a^2$ desde o nascimento da camada (e $\theta_a(x) = s_a(x)/R_a$). Essa equivalência vale para o modelo multiplicativo geral e **não** se estende automaticamente à hierarquia 2-ádica ($R_a = 2^a/\pi$, $T_a = 2^{a+1}$).

Além disso, a abertura isométrica do cilindro para o plano dada por $R(\alpha) = \rho_a / (1-\alpha)$ e $\beta(\alpha) = (1-\alpha)\theta$ ($\alpha \in [0, 1)$) satisfaz $R(\alpha)\beta(\alpha) = \rho_a \theta$ identicamente, preservando os comprimentos intrínsecos da superfície em todo o processo contínuo (distinta da cicloide rolante no plano auxiliar). $\square$

### Identidade 4 (Rolamento sem deslizamento e os quatro estados cardinais da cicloide)

Para $R_a^{\text{roll}} = 2a/\pi$ e $\varphi_a(x) = \pi x/(2a)$, vale $\frac{d\varphi_a}{dx} \cdot R_a^{\text{roll}} = 1$, garantindo rolamento uniforme sem deslizamento ($x = R_a\varphi_a$) com perímetro $C_a = 4a$. A divisibilidade $a \mid n$ manifesta-se nos quatro estados cardinais da cicloide:
- $x \equiv 0 \pmod{4a}$ ($\varphi_a \equiv 0^\circ$): cúspide, $Y_a = 0$;
- $x \equiv a \pmod{4a}$ ($\varphi_a \equiv 90^\circ$): ponto lateral ascendente, $Y_a = R_a$;
- $x \equiv 2a \pmod{4a}$ ($\varphi_a \equiv 180^\circ$): altura máxima, $Y_a = 2R_a$;
- $x \equiv 3a \pmod{4a}$ ($\varphi_a \equiv 270^\circ$): ponto lateral descendente, $Y_a = R_a$.

Na hierarquia 2-ádica ($R_a = 2^a/\pi$, $T_a = 2^{a+1}$), para as três primeiras camadas ($a = 1, 2, 3$), raios, alturas máximas e períodos obedecem à razão exata $1:2:4$, produzindo $4:2:1$ arcos completos no intervalo de sincronização $[0, 16]$. $\square$

### Identidade 5 (Invariância do campo de desalinhamento e rigidez prima)

Definindo $D_a(x) = \sin^2(\pi x / a) \in [0, 1]$, como $2\varphi_a(x) = \frac{\pi x}{a}$ e $2\theta_a(x) = \frac{\pi x}{a} - \pi a$ com $a \in \mathbb{Z}$, segue da periodicidade $\pi$ de $\sin^2$:

$$
D_a(x) = \sin^2\!\Bigl(\frac{\pi x}{a}\Bigr) = \sin^2(2\varphi_a(x)) = \sin^2(2\theta_a(x)).
$$

Portanto, o campo contínuo de desalinhamento é **exatamente invariante** sob a mudança entre o referencial helicoidal ($\theta_a$) e o referencial de rolamento ($\varphi_a$). Para $n \in \mathbb{Z}_{>0}$, $D_a(n) = 0 \iff a \mid n$, e para $n \ge 2$:

$$
n \text{ é primo} \iff \forall a \in \{2,\dots,\lfloor\sqrt{n}\rfloor\},\; D_a(n) > 0.
$$

Essa equivalência recodifica a divisibilidade em forma contínua; em código computacional, a primalidade continua decidida por aritmética inteira exata (`BigInt`), e não por limiares de ponto flutuante sobre $D_a(n)$. $\square$

### Identidade 6 (Incremento discreto $n \to n + 1$)

Ao passar de $n$ para $n + 1$, cada camada já nascida sofre incremento exato $\Delta k_a = 1/a$, $\Delta\theta_a = \frac{\pi}{2a}$ e $\Delta z_a = \frac{1}{4a}$; se $n + 1 = m^2$, nasce exatamente uma nova camada $a = m$ com $(k_m, \theta_m, z_m) = (0, 0, 0)$. $\square$

---

## 3. Evidências Experimentais Reprodutíveis

Script aberto independente: `experiments/typescript/qst0004-helical-field.ts`
Resultado versionado: `experiments/results/qst0004-helical-field.json`

- **Cenário de referência $n = 12$:** Camada 1 ($990^\circ$, $z = 2{,}75$, 11 quartos de volta), Camada 2 ($360^\circ$, $z = 1$), Camada 3 ($90^\circ$, $z = 0{,}25$); todas divisoras.
- **Projeção superior $n = 28$:** divisoras $a \in \{1,2,4\}$ em $(270^\circ, 0^\circ, 270^\circ)$; intermediárias $a \in \{3,5\}$ em $(210^\circ, 54^\circ)$.
- **16 inteiros obrigatórios** ($1, 2, 3, 4, 6, 9, 12, 16, 19, 20, 21, 22, 23, 25, 36, 120$): 0 divergências em nascimento, divisibilidade `BigInt`, deslocamento $\varphi_a - \theta_a = \pi a/2$, conservação de comprimento no desenvolvimento cilíndrico e rolamento sem deslizamento.
- **Primalidade `BigInt` em $[2, 10\,000]$:** concordância integral com Crivo de Eratóstenes independente ($\pi(10\,000) = 1\,229$, 0 erros).

---

## 4. Questões Abertas (`OPEN`)

1. **Padrões da soma de desalinhamento interno:** qual o comportamento médio e a variância de $D_{\text{int}}(n) = \sum_{a=2}^{\lfloor\sqrt{n}\rfloor}\sin^2(\pi n/a)$ ao restringir $n$ a primos versus compostos próximos de quadrados perfeitos (conectado a `QST-0004`)?
2. **Aproximação poligonal da escada de 90°:** como a razão entre o comprimento da escada helicoidal discreta e o comprimento $S_a^{\text{3D}}$ varia em função da escolha de raio $R_a$ e da altura $z_a$ (conectado a `QST-0012` e `THM-0030`)?
3. **Cortes transversais horizontais:** para uma altura fixa $z = z_0$, qual a distribuição dos ângulos das hélices ativas intersectadas pelo plano $Z = z_0$ conforme $n$ cresce?
