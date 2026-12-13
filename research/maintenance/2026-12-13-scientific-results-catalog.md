# Catálogo Científico Vivo — Issue #16 / PR #17

- **Branch reutilizada:** `feat/scientific-results-catalog` (atualizada com `origin/main` em `0911a4f`, preservando integralmente os 48 registros canônicos, `SES-0011`, `ScientificDiary.astro` do PR #14 e `DependencyGraph.tsx` do PR #24).
- **Integridade matemática:** nenhuma alteração em `research/registry.json`, estados científicos ou formalizações Lean 4.
- **Implementação concluída:**
  - `src/lib/scientificCatalog.ts`: motor tipado derivado dinamicamente de `research/registry.json` (16 resultados publicados e aprovados no head atual, incluindo `LEM-0010` e `LEM-0011`), resumos editoriais em português versionados por revisão canônica com sinalização automática de ausência/desatualização, separação estrita de propostas/experimentos/questões abertas e preservação do histórico de refutações/substituições (`CON-0001`).
  - `src/components/research/ScientificCatalog.tsx` + `src/components/research/RecentDiscoveries.astro`: catálogo responsivo com identidade visual do Observatório, filtros interativos por assunto, estado científico/formal, originalidade e busca textual, além de badges com quebra segura e links para dossiê, prova registrada e código Lean 4.
  - `tests/scientific_catalog.test.ts`: suíte dedicada validando geração dinâmica, ausência de duplicatas, cobertura/versão de resumos, detecção de resumos ausentes ou desatualizados, separação de propostas/experimentos/refutações, atribuição canônica, originalidade e todos os filtros.
- **Limitações honestas:** QA visual ao vivo em Chrome bloqueado localmente pela ausência de `DevToolsActivePort` (Chrome remote debugging inativo no host); CI dos três workflows no GitHub e revisão humana permanecem obrigatórios antes de qualquer merge.
