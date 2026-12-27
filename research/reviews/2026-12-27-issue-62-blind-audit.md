# Revisão Independente (Protocolo Cego em Duas Fases) — Issue #62 (`THM-0033` / `EXP-0018`)

- **Alvo auditado:** `SyncSavvy/prime-research-lab`, branch `research/qst-0004-sucessor`, commit `429eb307a8c00e15f81c308c869564c268212045`
- **Artefatos auditados (somente na Fase 2):** `research/theorems/THM-0033.md`, `experiments/python/qst0012_cross.py`, `experiments/results/qst0012_cross.txt`
- **Veredito geral:** **REPRODUZIDO** — todas as afirmações matemáticas de `THM-0033` e todos os números, expoentes, palavras de direção e certificados de `EXP-0018` foram confirmados de forma independente com **zero divergências**.

---

## 1. Metodologia (Protocolo Cego Estrito)

1. **Fase 1 (Cega, sem leitura de `THM-0033` / `EXP-0018` / `qst0012_cross.*`):**
   - A lei exata da cadeia móvel (*Ponta a ponta*, *Todas as nascidas*, estados finais, rotação de referência $+90^\circ$ e nascimentos) foi derivada diretamente do código-fonte `SyncSavvy/zeta-lab/src/math/layerRotation.ts` (com notação de $D$ e $E$ de `THM-0030` e `THM-0032`):
     $$Q_a(N) = \sum_{j=1}^{a}\left(\left\lfloor\frac{N}{j}\right\rfloor - \left\lfloor\frac{a^2}{j}\right\rfloor\right), \qquad v_a(N) = i^{Q_a(N)}, \qquad v_a^{\text{ref}}(n) = i\,v_a(n-1) = i^{1+Q_a(n-1)}.$$
   - A fórmula inteira exata foi confrontada contra `layerRotation.ts` em **$1 \le n \le 500$** (7.227 passos e 499 transições) tanto por execução direta do TypeScript original em Node.js quanto por reimplementação independente em Python: **0 divergências**.
   - Implementou-se `blind_verify.py` do zero em aritmética inteira exata, avaliando os três candidatos $p \in \{329587,\, 759553,\, 993121\}$ com $q = p + 16$, além da enumeração exaustiva de todas as $4^4 = 256$ e $4^8 = 65.536$ caminhadas na grade unitária e da checagem de todos os 19 pares primos pequenos ($p \le 100$) com cauda de comprimento $8$. Todos os resultados cegos foram salvos em `phase1_blind_results.json` antes de qualquer inspeção dos arquivos do commit.
2. **Fase 2 (Comparação Dígito a Dígito e Auditoria Adversarial):**
   - Extração somente-leitura via `git show 429eb307a8c00e15f81c308c869564c268212045:<caminho>` de `THM-0033.md`, `qst0012_cross.py` e `qst0012_cross.txt`.
   - Reexecução limpa de `qst0012_cross.py` e comparação automatizada dígito a dígito (`phase2_compare.py`) contra `phase1_blind_results.json`, `qst0012_cross.txt` e todas as tabelas/fórmulas de `THM-0033.md`.

---

## 2. Veredito Item a Item

