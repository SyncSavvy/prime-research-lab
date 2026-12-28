<p align="center">
  <a href="https://syncsavvy.github.io/prime-research-lab/">
    <img src="./.github/readme/prime-lab.svg" width="100%" alt="Prime Research Lab — Teoria dos números, geometria e Lean 4. Na capa, cada ponto k se liga a 2k módulo 137.">
  </a>
</p>

<p align="center">
  <strong>Um laboratório aberto para explorar os números primos, testar conjecturas e verificar demonstrações.</strong>
</p>

<p align="center">
  <a href="https://syncsavvy.github.io/prime-research-lab/"><strong>Abrir laboratório</strong></a> &nbsp;·&nbsp;
  <a href="https://syncsavvy.github.io/prime-research-lab/library/">Biblioteca</a> &nbsp;·&nbsp;
  <a href="https://syncsavvy.github.io/prime-research-lab/provas/">Demonstrações</a> &nbsp;·&nbsp;
  <a href="https://syncsavvy.github.io/prime-research-lab/investigations/">Investigações</a> &nbsp;·&nbsp;
  <a href="https://syncsavvy.github.io/zeta-lab/">Zeta&nbsp;Lab</a>
</p>

<p align="center">
  <a href="https://github.com/SyncSavvy/prime-research-lab/actions/workflows/ci-web-and-registry.yml"><img alt="Registro e testes" src="https://img.shields.io/github/actions/workflow/status/SyncSavvy/prime-research-lab/ci-web-and-registry.yml?branch=main&amp;label=Testes&amp;style=flat&amp;labelColor=182943"></a>
  <a href="https://github.com/SyncSavvy/prime-research-lab/actions/workflows/ci-lean.yml"><img alt="Verificação Lean 4" src="https://img.shields.io/github/actions/workflow/status/SyncSavvy/prime-research-lab/ci-lean.yml?branch=main&amp;label=Lean%204&amp;style=flat&amp;labelColor=182943"></a>
  <a href="https://github.com/SyncSavvy/prime-research-lab/actions/workflows/ci-latex.yml"><img alt="Compilação LaTeX" src="https://img.shields.io/github/actions/workflow/status/SyncSavvy/prime-research-lab/ci-latex.yml?branch=main&amp;label=LaTeX&amp;style=flat&amp;labelColor=182943"></a>
  <a href="https://github.com/SyncSavvy/prime-research-lab/actions/workflows/pages.yml"><img alt="Publicação do site" src="https://img.shields.io/github/actions/workflow/status/SyncSavvy/prime-research-lab/pages.yml?branch=main&amp;label=Site&amp;style=flat&amp;labelColor=182943"></a>
</p>

## Quando as setas se anulam?

Escolha um número e escreva todos os pares de fatores positivos <em>a × b</em>, com <em>a ≤ b</em>. Para cada par, gire uma seta inicialmente voltada para a direita em <em>b − a</em> quartos de volta no sentido anti-horário. Depois, some as setas.

<p align="center">
  <img src="./.github/readme/phases-10.svg" width="386" alt="Em 10, os pares (1,10) e (2,5) produzem i e −i. A soma é zero.">
  <img src="./.github/readme/phases-12.svg" width="386" alt="Em 12, (3,4) e (1,12) se cancelam e (2,6) deixa uma seta para a direita.">
</p>

Para **10**, uma seta aponta para cima e a outra para baixo. Para **12**, sobra uma seta para a direita.

