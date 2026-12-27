# Revisão Independente e Adversarial — PR #68 (`0d9d4d703c2d1d96b03c1d35dcc95da98b1e5e6e`)

- **Alvo auditado:** PR #68 (`research/reproducao-issues-26-58`, commit `0d9d4d7`, base `59fbfe1`), comparado contra `origin/main` após PR #69 (`31514dc`, `git merge-tree` **LIMPO**).
- **Artefatos auditados:** `research/reviews/2026-12-27-REV-0022.md`, `research/sessions/2026-12-27-SES-0060.md`, `experiments/python/qst0004_phase_crosscheck.py`, `experiments/python/qst0005_modular_crosscheck.py`, `experiments/python/divisor_moments_controls.py`.
- **Alocação de IDs:** sem colisões (`REV-0022`, `SES-0060` livres frente à `main` `31514dc` e a todos os demais PRs abertos).
- **Veredito geral:** **Núcleo matemático e numérico CONFIRMADO nas 6 issues (`#58, #26, #15, #37, #38, #42`), mas REQUER AJUSTES ANTES DE MERGE** devido a 1 afirmação factual refutada em `REV-0022.md` §#26, 2 imprecisões técnicas em scripts (`#38` e `#58`), duplicação com scripts já existentes na `main` e ausência do ritual de encerramento (`AGENTS.md` §5).

---

## 1. Reexecução dos Scripts do PR #68 (100% exit 0) e Reimplementação Independente

| Script / Reprodução | Tempo | Resultado conferido |
| --- | ---: | --- |
| `experiments/python/divisor_moments_controls.py` | 0,88 s | `max variance errors [4.263256414560601e-14, 4.263256414560601e-14]`, 12 intervalos Hankel reproduzidos |
| `experiments/python/qst0005_modular_crosscheck.py` | 0,90 s | `[90407, 19348, 19209, 10708, 5908, 500, 255, 50]` reproduzido exatamente |
| `experiments/python/qst0004_phase_crosscheck.py` | 102,61 s | `1456 / 15501 / 161071 / 1654309`, `q=2: 1818863 3644955 843672`, `q=32: 2431241 2841313 726016` |
| Reimplementação independente `#58` (NumPy + SPF + `mpmath` 50 dígitos até $10^7$) | — | 0 divergências nos contadores, em R5 ($\pi_3$, $c_{\text{R5}} = 0{,}336783\ldots$, cota global $0{,}178916\ldots$) e em R4 (0 falhas em 11.479/16.003 testemunhas) |
| Reimplementação independente `#26` (via `THM-0006`, $1 \le n \le 200.000$) | — | 0 falhas de Lemas A/B/D; em $2\cdot 10^5$: `[182015, 38045, 37718, 20960, 11520, 1023, 514, 103]`, 0 ímpares e 0 quadrados sobreviventes |
| Reimplementação independente `#15`, `#37`, `#38` (`Fraction` + Bareiss exato + `mpmath` 50/80 dígitos) | — | 0 falhas numéricas; 1.420 zeros de $W_n(t)$ contados diretamente por troca de sinal em $1 \le n \le 120$ |
| Reprodução combinatória exata (força bruta $24\times 36$) + $(80\text{M}, 160\text{M}]$ (`#42`) | 215,19 s | `obs = 33.55523071`, `E_div = 43.05504589`, `E_matched = 47.57922135`, redução `32.26%`, Cantelli `0.547%` (0 discrepâncias) |

---

## 2. Achados, Refutações e Limitações Explícitas

