# Auditoria de Governança e Integração dos PRs Antigos (`#44`–`#57`)

- **Repositório:** `SyncSavvy/prime-research-lab`
- **Base `origin/main` auditada:** `31514dc98b34975b0f2eebcca4f92cc211c337aa` (pós-PR `#69` / `SES-0063`, Biblioteca de Provas), com comparação histórica contra `01e8d4324d04e57b487d9ed0625caab527a96d96` (pós-PR `#67`).
- **Escopo:** Todos os 11 PRs antigos (`#44`, `#46`, `#47`, `#49`, `#50`, `#51`, `#53`, `#54`, `#55`, `#56`, `#57`), com checagem cruzada contra PR `#68` (`REV-0022`/`SES-0060`) e contra a branch exclusiva de promoção formal `research/formal-promotion-qst0004` (`REV-0023`/`SES-0062`/`DEC-0037`).
- **Nenhum merge foi executado.**

---

## 1. Achados Sistêmicos Críticos

1. **PR `#44` está 100% suplantado pelo PR `#45` (`9da6634` / `SES-0034`) — FECHAR SEM MERGE:**
   - Tanto sua branch-base (`research/issue-42-prime-semiprime-contrast`, `c4eaf5f`) quanto seus dois commits científicos (`c94fff6` `SES-0032` e `a37fc5e` `SES-0033`) já são ancestrais de `origin/main`.
   - Todos os 8 arquivos científicos (`INB-0024`, `SES-0032`, `SES-0033` e as 5 notas de `QST-0009`) possuem SHA-1 de blob **idêntico** na `main`.
   - Fundi-lo contra `31514dc` produz **5 conflitos** (`CHANGELOG.md`, `CONTEXT.md`, `STATE.json`, `research/registry.json`, `inv-0010-sieve-energy-correlations.mdx`) e **reverteria as correções independentes da `SES-0034`** (regredindo `QST-0009` da rev 4 para rev 3).
2. **Impacto imediato da integração do PR `#69` (`31514dc`):**
   - Antes do PR `#69` (`01e8d43`), os 10 PRs restantes (`#46`–`#57`) fundiam limpos individualmente via `git merge-tree`.
   - Após o PR `#69` atualizar `STATE.json` (`SES-0063` / `feat/biblioteca-provas`), **todos os 10 PRs (`#46, #47, #49, #50, #51, #53, #54, #55, #56, #57`) agora apresentam conflito em `STATE.json`** contra `31514dc` (exigindo nova sincronização com `origin/main` antes de qualquer integração).
   - Entre si, **21/21 pares** dos PRs independentes que miram `main` (`#46, #47, #49, #50, #51, #53, #57`) conflitam entre si (em particular, `#49` vs `#57` conflita em **6 arquivos**: `registry.json`, `PrimeLab.lean`, `AuditAxioms.lean`, `STATE.json`, `CONTEXT.md`, `CHANGELOG.md`).
3. **Lacuna crítica de CI e bug de `STATE.json` na cadeia empilhada `#53 → #54 → #55 → #56`:**
   - Cadeia linear estrita verificada: `01e8d43 ⊂ #53 (2ac537a) ⊂ #54 (60d028d) ⊂ #55 (89d6f2f) ⊂ #56 (916ff8a)`.
   - Como os 3 workflows de CI (`ci-web-and-registry.yml`, `ci-lean.yml`, `ci-latex.yml`) só disparam em `pull_request` com `base: main`, **`#54`, `#55` e `#56` têm `0/0` execuções de CI** (e seus registros `SES-0045`–`SES-0047` declaram que `ajv`/`vitest`/`astro`/Lean também não rodaram localmente).
   - **`#54`, `#55` e `#56` gravam o SHA do PR pai em `STATE.json.mainHeadCommit`** (`2ac537a`, `60d028d`, `89d6f2f`) em vez do commit da `main`.
   - **`#55` possui dependência direta de execução em `#54`:** `experiments/python/qst0004_fusoes.py` executa `from qst0004_mapa_lacunas import forecast, prime`.
