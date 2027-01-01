# ROADMAP.md — Planejamento Científico Dinâmico

## Escada de 90°, hélice e segunda diferença de R² · SES-0072 · REV-0025 · 01/01/2027

Concluída a revisão adversarial independente, reprodução exata e formalização Lean 4 do núcleo algébrico das Issues #87 e #88 (`INV-0003` / `QST-0004`, `StaircaseHelixR2.lean`, 280/280 declarações auditadas), mantendo intactos o registro canônico e o volume aprovado *Collected Papers*. Permanece prioritário o fechamento analítico de `THM-0024` (`CHANGES_REQUESTED`), a consulta histórica de `THM-0027` e a questão aberta em `QST-0004` sobre reconstrução via espectro de alturas da hélice e paridade de fileira.

## Reconciliação pós-merge · SES-0067 · 28/12/2026

PR #73 integrado e verificado. A prioridade científica é revisar a [fórmula de interfaces](research/open-problems/QST-0009/SES-0067-interfaces.md) e obter controle quantitativo em THM-0024. Seguem a consulta bibliográfica de THM-0027, a Parte VI de INV-0009 e a revisão dos resultados propostos. Sem nova investigação ou promoção automática. Os registros anteriores são históricos.

## Consistência científica (2ª rodada) · SES-0066 · REV-0024 · 28/12/2026

Concluída a revisão adversarial do PR #73, expansão das demonstrações pendentes nos Capítulos 4, 8 e 9, auditoria linha a linha de `papers/phase-cancellations/main.tex`, ampliação da cobertura Lean 4 para 265 declarações auditadas (sem novas promoções) e inspeção visual integral dos PDFs. Após integração do PR #73, seguem o fechamento das lacunas analíticas de `THM-0024` (`CHANGES_REQUESTED`); consulta a MathSciNet/zbMATH para originalidade de `THM-0027`; e deliberação externa sobre os itens em `PROOF_PROPOSED`. Nenhuma nova investigação.

## Consistência científica · SES-0065 · 28/12/2026

Priorizar revisão dos capítulos 4 e 8, correção de THM-0024 e leitura independente do preprint de THM-0027. Nenhuma nova investigação.

Este roadmap evolui conforme novos resultados, contraexemplos, verificações Lean e contribuições do ChatGPT — não é uma lista fixa.

## Fase 1 — Infraestrutura Inicial e Confiabilidade (`SES-0001`–`SES-0002`, integradas via PR #2 / PR #3)
- [x] Interface Astro Starlight + React + TypeScript + MDX + KaTeX (`npm run dev`, `npm run build`, `npm run check`)
- [x] Registro científico canônico (`research/registry.json`), JSON Schema, validador DAG e gates anti-falsificação
- [x] 14 componentes científicos + visualizações interativas A/B (`MultiplicativeSpace`) e D (`DivisorGeometry`)
- [x] 12 linhas de pesquisa e 4 dossiês iniciais (`INV-0001`..`INV-0004`)
- [x] Revisão independente e formalização sem `sorry` de `LEM-0002` (`TransportedAddition.lean`, `REV-0002`)
- [x] Reclassificação de `CON-0001` → `QST-0001` (`research_question`) preservando histórico
- [x] Auditoria automatizada de axiomas Lean (`AuditAxioms.lean` + `audit-lean-axioms.mjs`) integrada ao `ci-lean.yml`
- [x] Orquestrador endurecido (dependências verificadas, orçamento prévio, concorrência, cancelamento, persistência, separação de papéis e `OpenAICompatibleProvider` com trava dupla)
- [x] Segurança endurecida nos workflows GitHub Actions e em `scripts/ingest-chatgpt.mjs`

