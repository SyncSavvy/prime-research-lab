/**
 * Prime Research Lab — Live Scientific Results Catalog Engine (Issue #16 / PR #17)
 *
 * Dynamically derives the human-facing catalog of reviewed theorems and lemmas from
 * `research/registry.json` without duplicating canonical counts or mutating scientific state.
 *
 * Editorial summaries are explicitly versioned by canonical `revision`; missing or outdated
 * summaries are flagged honestly rather than fabricated.
 */

import {
  FORMAL_LABELS,
  getAllItems,
  ORIGINALITY_LABELS,
  REVIEW_LABELS,
  STATUS_LABELS,
  type RegistryItem,
} from './registry';

export type OriginalityAssessment = RegistryItem['originalityAssessment'];

export interface EditorialSummary {
  revision: number;
  accessibleSummary: string;
  mathematicalMeaning: string;
  example: string;
  limitations: string;
}

export type SummaryFreshness = 'current' | 'outdated' | 'missing';

export interface CatalogEntry {
  item: RegistryItem;
  domainLabel: string;
  statusLabel: string;
  reviewLabel: string;
  formalLabel: string;
  originalityLabel: string;
  dossierHref: string | null;
  proofUrl: string | null;
  leanFileUrl: string | null;
  summaryStatus: SummaryFreshness;
  editorialSummary: EditorialSummary | null;
}

export interface ScientificCatalogFilters {
  domain: string;
  status: 'all' | 'formally_verified' | 'informally_verified' | 'lean_in_progress';
  originality: 'all' | OriginalityAssessment;
  query: string;
}

export interface ScientificCatalogSnapshot {
  reviewedResults: CatalogEntry[];
  pendingAndOther: RegistryItem[];
  refutedAndSuperseded: RegistryItem[];
  counts: {
    totalReviewed: number;
    formallyVerified: number;
    informallyVerified: number;
    leanInProgress: number;
    pendingAndOther: number;
    refutedAndSuperseded: number;
  };
  domains: Array<{ key: string; label: string; count: number }>;
  originalities: Array<{ key: OriginalityAssessment; label: string; count: number }>;
  missingOrOutdatedSummaryIds: string[];
}

export const DOMAIN_LABELS: Record<string, string> = {
  fundamentals: 'Fundamentos da Aritmética',
  'number-theory': 'Teoria dos Números',
  'multiplicative-geometry': 'Geometria Multiplicativa',
  'divisor-geometry': 'Geometria dos Divisores',
  'analytic-number-theory': 'Teoria Analítica dos Números',
  'open-problems': 'Problemas em Aberto',
  'formal-methods': 'Métodos Formais',
};

const GITHUB_BLOB_BASE = 'https://github.com/SyncSavvy/prime-research-lab/blob/main/';

/**
 * Publisher-curated Portuguese summaries explicitly pinned to each item's canonical `revision`.
 * If a canonical item is revised in `research/registry.json`, any revision mismatch is flagged
 * automatically (`summaryStatus: 'outdated'`) until independently updated.
 */
