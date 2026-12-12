# ROADMAP.md — Planejamento Científico Dinâmico

Este roadmap evolui conforme novos resultados, contraexemplos, verificações Lean e contribuições do ChatGPT — não é uma lista fixa.

## Fase 1 — Infraestrutura Inicial (Concluída em `SES-0001`)
- [x] Interface Astro Starlight + React + TypeScript + MDX + KaTeX (`npm run dev`, `npm run build`, `npm run check`)
- [x] Registro científico canônico (`research/registry.json`), JSON Schema e validador com detecção de ciclos DAG
- [x] 14 componentes científicos + visualizações interativas A/B (`MultiplicativeSpace`) e D (`DivisorGeometry`)
- [x] 12 linhas de pesquisa e 4 dossiês iniciais (`INV-0001`..`INV-0004`)
- [x] Projeto Lean 4 + Mathlib (`formal/`) sem `sorry` + política automatizada (`check-lean-policy.mjs`)
- [x] Artigos LaTeX iniciais (`papers/`) e experimentos reproduzíveis (`EXP-0001`, `EXP-0002`)
- [x] Arquitetura de 6 agentes + orquestrador manual/dry-run + workflows GitHub Actions

## Fase 2 — Certificação Formal Inicial (Prioridade Imediata)
- [ ] Executar `lake build` via `ci-lean.yml` (ou host com `elan`) para `PositiveNaturals.lean`, `ExponentMonoid.lean` e `DivisorCount.lean`
- [ ] Inspecionar `#print axioms` e promover `THM-0001`, `THM-0002`, `LEM-0001`, `THM-0003` para `FORMALLY_VERIFIED` após revisão independente
- [ ] Formalizar `LEM-0002` (propriedade ultramétrica e decomposição de suporte em $a \oplus b$)

## Fase 3 — Aprofundamento em Adição Transportada & Ponte Analítica
- [ ] Ampliar `EXP-0001` para explorar qualidade `abc` e emergência de primos em pares $S$-suaves (`CON-0001`)
- [ ] Estudar métricas ($\ell^1$, $\ell^2$, Hamming) no monoide livre $\mathbb{N}^{(\mathbb{P})}$ e sua distorção sob $\oplus$
- [ ] Aprofundar a relação entre $P(s) = \sum_{n \ge 2} \lfloor 1/c(n) \rfloor n^{-s}$ e inversão de Möbius em `INV-0004`
- [ ] Formalizar `THM-0004` em Lean 4 usando `LSeries` de Mathlib4

## Fase 4 — Governança Contínua e Publicações
- [ ] Configurar proteção da branch `main` no GitHub (revisão humana obrigatória + gates de CI)
- [ ] Preparar primeira versão revisada do artigo `papers/multiplicative-geometry/main.tex`
- [ ] Incorporar continuamente novas frentes encaminhadas do ChatGPT via `research/inbox/`
