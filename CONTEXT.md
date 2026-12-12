# CONTEXT.md — Memória Cumulativa de Continuidade

> Última atualização: 2026-12-12 | Sessão: `SES-0003` | Branch: `research/inv-0002-lean-build-fixes` | Base `main`: `f352563`

## Estado Atual do Laboratório

Após a integração dos PRs #2 (`c20b5ec`) e #3 (`f352563`) na `main` (sendo confirmado que `research/sessions/2026-12-12-SES-0002.md` já está presente na `main` via PR #3), a sessão `SES-0003` atendeu integralmente a auditoria `research/inbox/2026-12-12-INB-0003.md`:

1. **Compilação Formal Lean 4.14.0 + Mathlib v4.14.0 Corrigida e Executada Localmente:**
   - Corrigidos todos os 4 erros do workflow `49024193594`: `DivisorCount.lean:26` (removido `rfl` redundante), `DivisorCount.lean:52` (substituído `Nat.prime_iff_card_divisors_eq_two.mpr` por prova direta com `Finset.eq_of_subset_of_card_le` + `Nat.prime_def`), `ExponentMonoid.lean:22,25` (`noncomputable def` em `basisVec` e `primeTrans`).
   - Corrigidos também erros subsequentes reais revelados pelo `lake build` em `TransportedAddition.lean` (`Nat.support_factorization` em `coprime_add_disjoint_support`/`add_support_nonempty` e substituição de `Nat.factorization_eq_zero_of_not_prime` por `expVec_eq_zero_of_not_prime`).
   - Adicionados teoremas sem `sorry`: `expVec_phi` (inversa $v(\Phi(a)) = a$ para `PrimeSupported a`), `transportedAdd_min_le`, `transportedAdd_eq_min_of_ne` e os lemas exatos de salto de valoração `expVec_add_jump_iff` e `expVec_add_two_strict_jump` (`QST-0002`).
   - Fixado `formal/lake-manifest.json` (Mathlib `v4.14.0`, rev `4bbdccd9c5f862bf90ff12f0a9e2c8be032b9a84`).
   - `lake build` concluído com **0 erros e 0 avisos** em WSL Ubuntu; `#print axioms` auditado para todas as 26 declarações em `AuditAxioms.lean` usando exclusivamente `propext`, `Classical.choice`, `Quot.sound`.
   - **Honestidade formal:** Nenhum item foi promovido a `FORMALLY_VERIFIED` antes da aprovação efetiva do workflow `.github/workflows/ci-lean.yml` no Pull Request; a revisão semântica independente `research/reviews/2026-12-12-REV-0003.md` documenta exatamente quais itens têm cobertura completa e quais possuem lacunas parciais (`LEM-0001` parte 4, `LEM-0002` partes 2–3 no nível vetorial, `THM-0003` parte 1, `LEM-0003` bijeção).
2. **Registro Canônico (`research/registry.json`):** 25 itens validados (incluindo a nova direção `QST-0002` vinculada a `INV-0002`: previsibilidade das coordenadas primas e condições necessárias e suficientes para saltos de valoração em $a \oplus b$ quando $a_p = b_p$).
3. **Orquestrador de Agentes (`agents/orchestrator/`):**
   - Tarifação fixa substituída por configuração específica por modelo em `agents/orchestrator/pricing.ts` (`DEFAULT_MODEL_PRICING`, casamento por prefixo de snapshots, sobrescrita via `modelPricing` / `AGENT_MODEL_PRICING_JSON`, fallback conservador sinalizado).
   - Contexto matemático estruturado implementado em `agents/orchestrator/context.ts` (contrato do papel em `agents/prompts/<role>.md`, enunciado, hipóteses, dependências resolvidas, contraexemplos, referências, demonstrações anteriores e código Lean).
4. **Governança de Merge e Consistência Cross-Platform:**
   - Configuração administrativa de **Branch Protection / Rulesets** na `main` (incluindo alerta sobre filtros `paths:` em `ci-lean.yml` e `ci-latex.yml`) documentada em `CONTRIBUTING.md`, `agents-and-protocol.mdx` e `DEC-0011`.
   - Adicionado `.gitattributes` impondo `eol=lf` para `*.mjs`, `*.lean`, `*.sh` e `*.toml` (eliminando falha de shebang CRLF no Vitest em Windows).

## Pontos Críticos para a Próxima IA

- **Aguardar aprovação real de `ci-lean.yml`** no Pull Request da branch `research/inv-0002-lean-build-fixes` antes de promover `THM-0001` ou `THM-0002` a `FORMALLY_VERIFIED`.
- **Respeitar as lacunas catalogadas em `REV-0003`:** Não promover `LEM-0003`, `THM-0003`, `LEM-0001` ou `LEM-0002` sem fechar suas partes formais pendentes.
- **Registros canônicos de referência:** `research/registry.json`, `STATE.json`, `DECISIONS.md`, `ROADMAP.md`, `research/reviews/2026-12-12-REV-0003.md`, `research/sessions/2026-12-12-SES-0003.md`.