export const EDITORIAL_SUMMARIES: Record<string, EditorialSummary> = {
  'THM-0001': {
    revision: 2,
    accessibleSummary:
      'Todo inteiro positivo admite uma única decomposição como produto de números primos (a menos da ordem dos fatores).',
    mathematicalMeaning:
      'Fornece o sistema de coordenadas aritméticas canônico sobre o qual repousa toda a geometria multiplicativa do laboratório.',
    example: '12 = 2² × 3 possui exatamente expoente 2 no primo 2, expoente 1 no primo 3 e 0 nos demais.',
    limitations: 'Resultado clássico (Euclides/Gauss); inclui n = 1 como produto vazio.',
  },
  'THM-0002': {
    revision: 2,
    accessibleSummary:
      'Multiplicar inteiros positivos corresponde exatamente a somar coordenada a coordenada seus vetores de expoentes primos.',
    mathematicalMeaning:
      'Estabelece o isomorfismo canônico entre (ℤ_{>0}, ·, 1) e o monoide comutativo livre de suporte finito (ℕ^{(ℙ)}, +, 0).',
    example: '12 × 18 = 216 transforma os vetores (2, 1) e (1, 2) nos eixos (2, 3) na soma (3, 3).',
    limitations: 'É um monoide comutativo livre, nunca um espaço vetorial sobre um corpo (ℕ não tem inversos).',
  },
  'LEM-0001': {
    revision: 1,
    accessibleSummary:
      'Multiplicar um número por um primo p equivale a dar um passo unitário no eixo correspondente a p.',
    mathematicalMeaning:
      'Interpreta a multiplicação por primos como operadores elementares de translação T_p(a) = a + e_p que comutam entre si.',
    example: 'Aplicar T_2 e depois T_3 a partir da origem 1 produz 6, o mesmo ponto obtido por T_3 seguido de T_2.',
    limitations: 'A unicidade da sequência de translações vale apenas a menos da ordem das aplicações.',
  },
  'LEM-0002': {
    revision: 2,
    accessibleSummary:
      'Ao somar dois inteiros positivos e extrair seu máximo divisor comum, a soma reduzida faz emergir ao menos um primo novo fora dos suportes reduzidos.',
    mathematicalMeaning:
      'Quantifica o contraste geométrico entre a multiplicação (soma de coordenadas) e a adição transportada a ⊕ b = v(Φ(a) + Φ(b)).',
    example: '6 + 10 = 2 · (3 + 5) = 2 · 8: após retirar o mdc 2, o primo 2 emerge na soma coprima 3 + 5 = 8.',
    limitations:
      'Não prevê quais primos emergem nem seus tamanhos; as partes (2)–(3) no nível de transportedAdd ainda têm formalização parcial em Lean.',
  },
  'THM-0003': {
    revision: 1,
    accessibleSummary:
      'A contagem c(n) de pares não ordenados de divisores de n identifica exatamente os números primos entre os inteiros n ≥ 2.',
    mathematicalMeaning:
      'Liga a cardinalidade das circunferências de divisores na hipérbole xy = n diretamente à primalidade via c(n) = ⌈τ(n)/2⌉.',
    example: '7 tem apenas o par (1, 7) (c(7) = 1, primo); 6 tem (1, 6) e (2, 3) (c(6) = 2, composto).',
    limitations: 'O caso de fronteira n = 1 também satisfaz c(1) = 1 e precisa ser explicitamente excluído.',
  },
  'LEM-0003': {
    revision: 1,
    accessibleSummary:
      'Cada par de divisores de n corresponde a uma solução inteira da diferença de quadrados k² − h² = 4n.',
    mathematicalMeaning:
      'Conecta a fatoração de Fermat (k = a + b, h = b − a) à geometria das circunferências x² + y² = a² + b² sobre xy = n.',
    example: 'Para n = 6, o par (2, 3) gera k = 5 e h = 1, satisfazendo 5² − 1² = 24 = 4 · 6.',
    limitations: 'Exige positividade e restrições de paridade (k ≡ h mod 2); bijeção completa de conjuntos finitos ainda em progresso em Lean.',
  },
  'THM-0004': {
    revision: 1,
    accessibleSummary:
      'A série de Dirichlet gerada pela contagem de pares de divisores c(n) expressa-se diretamente pela função zeta de Riemann.',
    mathematicalMeaning:
      'Fornece a ponte analítica C(s) = ∑ c(n)n^{-s} = (ζ(s)² + ζ(2s))/2 entre geometria de divisores e teoria analítica.',
    example: 'Em n = 4 há 2 pares — (1, 4) e (2, 2) — produzindo o coeficiente c(4) = 2 em 2/4^s.',
    limitations: 'Identidade válida para Re(s) > 1 (convergência absoluta); formalização analítica em Lean ainda não iniciada.',
  },
  'THM-0005': {
    revision: 1,
    accessibleSummary:
      'A função zeta de Riemann fatora-se como produto infinito sobre todos os números primos.',
    mathematicalMeaning:
      'Traduz o Teorema Fundamental da Aritmética em produto analítico independente ao longo de cada eixo primo.',
    example: 'O fator local do primo 2 expande-se na série geométrica 1 + 2^{-s} + 4^{-s} + 8^{-s} + …',
    limitations: 'Fato clássico (Euler); convergência absoluta garantida apenas no semiplano Re(s) > 1.',
  },
  'THM-0006': {
    revision: 1,
    accessibleSummary:
      'Os momentos geométricos M_k(n) dos raios das circunferências de divisores possuem fórmula exata em somas de potências de divisores.',
    mathematicalMeaning:
      'Mostra que 2 M_k(n) = ∑_{j=0}^k C(k, j) n^{2j} σ_{2k−4j}(n) + (2n)^k I_□(n), conectando geometria de divisores a funções aritméticas clássicas.',
    example: 'Para n = 6, os raios quadrados são 37 e 13, dando M_1(6) = 50 e M_2(6) = 37² + 13² = 1538.',
    limitations: 'Identidade algébrica exata; não fornece algoritmo mais rápido de fatoração nem implica multiplicatividade geral.',
  },
  'THM-0007': {
    revision: 2,
    accessibleSummary:
      'As séries de Dirichlet F_k(s) dos momentos geométricos M_k(n) reduzem-se a combinações explícitas de funções zeta deslocadas.',
    mathematicalMeaning:
      'Generaliza a identidade de c(n) (k = 0) para todos os momentos de ordem k ≥ 0 com abscissa de convergência absoluta Re(s) > 2k + 1.',
    example: 'Para k = 1, obtém-se F_1(s) = ζ(s)ζ(s − 2) + ζ(2s − 2) para Re(s) > 3.',
    limitations: 'Convergência absoluta para Re(s) > 2k + 1; não implica resultados sobre zeros não triviais de ζ(s).',
  },
  'THM-0008': {
    revision: 2,
    accessibleSummary:
      'O excesso geométrico G_k(n) = M_k(n) − (1 + n²)^k anula-se exatamente nos números primos para n ≥ 2 e satisfaz a cota (2n)^k em compostos.',
    mathematicalMeaning:
      'Separa primos (excesso nulo) de compostos por uma cota inferior geométrica obtida via AM-GM, atingida exatamente em n = p² para k ≥ 1.',
    example: 'Para k = 1, G_1(7) = 0 (primo) enquanto G_1(6) = 13 ≥ 12 e G_1(9) = 18 = 2 · 9 (quadrado de primo).',
    limitations:
      'Exige n ≥ 2 (pois G_k(1) = 0); para k = 0, a igualdade G_0(n) = 1 ocorre em τ(n) ∈ {3, 4} (incluindo n = 6 e 8). Sem ganho algorítmico de primalidade.',
  },
  'THM-0009': {
    revision: 2,
    accessibleSummary:
      'A soma acumulada dos momentos M_k(n) até X cresce como (ζ(2k+1)/(2k+1)) X^{2k+1} com erro O_k(X^{2k}).',
    mathematicalMeaning:
      'Estabelece a lei assintótica média dos momentos geométricos de ordem k ≥ 1 e sua ligação direta aos valores ímpares ζ(2k + 1).',
    example: 'Para k = 1, ∑_{n ≤ X} M_1(n) = (ζ(3)/3) X³ + O(X²).',
    limitations: 'Válido para k ≥ 1 fixo; o caso k = 0 (soma de c(n)) tem comportamento logarítmico separado.',
  },
  'LEM-0007': {
    revision: 1,
    accessibleSummary:
      'Conhecer momentos geométricos suficientes M_1(n), …, M_c(n) determina unicamente todos os raios quadrados e recupera todos os divisores de n.',
    mathematicalMeaning:
      'Usa as identidades de Newton para reconstruir o polinômio mônico cujas raízes são os raios quadrados distintos q_i = a_i² + b_i².',
    example: 'Para n = 6 (c = 2), M_1 = 50 e M_2 = 1538 determinam T² − 50T + 481 = (T − 37)(T − 13), recuperando (1, 6) e (2, 3).',
    limitations: 'Não implica ganho de complexidade na fatoração nem demonstra injetividade de um único momento (QST-0005 segue aberta).',
  },
  'LEM-0008': {
    revision: 1,
    accessibleSummary:
      'O ângulo hiperbólico t = ln(b/a) expressa os raios geométricos por cosh(t) e define uma soma ordenada multiplicativa em inteiros coprimos.',
    mathematicalMeaning:
      'Une a geometria da hipérbole xy = n às coordenadas logarítmicas dos expoentes primos via H_z(n) = ∑_{ab=n} (b/a)^z.',
    example: 'Para o par (2, 3) de n = 6, vale q/(2n) = 13/12 = cosh(ln(3/2)).',
    limitations: 'A multiplicatividade em coprimos pertence a H_z(n), não aos momentos não ordenados M_k(n) em geral.',
  },
  'LEM-0010': {
    revision: 1,
    accessibleSummary:
      'Para inteiros ímpares, o segundo momento obedece M_2(n) ≡ 4c(n) (mod 32), impondo c(n) ≡ 1 (mod 8) a qualquer composto ímpar que colida com um primo.',
    mathematicalMeaning:
      'Elimina imediatamente todos os compostos ímpares com 2 ≤ c(n) ≤ 8 (e potências primas ímpares q^e com e ≢ 0, 1 mod 16) de colisões primo–composto em QST-0005.',
    example: 'O menor composto ímpar que sobrevive ao filtro é n = 1575 = 3²·5²·7 (c(1575) = 9 ≡ 1 mod 8).',
    limitations:
      'O corolário n = q^e ⇒ e ≡ 0, 1 (mod 16) exige q PRIMO ímpar (contraexemplo composto: 1155² tem c = 41 ≡ 1 mod 8). Não prova QST-0005.',
  },
  'LEM-0011': {
    revision: 1,
    accessibleSummary:
      'Para inteiros pares n = 2^v m (m ímpar), M_2(n) mod 16 depende apenas de τ(m), exigindo τ(m) ≡ 4 (mod 16) em qualquer colisão com um primo.',
    mathematicalMeaning:
      'Estabelece bijeção exata entre divisores de m e pares de paridades mistas, excluindo todas as potências de 2 (2^v, v ≥ 2) de colisões primo–composto em M_2.',
    example: 'Para n = 8 = 2³·1, τ(1) = 1 ≢ 4 (mod 16), logo M_2(8) nunca iguala M_2(p); o menor par candidato é n = 30 (τ(15) = 4).',
    limitations:
      'Módulo 16 é agudo sem contar pares ambos-pares; infinitos pares como 2p_1p_2 sobrevivem ao filtro e QST-0005 permanece estritamente aberta.',
  },
};

