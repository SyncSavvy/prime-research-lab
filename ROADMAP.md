# ROADMAP.md — Planejamento Científico Dinâmico

Este roadmap evolui conforme novos resultados, contraexemplos, verificações Lean e contribuições do ChatGPT — não é uma lista fixa.

## Fase 1 — Infraestrutura Inicial e Confiabilidade (`SES-0001`–`SES-0002`)
- [x] Interface Astro Starlight + React + TypeScript + MDX + KaTeX (`npm run dev`, `npm run build`, `npm run check`)
- [x] Registro científico canônico (`research/registry.json`), JSON Schema, validador DAG e gates anti-falsificação
- [x] 14 componentes científicos + visualizações interativas A/B (`MultiplicativeSpace`) e D (`DivisorGeometry`)
- [x] 12 linhas de pesquisa e 4 dossiês iniciais (`INV-0001`..`INV-0004`)
- [x] Revisão independente e formalização sem `sorry` de `LEM-0002` (`TransportedAddition.lean`, `REV-0002`)
- [x] Reclassificação de `CON-0001` → `QST-0001` (`research_question`) preservando histórico
- [x] Auditoria automatizada de axiomas Lean (`AuditAxioms.lean` + `audit-lean-axioms.mjs`) integrada ao `ci-lean.yml`
- [x] Orquestrador endurecido (dependências verificadas, orçamento prévio, concorrência, cancelamento, persistência, separação de papéis e `OpenAICompatibleProvider` com trava dupla)
- [x] Segurança endurecida nos workflows GitHub Actions e em `scripts/ingest-chatgpt.mjs`

## Fase 2 — Execução Real de CI, `lake build` e Certificação Formal (Prioridade Imediata)
- [ ] Publicar branch `feat/initial-lab-infrastructure` e abrir Pull Request para `main`
- [ ] Verificar execução real de `ci-web-and-registry.yml`, `ci-lean.yml` (`lake build` + `lean-axiom-audit`) e `ci-latex.yml`
- [ ] Corrigir qualquer eventual ajuste de API Mathlib v4.14.0 apontado pelo primeiro `lake build` real
- [ ] Após `lake build` + auditoria de axiomas + revisão semântica independente, promover `THM-0001`, `THM-0002`, `LEM-0001`, `LEM-0002`, `THM-0003` para `FORMALLY_VERIFIED` com `verifiedCommit`
- [ ] Configurar proteção da branch `main` no GitHub (PR obrigatório, revisão humana e status checks)

## Fase 3 — Aprofundamento Científico (`INV-0002`, `INV-0004`)
- [ ] Ampliar `EXP-0001` sobre pares coprimos $\{2,3,5,7\}$-suaves para formular hipótese falsificável a partir de `QST-0001`
- [ ] Estudar métricas ($\ell^1$, $\ell^2$, Hamming, peso logarítmico $\sum a_p \ln p$) no monoide livre $\mathbb{N}^{(\mathbb{P})}$
- [ ] Formalizar `THM-0004` em Lean 4 usando módulos `LSeries` de Mathlib4
- [ ] Preparar primeira revisão completa do artigo `papers/multiplicative-geometry/main.tex`
