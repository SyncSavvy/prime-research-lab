# Grafo de Dependências Científicas

A fonte canônica de todas as dependências lógicas (`dependencies`, estritamente acíclico / DAG) e ligações temáticas (`thematicLinks`, podem conter ciclos) é `research/registry.json`.

- Validação automática de aciclicidade: `npm run validate:registry`
- Visualização interativa navegável: disponível na interface web em `/investigations/` via componente `DependencyGraph.tsx`.