## Fase 2 — Correção Real do Lean 4, Auditoria Semântica e Governança (`SES-0003` — Atual)
- [x] Corrigir erros reais do workflow Lean `49024193594` (`DivisorCount.lean:26,52`, `ExponentMonoid.lean:22,25`) e falhas subsequentes em `TransportedAddition.lean` (API Mathlib v4.14.0)
- [x] Executar localmente `lake build` real + auditoria transitiva de axiomas (`#print axioms`) em Lean 4.14.0 + Mathlib v4.14.0 (via WSL Ubuntu) e fixar `formal/lake-manifest.json`
- [x] Auditar correspondência semântica Lean ↔ Registro Científico (`research/reviews/2026-12-12-REV-0003.md`)
- [x] Substituir tarifa fixa do orquestrador por configuração específica por modelo (`agents/orchestrator/pricing.ts`) e ampliar o contexto matemático fornecido aos agentes (`agents/orchestrator/context.ts`)
- [x] Documentar configuração de Branch Protection / Rulesets na `main` para impedir merges com CI reprovado (`CONTRIBUTING.md`, `DEC-0011`)
- [x] Confirmar aprovação efetiva de `ci-lean.yml` na main após PR #4 (run 49038362059)
- [x] Ativar proteção da branch `main`: Ruleset #29389691 ativo (confirmado em 27/12/2026), checks estritos, PR obrigatório, sem bypass e bloqueio de force push/exclusão.
- [ ] Alinhar os dois controles residuais do Ruleset à política: 1 aprovação humana e descarte de aprovações antigas (não configurados na leitura de 27/12/2026).
- [x] Preparar promoção de `THM-0001` e `THM-0002` em PR com evidência CI e REV-0003 (revisão humana/merge pendentes).
- [ ] Fechar lacunas parciais de `LEM-0001`, `LEM-0002`, `THM-0003` e `LEM-0003` antes de promovê-los.

## Fase 3 — Aprofundamento Científico (`INV-0002`, `INV-0004`)
- [x] Registrar nova frente `QST-0002` vinculada a `INV-0002`: previsibilidade das coordenadas primas e condições necessárias e suficientes para saltos de valoração em $a \oplus b$ quando $a_p = b_p$ (com lemas auxiliares formais `expVec_add_jump_iff` e `expVec_add_two_strict_jump`)
- [ ] Ampliar `EXP-0001` sobre pares coprimos e pares com $a_p = b_p$ em famílias $\{2,3,5,7\}$-suaves para alimentar `QST-0001` e `QST-0002`
- [ ] Estudar métricas ($\ell^1$, $\ell^2$, Hamming, peso logarítmico $\sum a_p \ln p$) no monoide livre $\mathbb{N}^{(\mathbb{P})}$
- [ ] Formalizar `THM-0004` em Lean 4 usando módulos `LSeries` de Mathlib4
- [ ] Preparar primeira revisão completa do artigo `papers/multiplicative-geometry/main.tex`

