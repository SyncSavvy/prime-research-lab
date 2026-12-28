# Conferência de publicação

Execute `npm run check:science` na raiz. O comando também integra `npm run check` nos workflows de PR e Pages. O relatório Markdown aparece no resumo do GitHub Actions. Cada linha identifica o documento de prova, o estado de revisão, o escopo cadastrado, as declarações e o commit certificado quando houver.

## Ao alterar um resultado

1. Edite o registro, com hipóteses, dependências e estado explícitos. Confira o documento de prova e o artigo do site. Um relatório externo ao livro pode ter apenas parte da prova.
2. Revise o capítulo, o índice, as figuras e os preprints pertinentes. Registre novas definições essenciais em definitions no validador. Acrescente testes de regressão para fronteiras e contraexemplos.
3. Rode `npm run check:science`. As mensagens de alteração identificam documentos ou IDs que precisam de comparação. Verifique o diff de cada um com a versão publicada. Para regenerar o manifesto local após a conferência use `node scripts/scientific-consistency.mjs --snapshot`. O CI não escreve o manifesto.
4. Inclua o diff de research/publication-lock.json no PR e peça revisão independente de cada mudança científica. Execute `npm run check`, `npm test` e `npm run build`. Confira também o PDF e o relatório de axiomas dos workflows especializados antes da integração.

## Limites

O manifesto registra impressões digitais dos enunciados estruturados dos teoremas, hipóteses, vínculos, fontes de prova, capítulos, figuras e módulos Lean associados. Uma alteração exclusivamente tipográfica também pode exigir revisão. A regeneração sozinha não demonstra equivalência matemática. O índice cobre todos os registros. Os vínculos detalhados de prova e certificação cobrem os teoremas. As definições e fórmulas controladas são uma lista explícita. Referências internas ao catálogo e citações do volume são verificadas, sem consultar endereços externos.

VERIFIED reproduz o escopo canônico já avaliado e os nomes no apêndice. IN_PROGRESS aponta a declaração principal e as notas de cobertura parcial. A presença de um nome no arquivo de auditoria não substitui executar Lean. A prova de densidade de THM-0027 continua informal e a soma acumulada de THM-0030 fica fora da caixa formal. THM-0024 mantém ajustes solicitados.