export function buildScientificCatalog(
  items: RegistryItem[] = getAllItems(),
  summaries: Record<string, EditorialSummary> = EDITORIAL_SUMMARIES
): ScientificCatalogSnapshot {
  const published = items.filter((i) => i.editorialStatus === 'PUBLISHED');

  const reviewedItems = published
    .filter(
      (i) =>
        (i.type === 'theorem' || i.type === 'lemma') &&
        i.reviewStatus === 'APPROVED' &&
        (i.status === 'VERIFIED_INFORMALLY' || i.status === 'FORMALLY_VERIFIED')
    )
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt) || a.id.localeCompare(b.id));

  const reviewedIdSet = new Set(reviewedItems.map((i) => i.id));

  const reviewedResults: CatalogEntry[] = reviewedItems.map((item) => {
    const summary = summaries[item.id] ?? null;
    const summaryStatus: SummaryFreshness = !summary
      ? 'missing'
      : summary.revision === item.revision
        ? 'current'
        : 'outdated';

    return {
      item,
      domainLabel: DOMAIN_LABELS[item.domain] ?? item.domain,
      statusLabel: STATUS_LABELS[item.status],
      reviewLabel: REVIEW_LABELS[item.reviewStatus],
      formalLabel: FORMAL_LABELS[item.formalizationStatus],
      originalityLabel: ORIGINALITY_LABELS[item.originalityAssessment],
      dossierHref: item.docSlug ? `${import.meta.env.BASE_URL.replace(/\/$/, "")}/${item.docSlug}/#${item.id}` : null,
      proofUrl: item.proofPath ? `${GITHUB_BLOB_BASE}${item.proofPath}` : null,
      leanFileUrl: item.formalization?.file ? `${GITHUB_BLOB_BASE}${item.formalization.file}` : null,
      summaryStatus,
      editorialSummary: summaryStatus === 'current' ? summary : null,
    };
  });

  const refutedAndSuperseded = items
    .filter((i) => i.status === 'REFUTED' || i.status === 'SUPERSEDED')
    .sort((a, b) => a.id.localeCompare(b.id));

  const refutedSet = new Set(refutedAndSuperseded.map((i) => i.id));

  const pendingAndOther = published
    .filter(
      (i) =>
        !reviewedIdSet.has(i.id) &&
        !refutedSet.has(i.id) &&
        (['PROOF_PROPOSED', 'UNDER_REVIEW', 'CONJECTURED', 'OPEN', 'INVESTIGATING'].includes(
          i.status
        ) ||
          i.type === 'experiment')
    )
    .sort((a, b) => a.id.localeCompare(b.id));

  const domainMap = new Map<string, number>();
  const origMap = new Map<OriginalityAssessment, number>();
  for (const entry of reviewedResults) {
    domainMap.set(entry.item.domain, (domainMap.get(entry.item.domain) ?? 0) + 1);
    origMap.set(
      entry.item.originalityAssessment,
      (origMap.get(entry.item.originalityAssessment) ?? 0) + 1
    );
  }

  const domains = Array.from(domainMap.entries())
    .map(([key, count]) => ({ key, label: DOMAIN_LABELS[key] ?? key, count }))
    .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label));

  const originalities = Array.from(origMap.entries())
    .map(([key, count]) => ({ key, label: ORIGINALITY_LABELS[key], count }))
    .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label));

  const formallyVerified = reviewedResults.filter(
    (e) => e.item.status === 'FORMALLY_VERIFIED' && e.item.formalizationStatus === 'VERIFIED'
  ).length;
  const informallyVerified = reviewedResults.filter(
    (e) => e.item.status === 'VERIFIED_INFORMALLY'
  ).length;
  const leanInProgress = reviewedResults.filter(
    (e) => e.item.formalizationStatus === 'IN_PROGRESS'
  ).length;

  const missingOrOutdatedSummaryIds = reviewedResults
    .filter((e) => e.summaryStatus !== 'current')
    .map((e) => e.item.id);

  return {
    reviewedResults,
    pendingAndOther,
    refutedAndSuperseded,
    counts: {
      totalReviewed: reviewedResults.length,
      formallyVerified,
      informallyVerified,
      leanInProgress,
      pendingAndOther: pendingAndOther.length,
      refutedAndSuperseded: refutedAndSuperseded.length,
    },
    domains,
    originalities,
    missingOrOutdatedSummaryIds,
  };
}