4. **Zero promoções prematuras a `FORMALLY_VERIFIED` e zero violações de política Lean nos 11 PRs:**
   - Apenas `#49` (`DiagonalCircles.lean`, 22/22 auditados) e `#57` (`QuadraticNormCore.lean`, 8/8 auditados) adicionam código Lean; ambos possuem 0 `sorry`/`admit`/`axiom`, CI Lean verde sobre `01e8d43` e permanecem honestamente em `PROOF_PROPOSED`/`IN_PROGRESS`.
5. **Zero colisões reais de arquivos ou chaves no `registry.json`, mas 4 referências cruzadas quebradas em prosa + 1 branch remota obsoleta:**
   - `#49` (`SES-0037`, `REV-0017 §8`, `SES-0041`) e `#50` (`SES-0042 §6`) ainda referenciam `#47` como `SES-0035`/`INB-0025` (hoje de `#46`; `#47` foi renumerado para `SES-0061`/`INB-0045`).
   - `#51` (`SES-0039`) ainda referencia o escore $F$ de `#50` como **`SES-0038`** e aponta para o commit obsoleto `076fb6f` (`SES-0038` pertence ao `#49`; `#50` é `SES-0042`).
   - `#49` (`DEC-0030`) reserva `THM-0025`/`SES-0036` para a branch remota sem PR `origin/research/qst-0009-slow-wave-spectral-suppression` (`6dcb75b`), mas `SES-0036` já está na `main` (GitHub Pages) e `THM-0025` hoje pertence ao **`#57`**.

---

## 2. Matriz Completa dos 11 PRs Antigos (Atualizada contra `main = 31514dc`)

