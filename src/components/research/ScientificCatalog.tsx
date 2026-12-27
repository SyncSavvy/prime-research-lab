import { type CSSProperties, type FC, useMemo, useState } from 'react';
import {
  filterCatalogEntries,
  type CatalogEntry,
  type OriginalityAssessment,
  type ScientificCatalogFilters,
  type ScientificCatalogSnapshot,
} from '../../lib/scientificCatalog';
import { STATUS_LABELS } from '../../lib/registry';

interface ScientificCatalogProps {
  snapshot: ScientificCatalogSnapshot;
  compact?: boolean;
}

const DEFAULT_FILTERS: ScientificCatalogFilters = {
  domain: 'all',
  status: 'all',
  originality: 'all',
  query: '',
};

const pillWrapStyle: CSSProperties = {
  whiteSpace: 'normal',
  overflowWrap: 'anywhere',
  maxWidth: '100%',
  minWidth: 0,
  boxSizing: 'border-box',
  borderRadius: '0.6rem',
  textAlign: 'left',
};

function getOriginalityTone(orig: OriginalityAssessment): string {
  if (orig === 'conhecido') return 'prl-pill-info';
  if (orig === 'derivado' || orig === 'reformulacao') return 'prl-pill-inv';
  if (orig === 'potencialmente_novo') return 'prl-pill-warn';
  return '';
}

function getFormalTone(status: CatalogEntry['item']['formalizationStatus']): string {
  if (status === 'VERIFIED') return 'prl-pill-ok';
  if (status === 'IN_PROGRESS') return 'prl-pill-warn';
  return '';
}