| Item auditado | Veredito | Evidência independente |
| --- | --- | --- |
| Regra da cadeia móvel (`layerRotation.ts` vs. fórmula de pisos) | **REPRODUZIDO** | 7.227/7.227 passos ($1 \le n \le 500$) e 499/499 transições ($2 \le n \le 500$) idênticos tanto no `layerRotation.ts` nativo (Node v24.13.1) quanto em Python. |
| Primalidade determinística de $(p, q)$ nos 3 pares | **REPRODUZIDO** | Divisão exata até $\lfloor\sqrt{t}\rfloor$ confirma os 6 números primos: $(329587, 329603)$, $(759553, 759569)$, $(993121, 993137)$. |
| Produtos $n = pq$, raízes inteiras $\lfloor\sqrt{n}\rfloor = \lfloor\sqrt{n-1}\rfloor = p+7$, $b=0$ e articulação única em $p$ | **REPRODUZIDO** | Confirmado algebricamente ($p > 24 \implies (p+7)^2 < n-1 < n < (p+8)^2$ para $p$ primo) e por varredura exata de divisores em $[2, \lfloor\sqrt{n}\rfloor]$: único divisor interno é $p$ nos 3 casos. |
| Igualdade índice a índice do prefixo ($1 \le a \le p-1$) sem reconstrução quadrática | **REPRODUZIDO** | Provada algebricamente ($\lfloor n/j\rfloor - \lfloor (n-1)/j\rfloor = \mathbf{1}_{j\mid n}$, logo $Q_a(n)-Q_a(n-1)=1$ para $1 \le a \le p-1$), verificada globalmente em $O(m)$ para todos os índices $1 \le a \le p-1$ e conferida por cálculo direto $O(a)$ em 12 índices de amostra por candidato. |
| Palavras de direção e todos os 48 expoentes inteiros exatos ($h_a^-, h_a^+$) da cauda | **REPRODUZIDO** | Todos os 24 expoentes de referência $h_a^-$ e 24 expoentes atuais $h_a^+$ coincidem dígito a dígito entre o cálculo cego (por duas formulações independentes), `qst0012_cross.py`, `qst0012_cross.txt` e `THM-0033.md`. |
| Multiconjunto de arestas orientadas (8 arestas de multiplicidade 1) e não orientadas (4 braços de multiplicidade 2) em coordenadas relativas | **REPRODUZIDO** | Igualdade exata entre cauda de referência girada e cauda atual nos 3 casos: 8 arestas orientadas $((0,0)\to w)$ e $(w\to(0,0))$ para $w\in\{(\pm 1,0),(0,\pm 1)\}$, todas com contagem 1 (4 segmentos não orientados, cada um com contagem 2). |
| Energia de deformação $D(n)=16$ e deslocamento quadrático da ponta $E(n)=0$ | **REPRODUZIDO** | Calculado diretamente dos vetores da cauda (e zero no prefixo): $D = 0 + 8 \cdot 2 = 16$ e $E = |(0,0)|^2 = 0$ nos 3 casos. |
| Minimidade do comprimento de cauda $L = 8$ (1 articulação interna, sem nascimento) | **REPRODUZIDO** | Provada por órbitas de tamanho 4 ($4\mid L$) e impossibilidade de $L=4$; confirmada exaustivamente em $4^4=256$ caminhadas (0 invariantes) e $4^8=65.536$ caminhadas (exatamente 24 invariantes no multiconjunto não orientado — todas fechadas, todas também invariantes no multiconjunto orientado e exatamente as $4!=24$ permutações de `→←`, `↑↓`, `←→`, `↓↑`). |
| Distinção entre mínimo de comprimento de cauda (1 articulação) e menor inteiro $n$ | **REPRODUZIDO** | `THM-0033.md` separa explicitamente as duas afirmações e mantém em aberto tanto o menor inteiro $n$ quanto a infinitude dos exemplos. |
| Reprodutibilidade exata de `experiments/python/qst0012_cross.py` vs. `experiments/results/qst0012_cross.txt` | **REPRODUZIDO** | Saída da execução fresca de `qst0012_cross.py` (commit `429eb30`) idêntica byte a byte a `qst0012_cross.txt`. |

---

## 3. Resumo Numérico Confirmado (Fase 1 Cega = Fase 2 Commit `429eb30`)

Convenção de eixos absolutos (de `layerRotation.ts`): `0 → R (1,0)`, `1 ↑ U (0,1)`, `2 ← L (-1,0)`, `3 ↓ D (0,-1)`.

| $p$ | $q = p+16$ | $n = pq$ | $\lfloor\sqrt{n}\rfloor = \lfloor\sqrt{n-1}\rfloor$ | Cauda de referência girada ($h_a^-$) | Cauda atual ($h_a^+$) | $D$ | $E$ |
| ---: | ---: | ---: | ---: | --- | --- | ---: | ---: |
| `329587` | `329603` | `108632863961` | `329594` | `↑↓→←↓↑←→` (`UDRLDULR`) | `←→↑↓→←↓↑` (`LRUDRLDU`) | `16` | `0` |
| `759553` | `759569` | `576932912657` | `759560` | `→←↓↑↑↓←→` (`RLDUUDLR`) | `↑↓→←←→↓↑` (`UDRLLRDU`) | `16` | `0` |
| `993121` | `993137` | `986305210577` | `993128` | `←→↑↓→←↓↑` (`LRUDRLDU`) | `↓↑←→↑↓→←` (`DULRUDRL`) | `16` | `0` |

Expoentes inteiros exatos conferidos dígito a dígito ($h_a^+ = h_a^- + 1$ em todos os 24 índices):