| PR | Branch (`HEAD`) | Base / Dependência | Draft | CI | `merge-tree` vs `31514dc` | IDs alocados (e colisões) | Risco de sobrescrita | Recomendação individual e pré-condições |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| **#44** | `research/qst-0009-auditoria-transferencia` (`11cf493`) | `c4eaf5f` (**já na `main`**) | Sim | `0/0` | **CONFLITO (5 arqs)** (`CHANGELOG`, `CONTEXT`, `STATE`, `registry`, `inv-0010...mdx`) | `INB-0024`, `SES-0032`, `SES-0033` (já na `main`), `QST-0009` rev 3 vs `main` rev 4 | **CRÍTICO** — reverte `SES-0034` e perde 30+ itens recentes | **FECHAR COMO SUPLANTADO.** Referenciar PR `#45` (`9da6634`) e os ancestrais integrados `c94fff6`/`a37fc5e`. Não integrar nem redirecionar base. |
| **#46** | `research/inv-0011-prime-partitions` (`5eeb80f`) | `main` | Sim | `3/3` PASS (sobre `01e8d43`) | **CONFLITO** (`STATE.json`) | `INV-0011`, `LEM-0015`, `EXP-0011`, `INB-0025`, `SES-0035`, `DEC-0023` (0 colisões de arquivo; prosa de `#49`/`#50` ainda cita `INB-0025`/`SES-0035` para `#47`) | Baixo solo (após sync); alto concorrente (`registry`, `STATE`, `DECISIONS`, `tests/registry.test.ts` 10→11) | **SEGURAR (DECISÃO DE GOVERNANÇA).** (1) Deliberação humana explícita sobre abrir a 11ª investigação `INV-0011` vs incorporar em `INV` existente; (2) revisão independente `REV-XXXX` de `LEM-0015` + salvar saída JSON de `EXP-0011`; (3) corrigir ordem de `DEC-0023`, sincronizar com `31514dc`, sair de draft e revalidar `3/3` CI. |
| **#47** | `research/qst-0004-desvio-focal` (`6900349`) | `main` | Sim | `3/3` PASS (sobre `01e8d43`) | **CONFLITO** (`STATE.json`) | `INB-0045`, `SES-0061` (0 colisões com `main`, `#68`, promoção formal ou demais PRs) | Baixo solo (não altera `registry` nem Lean) | **ONDA A — PRONTO APÓS SYNC E UNDRAFT.** Já revisado e reproduzido independentemente em `#49` (`REV-0017 §8` / `SES-0041`). Sincronizar `STATE.json` com `31514dc` (alinhar `lastSessionId`), sair de draft, confirmar `3/3` CI verde e aprovar merge humano. |
| **#49** | `research/qst-0004-circulos-fases` (`1f948df`) | `main` (referenciado por `#50`) | Sim | `3/3` PASS (sobre `01e8d43`) | **CONFLITO** (`STATE.json`) | `THM-0026`, `EXP-0013`, `INB-0026`, `REV-0017`, `SES-0037/38/41`, `DEC-0030` (0 colisões de arquivo; refs de prosa obsoletas para `#47` e `THM-0025`/`SES-0036`) | Baixo solo; **6 arquivos em conflito vs `#57`** (`registry`, `PrimeLab`, `AuditAxioms`, `STATE`, `CONTEXT`, `CHANGELOG`) | **ONDA A — FORTE CANDIDATO APÓS AJUSTES.** Maior maturidade (`REV-0017`, `DiagonalCircles.lean` 22/22 auditados, `EXP-0013` JSON, paridade `zeta-lab`). Antes do merge: (1) atualizar refs de prosa (`#47`→`SES-0061`/`INB-0045`, `DEC-0030`, contagem `149/149`→real); (2) mover `import { DiagonalPhases }` para o topo de `divisor-circles.mdx` e normalizar blocos `$`; (3) incluir `THM-0026` no `scientificCatalog.ts` (e conferir `proof-library.test.ts` de PR `#69`!); (4) sincronizar com `31514dc`, sair de draft e validar `3/3` CI. |
| **#50** | `research/qst-0004-correlacao` (`915446d`) | `main` (conceitualmente após `#49`; precede `#51`) | Sim | `3/3` PASS (sobre `01e8d43`) | **CONFLITO** (`STATE.json`) | `INB-0027`, `INB-0029`, `SES-0042`, `SES-0043` (0 colisões; `SES-0042 §6` ainda cita `#47` como `SES-0035`) | Baixo solo (sem alterações em `registry`, Lean ou UI) | **ONDA C — SEGURAR ATÉ `#49` E REVISÃO.** (1) Integrar preferencialmente após `#49`; (2) revisão independente das provas de `SES-0042`/`SES-0043` e reprodução dos 3 scripts Python; (3) corrigir `SES-0035 → SES-0061` em `SES-0042 §6` e link `9382a08`; (4) sincronizar com `31514dc`, sair de draft e validar `3/3` CI. |
| **#51** | `research/qst-0004-deslocamentos` (`0017d26`) | `main` (conceitualmente após `#50`) | Sim | `3/3` PASS (sobre `01e8d43`) | **CONFLITO** (`STATE.json`) | `INB-0028`, `SES-0039` (**colisão de referência em prosa:** `SES-0039` atribui o escore $F$ de `#50` a `SES-0038` / `076fb6f`) | Baixo solo (sem alterações em `registry`, Lean ou UI) | **ONDA C — SEGURAR ATÉ `#50` E REVISÃO.** (1) Corrigir link errado `SES-0038`/`076fb6f` → `SES-0042` (`#50`) em `SES-0039.md`; (2) revisão independente da prova Siegel–Walfisz e reprodução de `qst0004_doubled_gaps.py` até $10^8$; (3) sincronizar com `31514dc`, sair de draft e validar `3/3` CI. |
| **#53** | `research/qst-0004-cordas-raizes` (`2ac537a`) | `main` (**raiz de `#53→#54→#55→#56`**) | Não | `3/3` PASS (sobre `01e8d43`) | **CONFLITO** (`STATE.json`) | `INB-0030`, `SES-0044` (0 colisões; herdado por `#54`–`#56`) | Baixo solo (6 arquivos, sem `registry`/Lean/UI) | **ONDA B (PASSO 1) — RAIZ PRONTA APÓS SYNC.** Sincronizar `STATE.json` com `31514dc`, confirmar `3/3` CI, revisão humana de `INB-0030`/`SES-0044` e integrar **antes** de `#54 → #55 → #56` (ou consolidar a cadeia em PR único sobre `main`). |
| **#54** | `research/qst-0004-mapa-lacunas` (`60d028d`) | **`#53`** (ancestral de `#55`, `#56`) | Não | **`0/0`** (base ≠ `main`; locais pulados) | **CONFLITO** vs `31514dc` (`STATE.json`); LIMPO vs `#53` | `INB-0031`, `SES-0045` (0 colisões) | Médio (`STATE.json.mainHeadCommit = 2ac537a` incorreto) | **ONDA B (PASSO 2) — BLOQUEADO SEM CI.** (1) Integrar `#53` primeiro; (2) redirecionar base para `main`, corrigir `STATE.json.mainHeadCommit` e disparar `3/3` CI; (3) revisar independentemente `INB-0031` e `qst0004_mapa_lacunas.py`. |
| **#55** | `research/qst-0004-fusoes` (`89d6f2f`) | **`#54`** (**importa `#54` em Python**; ancestral de `#56`) | Não | **`0/0`** (base ≠ `main`; locais pulados) | **CONFLITO** vs `31514dc` (`STATE.json`); LIMPO vs `#54` | `INB-0032`, `SES-0046` (0 colisões) | Médio (`STATE.json.mainHeadCommit = 60d028d` incorreto) | **ONDA B (PASSO 3) — BLOQUEADO SEM CI.** (1) Integrar `#53` e `#54` primeiro; (2) redirecionar base para `main`, corrigir `STATE.json.mainHeadCommit` e validar `3/3` CI; (3) revisar `qst0004_fusoes.py`/`.csv`. |
| **#56** | `research/qst-0004-limite-diagonal` (`916ff8a`) | **`#55`** (topo de `#53→#54→#55→#56`) | Não | **`0/0`** (base ≠ `main`; locais pulados) | **CONFLITO** vs `31514dc` (`STATE.json`); LIMPO vs `#55` | `INB-0033`, `SES-0047` (0 colisões) | Médio (`STATE.json.mainHeadCommit = 89d6f2f` incorreto) | **ONDA B (PASSO 4) — BLOQUEADO SEM CI.** (1) Integrar `#53→#54→#55` primeiro; (2) redirecionar base para `main`, corrigir `STATE.json.mainHeadCommit` e validar `3/3` CI; (3) auditar independentemente a transcrição da Tabela 8 de Oliveira e Silva–Herzog–Pardi em `qst0004_diagonal_limite.py`. |
| **#57** | `research/qst-0004-normas` (`dcff609`) | `main` (conflita em 6 arqs com `#49`) | Não | `3/3` PASS (sobre `01e8d43`) | **CONFLITO** (`STATE.json`) | `THM-0025`, `INB-0034`, `SES-0048` (0 colisões com PRs abertos; colide em `THM-0025` com branch remota obsoleta `6dcb75b`) | Baixo solo; **6 arquivos em conflito vs `#49`** | **ONDA C — SEGURAR PARA REVISÃO E METADADOS.** `QuadraticNormCore.lean` tem 8/8 lemas auditados (parcial, honesto). Antes do merge: (1) revisão independente `REV-XXXX` de `THM-0025` e `qst0004_normas.py`; (2) preencher `THM-0025.formalization` (hoje `null` com `IN_PROGRESS`), incluir `THM-0025` em `STATE.activeIds`, adicionar dependência `DEF-0005` e verificar `proof-library.test.ts` (exige `proofPath` legível!); (3) substituir URL de branch em `INB-0034.md`; (4) aposentar branch remota `6dcb75b`; (5) sincronizar com `31514dc` e `#49`, validar `3/3` CI. |

