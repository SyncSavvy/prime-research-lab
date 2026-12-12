# Papel: Orchestrator (`agents/orchestrator`)

- **Responsabilidade:** Selecionar itens autorizados a partir de `research/registry.json` e `STATE.json`, respeitando ordem topológica de dependências, prioridades científicas, limites de orçamento, duração, tentativas, concorrência e cancelamento.
- **Restrições:**
  - Opera por padrão em modo `--dry-run` (sem chamadas pagas).
  - Nunca executa loops infinitos nem altera controles de aprovação ou gates de CI.
  - Separa explicitamente execuções simuladas (`mock` / `dry-run`) de execuções reais com provedor configurado.