- **$p = 329587$:**
  - $h_a^-$: `70045625, 61289811, 52533972, 43778238, 35022327, 26266145, 17510730, 8754896` (mod 4: `1,3,0,2,3,1,2,0`)
  - $h_a^+$: `70045626, 61289812, 52533973, 43778239, 35022328, 26266146, 17510731, 8754897` (mod 4: `2,0,1,3,0,2,3,1`)
- **$p = 759553$:**
  - $h_a^-$: `171570448, 150124154, 128677863, 107232009, 85785517, 64338123, 42892174, 21445240` (mod 4: `0,2,3,1,1,3,2,0`)
  - $h_a^+$: `171570449, 150124155, 128677864, 107232010, 85785518, 64338124, 42892175, 21445241` (mod 4: `1,3,0,2,2,0,3,1`)
- **$p = 993121$:**
  - $h_a^-$: `228589078, 200015424, 171441973, 142868675, 114293744, 85721310, 57147115, 28572701` (mod 4: `2,0,1,3,0,2,3,1`)
  - $h_a^+$: `228589079, 200015425, 171441974, 142868676, 114293745, 85721311, 57147116, 28572702` (mod 4: `3,1,2,0,1,3,0,2`)

---

## 4. Auditoria Adversarial da Demonstração (`THM-0033.md`)