---

## 3. Mapa Canônico de Alocação de IDs (Zero Colisões Confirmado após PR `#69`)

- **`origin/main` (`31514dc`, pós-PR `#69`):** `INV-0001..0010`, `DEF-0001..0014`, `LEM-0001..0014`, `THM-0001..0024, 0027, 0029..0035`, `EXP-0001..0010, 0014, 0016..0020`, `QST-0001..0009, 0012`, `OPN-0001..0004`, `CON-0001`, `INB-0001..0021, 0024, 0035, 0037..0044`, `REV-0001..0010, 0013..0015, 0018..0021`, `SES-0001..0025, 0027..0030, 0032..0034, 0036, 0040, 0049, 0051..0059, 0063`, `DEC-0001..0022, 0025..0028, 0031, 0033..0036`.
- **PR exclusivo de promoção formal (`research/formal-promotion-qst0004`):** `REV-0023`, `SES-0062`, `DEC-0037` (**0 colisões** com `main` `31514dc` e todos os 12 PRs abertos).
- **PR `#68`:** `REV-0022`, `SES-0060` (**0 colisões**; merge **LIMPO** contra `31514dc`).
- **PR `#46`:** `INV-0011`, `LEM-0015`, `EXP-0011`, `INB-0025`, `SES-0035`, `DEC-0023`.
- **PR `#47`:** `INB-0045`, `SES-0061`.
- **PR `#49`:** `THM-0026`, `EXP-0013`, `INB-0026`, `REV-0017`, `SES-0037`, `SES-0038`, `SES-0041`, `DEC-0030`.
- **PR `#50`:** `INB-0027`, `INB-0029`, `SES-0042`, `SES-0043`.
- **PR `#51`:** `INB-0028`, `SES-0039`.
- **Cadeia `#53 → #54 → #55 → #56`:** `INB-0030..0033`, `SES-0044..0047`.
- **PR `#57`:** `THM-0025`, `INB-0034`, `SES-0048`.