Com que frequência a soma dá zero? O [THM-0027](https://syncsavvy.github.io/prime-research-lab/provas/thm-0027/) demonstra que a proporção tende a **17/64**. Até 10 mil, há 1.456 cancelamentos. A proporção observada é de 14,56%. Quão rápido ela se aproxima de 26,5625%? A taxa exata permanece em aberto.

O argumento analítico foi revisado informalmente. A [formalização em Lean](./formal/PrimeLab/Geometry/PhaseCancellations.lean) cobre a parte finita e algébrica.

[**Ler o manuscrito**](./papers/phase-cancellations/main.tex) · [Reproduzir a contagem](./experiments/python/issue58_phase_cancellations.py) · [Ver os artigos em PDF](#artigos-e-pdfs)

## Explore o laboratório

| Pergunta | Explore | Confira a matemática |
| --- | --- | --- |
| Como a multiplicação vira uma soma de vetores? | [Espaço de expoentes](https://syncsavvy.github.io/prime-research-lab/multiplicative-geometry/exponent-space/#simulador) | [Formalização em Lean](./formal/PrimeLab/Primes/ExponentMonoid.lean) |
| Quando todas as setas giram juntas? | [Camadas no Zeta Lab](https://syncsavvy.github.io/zeta-lab/#camadas?n=13&mode=arc) | [Rigidez e primalidade](https://syncsavvy.github.io/prime-research-lab/provas/thm-0030/) |
| O que os círculos revelam sobre os divisores? | [Geometria dos divisores](https://syncsavvy.github.io/prime-research-lab/divisor-geometry/divisor-circles/) | [Proposta de reconstrução](https://syncsavvy.github.io/prime-research-lab/provas/thm-0026/) |
| Como medir a distância entre dois primos dados? | [Rotações discretas](./papers/arithmetic-rotations/) | [Distância e deformação](https://syncsavvy.github.io/prime-research-lab/provas/thm-0035/) |

### Como ler os resultados

Cada resultado tem um identificador no [registro científico](./research/registry.json). A [biblioteca](https://syncsavvy.github.io/prime-research-lab/library/) reúne enunciados, hipóteses, provas e revisões. O estado indica o alcance da verificação.

- **Formalmente verificado** · O enunciado cadastrado tem prova em Lean e revisão de correspondência matemática.
- **Verificado informalmente** · A demonstração passou por revisão matemática. A cobertura em Lean pode ser parcial.
- **Demonstração proposta** · Há um argumento para examinar. Consulte as [revisões](./research/reviews/) e os [contraexemplos](./research/refuted/).
- **Em aberto** · A [questão](./research/open-problems/) ainda não tem solução estabelecida no laboratório.

### Artigos e PDFs

[Volume científico consolidado](./papers/collected-papers/) · [Manuscritos em LaTeX](./papers/) · [Catálogo de publicações](https://syncsavvy.github.io/prime-research-lab/publications/latex-papers/)

Para baixar os PDFs, selecione a execução mais recente entre as [compilações aprovadas da main](https://github.com/SyncSavvy/prime-research-lab/actions/workflows/ci-latex.yml?query=branch%3Amain+is%3Asuccess) e procure **prime-research-lab-papers** em **Artifacts**. O download requer uma conta GitHub conectada.

## Execute localmente

Com **Node.js 20.11 ou superior** e npm, execute no PowerShell, Linux ou macOS.

```bash
git clone https://github.com/SyncSavvy/prime-research-lab.git
cd prime-research-lab
npm ci
npm run dev
```

Abra [localhost:4321](http://localhost:4321/). O site usa Astro Starlight, React, TypeScript, MDX e KaTeX. Você pode desenvolver e testar sem chave de API paga.

<details>
<summary><strong>Testes, experimentos e compilação</strong></summary>

| Comando | Finalidade |
| --- | --- |
| `npm test` | Executar os testes unitários com Vitest |
| `npm run check` | Validar registro, política Lean, consistência científica, Astro e TypeScript |
| `npm run build` | Gerar o site em `dist/` |
| `npm run check:science` | Conferir as fontes e as regressões matemáticas |
| `npm run validate:registry` | Verificar esquema, caminhos e dependências |
| `npm run check:lean-policy` | Verificar a política de provas da biblioteca Lean |
| `npm run experiment:ts` | Reproduzir o experimento de multiplicação e adição transportada |
| `python experiments/python/divisor_and_dirichlet_exp.py` | Reproduzir o experimento dos divisores e séries de Dirichlet |
| `python experiments/python/qst0009_interfaces.py` | Testar o termo cruzado da energia por blocos |

Use Python 3 para os [experimentos](./experiments/). Para compilar as provas, siga o [guia de Lean 4 e Mathlib](./src/content/docs/formal-methods/lean4-mathlib.mdx). Para gerar o livro, veja as [instruções de LaTeX](./papers/collected-papers/README.md).

</details>

<details>
<summary><strong>Estrutura do repositório e automação</strong></summary>

- [Documentação](./src/content/docs/) e [componentes interativos](./src/components/)
- [Registro, sessões e revisões](./research/) e [protocolo de publicação](./research/PUBLICATION.md)
- [Biblioteca Lean](./formal/PrimeLab/) e [auditoria de axiomas](./formal/PrimeLab/AuditAxioms.lean)
- [Agentes](./agents/), [workflows](./.github/workflows/) e [fila de trabalho](./research/pending/queue.md)

Simule o orquestrador ou selecione uma tarefa local sem executar operações pagas.

```bash
npm run orchestrate -- --dry-run
npm run dispatch -- --mode=AUTO --source=local --dry-run
```

Consulte o [protocolo permanente](./prompt.txt) e as [instruções dos agentes](./AGENTS.md).

</details>

## Contribua

Encontrou um contraexemplo ou uma passagem que merece revisão? [Abra uma issue](https://github.com/SyncSavvy/prime-research-lab/issues/new/choose) com o identificador do resultado, as hipóteses e um exemplo reproduzível. Retire dados pessoais e segredos antes de compartilhar qualquer material.

Para registrar uma contribuição do ChatGPT, use o [modelo de issue](./.github/ISSUE_TEMPLATE/chatgpt-ingestion.md) ou execute `npm run ingest:chatgpt -- --title "Título" --file nota.md`. O material entra na fila de análise e precisa de revisão antes de ser incorporado aos resultados.

[Guia de contribuição](./CONTRIBUTING.md) · [Método de pesquisa](./RESEARCH.md) · [Histórico](./CONTEXT.md) · [Planejamento](./ROADMAP.md)

---

<p align="center">
  <sub>Direção científica · Mateus Nunes / SyncSavvy</sub><br>
  <sub>A capa liga cada ponto <em>k</em> do círculo a <em>2k mod 137</em>.</sub>
</p>