1. **Subtração das multiplicidades do prefixo mesmo quando o prefixo revisita arestas da cauda — VÁLIDA.**
   - Como não há nascimento ($b = 0$) e $d = p$ é a única articulação interna em $[2, m]$, para todo $1 \le a \le p-1$ tem-se $c_a(n) = 0$, logo $v_a(n) = i\,v_a(n-1)$ e as cadeias coincidem vértice a vértice e aresta a aresta no prefixo.
   - Assim $\mu_{\text{pref}}^{\text{ref}}(e) = \mu_{\text{pref}}^{\text{atual}}(e) = \mu_{\text{pref}}(e) \in \mathbb{Z}_{\ge 0}$ para toda aresta $e$ (orientada ou não orientada). Pela lei de cancelamento em $(\mathbb{Z}_{\ge 0}, +)$,
     $$\mu_{\text{pref}}(e) + \mu_{\text{cauda}}^{\text{ref}}(e) = \mu_{\text{pref}}(e) + \mu_{\text{cauda}}^{\text{atual}}(e) \iff \mu_{\text{cauda}}^{\text{ref}}(e) = \mu_{\text{cauda}}^{\text{atual}}(e),$$
     independentemente de $\mu_{\text{pref}}(e)$ ser zero ou positivo (diferentemente da igualdade apenas de *suporte/conjunto* em `THM-0032`, onde $A \cup B = A \cup B'$ não cancela $A$).

2. **Órbitas de tamanho 4 sob rotação de $+90^\circ$ em arestas unitárias da grade — VÁLIDA.**
   - O vértice de articulação $V = P_{d-1}(n) = \sum_{r=1}^{d-1} v_r(n)$ pertence a $\mathbb{Z}^2$.
   - Toda aresta unitária da grade tem ponto médio $M(e) \in (\mathbb{Z} \times (\mathbb{Z}+\frac{1}{2})) \cup ((\mathbb{Z}+\frac{1}{2}) \times \mathbb{Z})$, portanto $M(e) \neq V$.
   - A rotação $\rho(z) = V + i(z - V)$ age livremente em $\mathbb{R}^2 \setminus \{V\}$, gerando 4 pontos médios distintos $M(\rho^k(e)) = \rho^k(M(e))$ ($k=0,1,2,3$) e, portanto, 4 arestas unitárias distintas (mesmo sem orientação — nenhuma rotação de $180^\circ$ em torno de $V \in \mathbb{Z}^2$ pode inverter uma aresta unitária sobre si mesma). Logo toda órbita tem exatamente 4 elementos, forçando $4 \mid L$.

3. **Exclusão de caudas de comprimento $L = 4$ — VÁLIDA.**
   - O primeiro passo da cauda sai da articulação $V$ por um braço unitário $e_1 = \{V, V+u_1\}$. Por invariância rotacional, as 4 arestas da órbita de $e_1$ (a estrela $K_{1,4}$ centrada em $V$) devem ocorrer com multiplicidade $\ge 1$. Como $L = 4$, esse é exatamente o suporte da cauda, com multiplicidade 1 em cada braço.
   - Após o primeiro passo, a caminhada encontra-se na folha $V + u_1$ e precisa dar ainda 3 passos; a única aresta do suporte incidente a $V + u_1$ é o próprio braço $e_1$, obrigando a segunda travessia de $e_1$ e contradizendo multiplicidade 1. O argumento independe de assumir $E = 0$ previamente e foi confirmado pela enumeração de todas as $4^4 = 256$ caminhadas.
   - Como bônus verificado na enumeração de $4^8 = 65.536$ caminhadas, todas as 24 caminhadas de comprimento 8 invariantes em multiplicidade *não orientada* são automaticamente fechadas e também invariantes em multiplicidade *orientada* (as 24 permutações dos 4 pares de ida e volta na cruz).

4. **Distinção entre comprimento mínimo da cauda (1 articulação, sem nascimento) e menor inteiro $n$ — VÁLIDA E BEM DELIMITADA.**
   - O texto de `THM-0033.md` afirma apenas que $L = 8$ é o menor comprimento possível de cauda afetada *sob uma única articulação interna e sem nascimento* (e apresenta um certificado aritmético que realiza $L = 8$), mantendo explicitamente em aberto o menor inteiro $n$ com preservação de multiplicidades (que poderia, em tese, surgir entre $10^6$ e $108.632.863.961$ via múltiplas articulações $J(n)\ge 2$, via uma articulação com cauda maior $L \ge 12$, ou mesmo por algum par $(p, p+16)$ com $p < 329587$, cuja minimalidade na própria família de diferença 16 também não é reivindicada por `THM-0033`).
   - Observação secundária: para $p > 24$ primo, tem-se na verdade $p \ge 29$, onde $2p - 49 \ge 9 > 0$ garante estritamente $(p+7)^2 < n-1 < n < (p+8)^2$. (Para $p \le 64$, checamos à parte todos os 19 pares primos $(p, q)$ com $\lfloor\sqrt{pq}\rfloor = p+7$, incluindo diferenças $q - p \neq 16$; nenhum gera cruz.)
   - Observação secundária sobre `qst0012_cross.py`: o script certifica diretamente primalidade de $p, q$, $\lfloor\sqrt{n-1}\rfloor = \lfloor\sqrt{n}\rfloor = p+7$, expoentes completos na cauda, $h_a^+ = h_a^- + 1$, retorno a $(0,0)$ e igualdade orientada da cruz; a igualdade do prefixo ($1 \le a \le p-1$) e os valores $D=16, E=0$ seguem algebricamente da prova (e foram verificados explicitamente em `blind_verify.py`).

---

## 5. Comandos Executados na Auditoria

```powershell
# Fase 1 — Obtenção do fonte de referência no Zeta Lab (somente leitura)
& 'C:\Users\mateu\.gemini\config\plugins\github\skills\github\scripts\gh.cmd' api repos/SyncSavvy/zeta-lab/contents/src/math/layerRotation.ts --jq .content

# Fase 1 — Definições de D e E (THM-0030 e THM-0032; sem leitura de THM-0033)
git -C 'C:\Users\mateu\dev\prime-research-lab' show 429eb307a8c00e15f81c308c869564c268212045:research/theorems/THM-0030.md
git -C 'C:\Users\mateu\dev\prime-research-lab' show 429eb307a8c00e15f81c308c869564c268212045:research/theorems/THM-0032.md

# Fase 1 — Verificação cega direta do layerRotation.ts (Node v24.13.1) e verificação completa em Python
node '...\issue62_blind\verify_ts_direct.mjs'
python '...\issue62_blind\blind_verify.py'

# Fase 2 — Leitura somente-leitura do commit 429eb30 e comparação dígito a dígito
git -C 'C:\Users\mateu\dev\prime-research-lab' show 429eb307a8c00e15f81c308c869564c268212045:research/theorems/THM-0033.md
git -C 'C:\Users\mateu\dev\prime-research-lab' show 429eb307a8c00e15f81c308c869564c268212045:experiments/python/qst0012_cross.py
git -C 'C:\Users\mateu\dev\prime-research-lab' show 429eb307a8c00e15f81c308c869564c268212045:experiments/results/qst0012_cross.txt
python '...\issue62_blind\phase2_compare.py'
```

**Divergências encontradas:** nenhuma.  
**Bloqueios encontrados:** nenhum (repositório mantido estritamente intacto/somente-leitura).