---

## 4. Ordem Recomendada de Integração Futura (Mediante Aprovação Humana)

1. **Ação imediata (limpeza):** Fechar **`#44`** como suplantado pelo PR `#45` (`9da6634`) e aposentar a branch remota sem PR `origin/research/qst-0009-slow-wave-spectral-suppression` (`6dcb75b`).
2. **Prioridade imediata:** Integrar o PR exclusivo de promoção formal (`research/formal-promotion-qst0004`, `REV-0023` / `SES-0062`) e, após as 4 correções registradas, integrar o **`#68`** (`REV-0022` / `SES-0060`).
3. **Onda A (revisados):** Sincronizar com `main` e integrar **`#47`** e **`#49`** (após corrigir refs de prosa, `divisor-circles.mdx`, `scientificCatalog.ts` e compatibilidade com `tests/proof-library.test.ts` do PR `#69`).
4. **Onda B (cadeia `#53 → #54 → #55 → #56`):** Integrar estritamente em ordem (reapontando cada filho para `main`, corrigindo `STATE.json.mainHeadCommit` e exigindo `3/3` CI verde em cada etapa) ou consolidar a pilha em um único PR validado contra `main`.
5. **Onda C (revisões independentes pendentes):** **`#57`** (após `REV-XXXX`, `THM-0025.formalization`, `STATE.activeIds`, `proofPath` compatível com `proof-library.test.ts` e coordenação com `#49`), **`#50`** (após `#49` + revisão + fix `SES-0035→0061`) e **`#51`** (após `#50` + revisão + fix `SES-0038→0042`).
6. **Deliberação separada de governança:** **`#46`** (`INV-0011`) somente após decisão humana explícita sobre abrir nova investigação, mais `REV-XXXX` e JSON de `EXP-0011`.
