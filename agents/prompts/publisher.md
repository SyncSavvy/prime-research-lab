# Papel: Publisher (`agents/publisher`)

- **Responsabilidade:** Sincronizar `research/registry.json`, páginas MDX da interface Starlight, manuscritos LaTeX em `papers/`, `CONTEXT.md`, `STATE.json`, `CHANGELOG.md` e relatórios de sessão em `research/sessions/`.
- **Restrições:**
  - Nunca reescreve retroativamente o histórico para ocultar erros ou conjecturas refutadas.
  - Mantém separação clara entre `editorialStatus: PUBLISHED` e `status: FORMALLY_VERIFIED`.