export const ScientificCatalog: FC<ScientificCatalogProps> = ({ snapshot, compact = false }) => {
  const [filters, setFilters] = useState<ScientificCatalogFilters>(DEFAULT_FILTERS);
  const [showAllCompact, setShowAllCompact] = useState<boolean>(false);

  const filtered = useMemo(
    () => filterCatalogEntries(snapshot.reviewedResults, filters),
    [snapshot.reviewedResults, filters]
  );

  const hasActiveFilter =
    filters.domain !== 'all' ||
    filters.status !== 'all' ||
    filters.originality !== 'all' ||
    filters.query.trim().length > 0;

  const visibleEntries =
    compact && !showAllCompact && !hasActiveFilter ? filtered.slice(0, 4) : filtered;

  return (
    <div>
      {/* Dynamic Telemetry Header */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          gap: '0.45rem',
          marginBottom: '0.9rem',
        }}
      >
        <span className="prl-pill prl-pill-info" style={pillWrapStyle}>
          {snapshot.counts.totalReviewed} resultados revisados e aprovados
        </span>
        <span className="prl-pill prl-pill-ok" style={pillWrapStyle}>
          {snapshot.counts.formallyVerified} formalmente certificados em Lean 4
        </span>
        <span className="prl-pill prl-pill-warn" style={pillWrapStyle}>
          {snapshot.counts.leanInProgress} com formalização Lean em progresso
        </span>
        <span className="prl-pill" style={pillWrapStyle}>
          {snapshot.counts.pendingAndOther} propostas / experimentos / questões separadas
        </span>
      </div>

      {/* Interactive Filter Controls */}
      <div
        className="prl-viz-controls"
        role="region"
        aria-label="Filtros do catálogo de resultados científicos"
        style={{
          padding: '0.7rem 0.85rem',
          borderRadius: '0.65rem',
          border: '1px solid var(--prl-border)',
          background: 'var(--prl-surface-alt)',
          marginBottom: '1rem',
          gap: '0.55rem',
        }}
      >
        <input
          type="search"
          className="prl-input"
          placeholder="Buscar por ID, título, conceito ou exemplo..."
          aria-label="Buscar no catálogo científico"
          value={filters.query}
          onChange={(e) => setFilters((prev) => ({ ...prev, query: e.target.value }))}
          style={{ flex: '1 1 220px', minWidth: 0 }}
        />

        <select
          className="prl-input"
          aria-label="Filtrar por assunto"
          value={filters.domain}
          onChange={(e) => setFilters((prev) => ({ ...prev, domain: e.target.value }))}
        >
          <option value="all">Assunto: Todos ({snapshot.counts.totalReviewed})</option>
          {snapshot.domains.map((d) => (
            <option key={d.key} value={d.key}>
              {d.label} ({d.count})
            </option>
          ))}
        </select>

        <select
          className="prl-input"
          aria-label="Filtrar por estado de verificação"
          value={filters.status}
          onChange={(e) =>
            setFilters((prev) => ({
              ...prev,
              status: e.target.value as ScientificCatalogFilters['status'],
            }))
          }
        >
          <option value="all">Estado: Todos</option>
          <option value="formally_verified">
            Certificados em Lean 4 ({snapshot.counts.formallyVerified})
          </option>
          <option value="informally_verified">
            Verificados informalmente ({snapshot.counts.informallyVerified})
          </option>
          <option value="lean_in_progress">
            Lean em progresso ({snapshot.counts.leanInProgress})
          </option>
        </select>

        <select
          className="prl-input"
          aria-label="Filtrar por originalidade"
          value={filters.originality}
          onChange={(e) =>
            setFilters((prev) => ({
              ...prev,
              originality: e.target.value as ScientificCatalogFilters['originality'],
            }))
          }
        >
          <option value="all">Originalidade: Todas</option>
          {snapshot.originalities.map((o) => (
            <option key={o.key} value={o.key}>
              {o.label} ({o.count})
            </option>
          ))}
        </select>

        {hasActiveFilter && (
          <button
            type="button"
            className="prl-btn"
            onClick={() => setFilters(DEFAULT_FILTERS)}
          >
            Limpar filtros
          </button>
        )}

        <span
          style={{
            marginLeft: 'auto',
            fontSize: '0.78rem',
            fontFamily: 'monospace',
            color: 'var(--prl-text-muted)',
          }}
        >
          Exibindo {visibleEntries.length} de {filtered.length}
        </span>
      </div>

      {/* Reviewed Results Responsive Grid */}
      {visibleEntries.length === 0 ? (
        <div
          style={{
            padding: '1.1rem',
            borderRadius: '0.65rem',
            border: '1px dashed var(--prl-border)',
            color: 'var(--prl-text-muted)',
            fontSize: '0.88rem',
          }}
        >
          Nenhum resultado revisado corresponde aos filtros atuais.{' '}
          <button
            type="button"
            className="prl-btn"
            style={{ marginLeft: '0.5rem' }}
            onClick={() => setFilters(DEFAULT_FILTERS)}
          >
            Mostrar todos
          </button>
        </div>
      ) : (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 310px), 1fr))',
            gap: '0.95rem',
          }}
        >
          {visibleEntries.map((entry) => {
            const { item } = entry;
            return (
              <article
                key={item.id}
                className="prl-feed-item"
                style={{ minWidth: 0, maxWidth: '100%', boxSizing: 'border-box' }}
              >
                <div className="prl-feed-head" style={{ minWidth: 0 }}>
                  <span className="prl-id-badge">{item.id}</span>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.3rem', minWidth: 0 }}>
                    <span
                      className={`prl-pill ${
                        item.status === 'FORMALLY_VERIFIED' ? 'prl-pill-ok' : 'prl-pill-info'
                      }`}
                      style={pillWrapStyle}
                    >
                      {entry.statusLabel}
                    </span>
                    <span
                      className={`prl-pill ${getOriginalityTone(item.originalityAssessment)}`}
                      style={pillWrapStyle}
                    >
                      Originalidade: {entry.originalityLabel}
                    </span>
                  </div>
                </div>

                <h3
                  className="prl-feed-title"
                  style={{ overflowWrap: 'anywhere', minWidth: 0, marginTop: '0.2rem' }}
                >
                  {entry.dossierHref ? (
                    <a href={entry.dossierHref}>{item.title}</a>
                  ) : (
                    item.title
                  )}
                </h3>

                {entry.summaryStatus === 'current' && entry.editorialSummary ? (
                  <div style={{ fontSize: '0.84rem', lineHeight: 1.55, overflowWrap: 'anywhere' }}>
                    <p style={{ margin: '0.15rem 0 0.45rem 0' }}>
                      {entry.editorialSummary.accessibleSummary}
                    </p>
                    <p style={{ margin: '0.25rem 0', color: 'var(--prl-text-soft)' }}>
                      <strong>Significado:</strong> {entry.editorialSummary.mathematicalMeaning}
                    </p>
                    <p style={{ margin: '0.25rem 0', color: 'var(--prl-text-soft)' }}>
                      <strong>Exemplo:</strong> {entry.editorialSummary.example}
                    </p>
                    <p style={{ margin: '0.25rem 0', color: 'var(--prl-text-muted)' }}>
                      <strong>Limites:</strong> {entry.editorialSummary.limitations}
                    </p>
                  </div>
                ) : (
                  <div
                    style={{
                      padding: '0.55rem 0.7rem',
                      borderRadius: '0.45rem',
                      border: '1px solid rgba(245, 158, 11, 0.4)',
                      background: 'rgba(245, 158, 11, 0.08)',
                      fontSize: '0.8rem',
                      color: 'var(--prl-con)',
                    }}
                  >
                    <strong>
                      {entry.summaryStatus === 'missing'
                        ? 'Resumo editorial ausente'
                        : 'Resumo editorial desatualizado (revisão alterada)'}
                    </strong>
                    : nenhum resumo foi inventado automaticamente. Consulte o enunciado canônico abaixo.
                  </div>
                )}

                {/* Independent Scientific Dimensions: Review vs Formalization */}
                <div
                  style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: '0.35rem',
                    marginTop: '0.25rem',
                    minWidth: 0,
                  }}
                >
                  <span className="prl-pill" style={pillWrapStyle}>
                    Revisão: {entry.reviewLabel}
                  </span>
                  <span
                    className={`prl-pill ${getFormalTone(item.formalizationStatus)}`}
                    style={pillWrapStyle}
                  >
                    Lean 4: {entry.formalLabel}
                  </span>
                </div>

                {/* Canonical Statement, Attribution & Links */}
                <details
                  style={{
                    marginTop: '0.35rem',
                    fontSize: '0.8rem',
                    overflowWrap: 'anywhere',
                    color: 'var(--prl-text-soft)',
                  }}
                >
                  <summary style={{ cursor: 'pointer', fontWeight: 600 }}>
                    Enunciado canônico, autoria e fontes
                  </summary>
                  <p style={{ margin: '0.45rem 0' }}>{item.statement}</p>
                  <p style={{ margin: '0.3rem 0' }}>
                    <strong>Atribuição canônica:</strong> {item.origin.attribution}
                  </p>
                  <div
                    style={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      gap: '0.45rem',
                      marginTop: '0.4rem',
                    }}
                  >
                    {entry.dossierHref && (
                      <a className="prl-chip" href={entry.dossierHref}>
                        Abrir dossiê →
                      </a>
                    )}
                    {entry.proofUrl && (
                      <a
                        className="prl-chip"
                        href={entry.proofUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Prova registrada ↗
                      </a>
                    )}
                    {entry.leanFileUrl && (
                      <a
                        className="prl-chip"
                        href={entry.leanFileUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Código Lean 4 ↗
                      </a>
                    )}
                  </div>
                </details>

                <div
                  style={{
                    marginTop: 'auto',
                    paddingTop: '0.5rem',
                    borderTop: '1px dashed var(--prl-border)',
                    fontSize: '0.76rem',
                    color: 'var(--prl-text-muted)',
                    display: 'flex',
                    flexWrap: 'wrap',
                    justifyContent: 'space-between',
                    gap: '0.35rem',
                  }}
                >
                  <span>{entry.domainLabel}</span>
                  <span>
                    rev. {item.revision} · {item.updatedAt.slice(0, 10)}
                  </span>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {compact && filtered.length > 4 && !hasActiveFilter && (
        <div style={{ marginTop: '0.85rem', display: 'flex', flexWrap: 'wrap', gap: '0.55rem' }}>
          <button
            type="button"
            className="prl-btn"
            onClick={() => setShowAllCompact((v) => !v)}
          >
            {showAllCompact
              ? 'Mostrar versão compacta (4 resultados)'
              : `Ver todos os ${filtered.length} resultados revisados`}
          </button>
          <a className="prl-btn" href="/#descobertas-recentes">
            Abrir catálogo completo na página inicial →
          </a>
        </div>
      )}

      {/* Separated Section: Proposals, Experiments & Open Questions */}
      {!compact && (
        <div style={{ marginTop: '1.15rem', display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
          <details
            style={{
              padding: '0.75rem 0.95rem',
              borderRadius: '0.65rem',
              border: '1px solid var(--prl-border)',
              background: 'var(--prl-surface-alt)',
              fontSize: '0.84rem',
            }}
          >
            <summary style={{ cursor: 'pointer', fontWeight: 700 }}>
              Propostas, experimentos, investigações e questões em aberto (
              {snapshot.pendingAndOther.length}) — separados dos resultados demonstrados
            </summary>
            <p style={{ margin: '0.45rem 0', color: 'var(--prl-text-muted)' }}>
              Estes registros representam frentes ativas, demonstrações ainda em revisão ou evidência
              experimental finita; não são apresentados como teoremas verificados.
            </p>
            <ul style={{ margin: '0.4rem 0 0 1.15rem', padding: 0, lineHeight: 1.65 }}>
              {snapshot.pendingAndOther.map((item) => (
                <li key={item.id} style={{ overflowWrap: 'anywhere' }}>
                  {item.docSlug ? (
                    <a href={`${import.meta.env.BASE_URL.replace(/\/$/, "")}/${item.docSlug}/#${item.id}`}>
                      <strong>{item.id}</strong> · {item.title}
                    </a>
                  ) : (
                    <>
                      <strong>{item.id}</strong> · {item.title}
                    </>
                  )}{' '}
                  — <code>{STATUS_LABELS[item.status]}</code>
                </li>
              ))}
            </ul>
          </details>

          {snapshot.refutedAndSuperseded.length > 0 && (
            <details
              style={{
                padding: '0.75rem 0.95rem',
                borderRadius: '0.65rem',
                border: '1px dashed var(--prl-border)',
                background: 'var(--prl-surface-alt)',
                fontSize: '0.83rem',
              }}
            >
              <summary style={{ cursor: 'pointer', fontWeight: 700 }}>
                Histórico preservado de refutações e substituições (
                {snapshot.refutedAndSuperseded.length})
              </summary>
              <ul style={{ margin: '0.45rem 0 0 1.15rem', padding: 0, lineHeight: 1.6 }}>
                {snapshot.refutedAndSuperseded.map((item) => (
                  <li key={item.id} style={{ overflowWrap: 'anywhere' }}>
                    <strong>{item.id}</strong> ({STATUS_LABELS[item.status]}): {item.title}
                    {item.supersededBy ? ` → substituído por ${item.supersededBy}` : ''}
                  </li>
                ))}
              </ul>
            </details>
          )}
        </div>
      )}
    </div>
  );
};