### A. Afirmação factual **REFUTADA** em `REV-0022.md` (linha 25, Issue `#26`)
- `REV-0022.md` declara: *"A exclusão geral e a formalização dos dois lemas continuam pendentes."*
- **Refutação contra a `main` (`fe84424`, `SES-0013` / PR #29):** o módulo `formal/PrimeLab/Geometry/FiniteChecks.lean` **já formalizou e auditou em `AuditAxioms.lean`** o **Lema C** (`PrimeLab.Geometry.collision_unit_residue`) e o **ramo $3 \nmid n$ do Lema D** (`PrimeLab.Geometry.moment_two_mod_three`). Apenas o ramo $3 \mid n$ do Lema D permanece sem formalização em Lean 4 (e a exclusão geral `QST-0005` segue aberta).

### B. Falha de não-primitividade em `divisor_moments_controls.py` (Issue `#38`)
- O script elimina denominadores com `mult = lcm(a.denominator, b.denominator)` sem dividir por `gcd(A, B)`.
- Em **`(s = 5, r = 4)`** (um dos 12 casos tabelados no PR #68), ocorre **`gcd(A, B) = 7`**: o script imprime o intervalo não primitivo `[1.236851e14, 1.236855e14]` em vez da forma inteira primitiva `1.766933e13`. Em **`(s = 7, r = 6)`**, ocorre **`gcd(A, B) = 11`**.
- **Resultado matemático confirmado:** mesmo após reduzir à forma primitiva, a forma linear inteira explode superexponencialmente para $r = 3, 4, 5, 6$ em $s \in \{3, 5, 7\}$, confirmando a obstrução de irracionalidade.

### C. Deslocamento silencioso de definição no Teste B da Issue `#58`
- Em `qst0004_phase_crosscheck.py`, `u = m // P` restringe "casos dominantes" exclusivamente ao caso de expoente **$r = 1$** (`3.644.955` para $q=2$; `2.841.313` para $q=32$), pois $r \ge 2 \implies qu \ge 2P > P$.
- Em `REV-0018` / `EXP-0014`, a condição dominante $P > q(m/P^r)$ inclui $r \ge 2$, acrescentando `+4.665` casos para $q=2$ (`2.655` não cancelam) e `+1.461` para $q=32$ (`848` não cancelam). Além disso, a coluna *"Restante"* em `REV-0022.md` contabiliza apenas os *não-cancelamentos não dominantes*, não todos os ímpares não dominantes.
- **Crítica de `REV-0022` confirmada:** a prova de corte fixo em `REV-0018` §2.2 não justifica as taxas globais $O((\ln N)^{-\delta}) + O((\ln N)^{-1/2})$ ainda registradas em `REV-0018` §3 e `EXP-0014`; a ordem real de $17/64 - Z(N)/N$ segue aberta entre $\Omega((\log N)^{-1/2})$ (R5) e $O((\log\log N)^{-1/2})$ (R4).

### D. Duplicação com scripts da `main` e nuances complementares (`#15`, `#26`, `#37`, `#42`)
- **Duplicação:** `qst0005_modular_crosscheck.py` duplica integralmente `experiments/python/m2_modular_sieve.py` (`fe84424`); a seção `#15` de `divisor_moments_controls.py` duplica parcialmente `experiments/python/divisor_variance.py`.
- **Issue `#26` (necessidade de `min(pool) ≥ 13`):** verificou-se que $M_2(13) = (13^2+1)^2 \equiv 1 \pmod{13} \notin R_{13}$, confirmando que a filtragem prévia pelos Lemas A/B (elevando o mínimo para $30 \ge 13$) é logicamente indispensável; os 50 sobreviventes em $10^5$ têm todos a forma $2^v qr$ ($v \equiv 1 \pmod 3$).
- **Issue `#15`:** confirmada a discrepância em quadrados para pares não ordenados ($V_{\text{unord}}/V_{\text{ord}} = 3/4$ em $4,9,25,49$), com a nuance de que para divisores coprimos ($n > 1$) as versões ordenada e não ordenada coincidem identicamente.
- **Issue `#37` (cota mais justa provada):** como $\{v\} - \{(e+1)v\} \in (-\frac{e}{e+1}, \frac{e}{e+1}]$, vale a cota estrita mais fina $|N_n(T) - T\log n/\pi| < \sum_{p^e \parallel n} \frac{e}{e+1} < \omega(n)$ (para $n$ livre de quadrados o teto real é $\frac{1}{2}\omega(n)$, confirmado até $T=50.000$).
- **Issue `#42` (`QST-0009`):** reexecução do script de referência não substitui reimplementação independente; a cota de Cantelli (`0,547%`) é condicional às posições observadas em uma janela finita; a taxa assintótica do residual permanece aberta.

### E. Governança e ritual de encerramento (`AGENTS.md` §5)
- O PR #68 ainda não atualiza `CONTEXT.md`, `STATE.json` nem `CHANGELOG.md` (e o texto do PR *"Revisão experimental independente do PR editorial #67"* deve ser esclarecido como *separada do PR #67*, já que o PR #67 trata de Legendre/Andrica `OPN-0003`/`OPN-0004`).

---

## 3. Recomendações Objetivas Antes do Merge
1. Corrigir a linha 25 de `REV-0022.md` citando `FiniteChecks.lean` (`collision_unit_residue` e `moment_two_mod_three`, restando apenas o ramo $3 \mid n$ do Lema D).
2. Dividir por `gcd(A, B)` em `divisor_moments_controls.py` (`#38`) ou declarar explicitamente a não-primitividade em `(5, 4)` e `(7, 6)`.
3. Explicitar que o Teste B (`#58`) usa o subconjunto $r = 1$ ($m = pu, p > qu$) frente à definição $r \ge 1$ de `REV-0018`.
4. Referenciar/reconciliar os scripts já presentes na `main` (`m2_modular_sieve.py`, `divisor_variance.py`, `SES-0013`) e atualizar `CONTEXT.md`, `STATE.json` e `CHANGELOG.md` sobre `31514dc` antes da integração humana.