- [x] Propor frente de acessibilidade prima e executar EXP-0003 (SES-0006; revisão pendente).
- [ ] Revisar LEM-0004/0005/0006 e investigar distribuição de B_S(p) (QST-0003).
- [x] Incorporar Teoria dos Momentos Geométricos dos Divisores (`DEF-0008`, `THM-0006`..`THM-0009`, `LEM-0007`, `LEM-0008`, `QST-0004`, `EXP-0004`), visualização interativa com ordem $k$ e formalização finita `DivisorMoments.lean` (`SES-0007`, Issue #8).
- [x] Consolidar PRs #9 e #10 na branch única `research/inv-0003-divisor-moments-consolidated` (`SES-0008`, Issue #11): corrigir precisão `BigInt`, fronteira $k = 0$ em `THM-0008`, contraexemplo livre de quadrados $M_2(2)M_2(3) \neq M_2(6)$, cobertura 39/39 em `AuditAxioms.lean`, propor `THM-0010`..`THM-0012` (`PROOF_PROPOSED`), registrar `QST-0005` (`OPEN`) e reproduzir `EXP-0005` ($M_2$ sem colisões até $N = 2.000.000$).
- [x] Revisar independentemente a Issue #22 (`QST-0005` — obstruções congruenciais primo–composto de $M_2$, `SES-0011` / `REV-0008`): registrar `LEM-0010` (Lema A, ajuste `$q$ primo`), `LEM-0011` (Lema B), reproduzir `EXP-0007` ($N = 100.000$ e $500.000$, 0 colisões) e formalizar ambos em Lean 4 (`DivisorMomentCongruences.lean`, 51/51 declarações auditadas).
- [ ] Avançar Etapa 2 de `QST-0005` (módulos ímpares e análise diofantina de $M_2(n) = (p^2+1)^2$, mantendo `QST-0005` estritamente `OPEN`) e revisar independentemente `THM-0010`, `THM-0011` e `THM-0012` (`PROOF_PROPOSED`).
- [x] Obter aprovação humana da proposta de protocolo v1.1 (`DEC-0017` / `DEC-0038`); emendas aplicadas na branch dedicada de governança.
- [x] Preparar integração do PR #71 de governança; a presença destas emendas na main registra sua integração após CI e autorização humana explícita.
- [ ] Investigar distribuição hiperbólica $t = \ln(b/a)$, divisores próximos de $\sqrt{n}$ e estabilidade da reconstrução via Newton (`QST-0004`).
- [x] Implementar Dispatcher de Tarefas (`SCI`, `ENG`, `PUB`, `AUTO` — `Issue #21`, `DEC-0020`, `SES-0010`) e executar 1 ciclo `AUTO` priorizando engenharia → selecionada e entregue **Issue #19** (`DependencyGraph` ampliado e navegável em PR independente).
- [x] Integrar correção dos cards (#27) e exploração A/B ampliada (#28).

- [x] Abrir Investigação G (`INV-0005`): Geometria Espectral da Aritmética ($\mathcal{H}$, $H$, $T_p$, $K_{\mathrm{sim}}$, $R$, $\mathcal{H}_{\mathrm{sim}}^*$, $C^*(s)$), experimento `EXP-0006`, módulo visual `SpectralExplorer`, manuscrito `papers/spectral-arithmetic/main.tex` e formalização finita `ArithmeticSpectrum.lean` (`SES-0009`, PR independente sem colisões com PR #12).
- [ ] Revisar independentemente `THM-0013`–`THM-0017`, `LEM-0009` e `EXP-0006`; conectar `THM-0015` a `DEF-0008`/`THM-0007` após merge do PR #12; investigar `QST-0006` (polos de $F_k^*(s)$ e resíduos em $\rho/2$).
- [x] Abrir Investigação H (`INV-0008`): Geometria Intrínseca do Espectro Aritmético Infinito (`DEF-0011`–`0012`, `LEM-0012`–`0013`, `THM-0018`–`0020`, `QST-0007`, `EXP-0008`), revisão adversarial `REV-0010`, bibliografia verificável, catálogo de contraexemplos, manuscrito LaTeX `papers/intrinsic-arithmetic-geometry/main.tex` e 18 teoremas finitos em `IntrinsicArithmeticGeometry.lean` (`SES-0021`).
- [ ] Avançar `QST-0007` (obstruções estruturais à positividade de Stieltjes–Hankel $H_r, H'_r \succ 0$ sem assumir RH) e derivar cotas explícitas de erro finito para a inversão por curvatura $K(s)$.

## Fase 4 — Consolidação Formal, Revisão Independente e Artigo Unificado (`INV-0003` / `QST-0004` / `QST-0012`, `SES-0057`)
- [x] Conduzir revisão independente multi-agente (`REV-0020`, Agentes A–E) sobre `THM-0027`, `THM-0029`–`THM-0035` e `EXP-0014`, `EXP-0016`–`EXP-0020` (PRs `#59`, `#61`, `#63`; Issues `#58`, `#62`), reproduzindo todos os 6 experimentos com 0 discrepâncias.
- [x] Formalizar integralmente em Lean 4 `THM-0030` (níveis 0–2) e `THM-0035` (`LayerDeformation.lean`, 27 teoremas) e fechar 100% do núcleo finito/algébrico de `THM-0027` (`PhaseCancellationsBridge.lean`, 16 teoremas), alcançando 231 declarações auditadas sem `sorry` nem axiomas customizados.
- [x] Produzir e compilar o artigo científico consolidado `papers/arithmetic-rotations/main.tex` (16 páginas, TikZ, bibliografia verificada) e integrá-lo a `.github/workflows/ci-latex.yml`.
- [x] Preparar PR exclusivo de promoção formal (`FORMALLY_VERIFIED`) para `THM-0030`, `THM-0034` e `THM-0035` (`REV-0023` / `SES-0062`, commit auditado `b6b964b` sobre `31514dc`, 232/232 declarações, preservando a Biblioteca de Provas do PR #69 e mantendo `THM-0029` e `THM-0027` fora da promoção; integrado pelo mantenedor no PR #70 (`a3a871a`).
- [ ] Avançar `QST-0012` (ordem assintótica de $\sum_{n\le X} D(n)$ e infinitude de coincidências com uma articulação) e taxa do déficit $17/64 - Z(N)/N$.
