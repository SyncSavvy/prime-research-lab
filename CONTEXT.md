# CONTEXT.md — Memória Cumulativa de Continuidade

> Última atualização: 2026-12-12 | Sessão: `SES-0002` | Branch: `feat/initial-lab-infrastructure`

## Estado Atual do Laboratório

Após a inicialização (`SES-0001`), a sessão `SES-0002` consolidou a confiabilidade científica, formal e de segurança em resposta à auditoria do ChatGPT (`research/inbox/2026-12-12-INB-0002.md`):

1. **Interface Web (Astro 5 Starlight + React 19 + MDX + KaTeX):** 20 páginas cobrindo todas as 12 linhas de pesquisa, 14 componentes reutilizáveis e visualizações interativas (`MultiplicativeSpace`, `DivisorGeometry`, `PrimeFactorization`, `DependencyGraph` com suporte ao tipo `research_question`).
2. **Registro Canônico (`research/registry.json`):** 24 registros (`DEF-0001`..`DEF-0006`, `THM-0001`..`THM-0005`, `LEM-0001`..`LEM-0003`, `CON-0001` [`SUPERSEDED`], `QST-0001` [`OPEN`], `OPN-0001`..`OPN-0002`, `INV-0001`..`INV-0004`, `EXP-0001`..`EXP-0002`). O validador `scripts/validate-registry.mjs` agora também verifica a existência real do símbolo Lean declarado em cada arquivo e exige `verifiedCommit` (SHA), `lastCheckedAt`, `semanticMatchVerified: true`, `reviewStatus: "APPROVED"` e whitelist de axiomas para `FORMALLY_VERIFIED`.
3. **Revisão e Formalização de `LEM-0002`:** Revisado independentemente em `research/reviews/2026-12-12-REV-0002.md` (rev 2: subtração bem-definida no monoide, salto estrito quando $a_p = b_p$, suporte sempre não vazio e disjunto incluindo $a = b = 0$, e predicado `PrimeSupported`) e formalizado sem `sorry` em `formal/PrimeLab/Primes/TransportedAddition.lean`.
4. **Reclassificação de `CON-0001` → `QST-0001`:** `CON-0001` preservado como `SUPERSEDED` e substituído por `QST-0001` (`type: "research_question"`) até que exista proposição quantitativa falsificável.
5. **Lean 4 + Auditoria Automatizada de Axiomas (`formal/`):** 3 detalhes estáticos corrigidos em `ExponentMonoid.lean`, `DivisorCount.lean` e `DirichletBridge.lean`; criado `formal/PrimeLab/AuditAxioms.lean` e `scripts/audit-lean-axioms.mjs` (integrado ao `ci-lean.yml`), admitindo apenas `propext`, `Classical.choice`, `Quot.sound`. **Atenção:** `elan`/`lake` não está instalado neste host Windows, portanto todos os itens permanecem honestamente em `formalizationStatus: "IN_PROGRESS"` até execução real de `lake build` no CI.
6. **Orquestrador & Provedor IA (`agents/orchestrator/`):** Governança (`assertRoleSeparation`, `evaluateDependencyReadiness`), reserva de orçamento ANTES da execução (`BLOCKED_BUDGET`), concorrência limitada, cancelamento via `AbortSignal`, persistência JSON e `OpenAICompatibleProvider` com trava dupla (execução paga desativada por padrão).
7. **Segurança de Workflows e Ingestão:** `scripts/ingest-chatgpt.mjs` bloqueia segredos/tokens/chaves PEM/e-mails (PII) e neutraliza injeções; workflows `.github/workflows/` endurecidos com `persist-credentials: false`, sanitização via `env:` e auditoria automatizada de axiomas.

## Pontos Críticos para a Próxima IA

- **Bloqueios externos neste host:** `elan`/`lake` ausente, `gh` CLI ausente e HTTPS externo para GitHub bloqueado por certificado TLS (`SEC_E_UNTRUSTED_ROOT`). Push e abertura do PR devem ser feitos por Mateus para disparar `ci-lean.yml`, `ci-web-and-registry.yml` e `ci-latex.yml`.
- **Nunca promover a `FORMALLY_VERIFIED`** sem execução real de `lake build` + `audit-lean-axioms.mjs` + `verifiedCommit` + `semanticMatchVerified: true`.
- **Registros canônicos de referência:** `research/registry.json`, `STATE.json`, `DECISIONS.md`, `ROADMAP.md`, `research/sessions/2026-12-12-SES-0002.md`.