export function filterCatalogEntries(
  entries: readonly CatalogEntry[],
  filters: ScientificCatalogFilters
): CatalogEntry[] {
  const q = filters.query.trim().toLowerCase();

  return entries.filter((entry) => {
    if (filters.domain !== 'all' && entry.item.domain !== filters.domain) {
      return false;
    }

    if (filters.status === 'formally_verified') {
      if (
        !(
          entry.item.status === 'FORMALLY_VERIFIED' &&
          entry.item.formalizationStatus === 'VERIFIED'
        )
      ) {
        return false;
      }
    } else if (filters.status === 'informally_verified') {
      if (entry.item.status !== 'VERIFIED_INFORMALLY') {
        return false;
      }
    } else if (filters.status === 'lean_in_progress') {
      if (entry.item.formalizationStatus !== 'IN_PROGRESS') {
        return false;
      }
    }

    if (
      filters.originality !== 'all' &&
      entry.item.originalityAssessment !== filters.originality
    ) {
      return false;
    }

    if (q) {
      const haystack = [
        entry.item.id,
        entry.item.title,
        entry.item.statement,
        entry.item.origin.attribution,
        entry.domainLabel,
        entry.originalityLabel,
        entry.editorialSummary?.accessibleSummary ?? '',
        entry.editorialSummary?.mathematicalMeaning ?? '',
        entry.editorialSummary?.example ?? '',
        entry.editorialSummary?.limitations ?? '',
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(q)) return false;
    }

    return true;
  });
}

export function validateEditorialSummaries(
  items: RegistryItem[] = getAllItems(),
  summaries: Record<string, EditorialSummary> = EDITORIAL_SUMMARIES
): {
  ok: boolean;
  orphanSummaryIds: string[];
  missingSummaryIds: string[];
  outdatedSummaryIds: string[];
} {
  const catalog = buildScientificCatalog(items, summaries);
  const byId = new Map(items.map((i) => [i.id, i]));
  const orphanSummaryIds = Object.keys(summaries).filter((id) => !byId.has(id));
  const missingSummaryIds = catalog.reviewedResults
    .filter((e) => e.summaryStatus === 'missing')
    .map((e) => e.item.id);
  const outdatedSummaryIds = catalog.reviewedResults
    .filter((e) => e.summaryStatus === 'outdated')
    .map((e) => e.item.id);

  return {
    ok:
      orphanSummaryIds.length === 0 &&
      missingSummaryIds.length === 0 &&
      outdatedSummaryIds.length === 0,
    orphanSummaryIds,
    missingSummaryIds,
    outdatedSummaryIds,
  };
}
