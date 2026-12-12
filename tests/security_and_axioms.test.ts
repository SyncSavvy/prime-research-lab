import { describe, expect, it } from 'vitest';
import { parsePrintAxiomsOutput } from '../scripts/audit-lean-axioms.mjs';
import { buildInboxDocument, scanForSensitiveData } from '../scripts/ingest-chatgpt.mjs';
import { getItemById } from '../src/lib/registry';

describe('Lean Axiom Auditor, Security Hardening & Reclassification Checks', () => {
  it('approves standard Lean axioms and blocks sorryAx or custom axioms', () => {
    const cleanOut = [
      "'PrimeLab.Primes.expVec_mul' depends on axioms: [propext, Classical.choice, Quot.sound]",
      "'PrimeLab.Geometry.cFun_one' does not depend on any axioms",
    ].join('\n');
    const okRes = parsePrintAxiomsOutput(cleanOut);
    expect(okRes.ok).toBe(true);
    expect(okRes.declarations.length).toBe(2);
    expect(okRes.violations).toEqual([]);

    const badOut = [
      "'PrimeLab.Primes.fake_thm' depends on axioms: [propext, sorryAx]",
      "'PrimeLab.Primes.custom_thm' depends on axioms: [PrimeLab.magicAxiom]",
    ].join('\n');
    const badRes = parsePrintAxiomsOutput(badOut);
    expect(badRes.ok).toBe(false);
    expect(badRes.violations.length).toBe(2);
  });

  it('blocks API keys, GitHub tokens, PEM private keys, and PII emails in ChatGPT ingestion', () => {
    expect(scanForSensitiveData('Aqui está sk-1234567890abcdef123456')).toContain(
      'Chave OpenAI/API (sk-...)'
    );
    expect(scanForSensitiveData('token ghp_123456789012345678901234567890')).toContain(
      'Token GitHub (ghp_/gho_/github_pat_)'
    );
    expect(scanForSensitiveData('contato: pesquisador@exemplo.org')).toContain(
      'Endereço de e-mail (PII)'
    );

    expect(() =>
      buildInboxDocument({
        id: 'INB-9999',
        dateStr: '2026-12-12',
        source: 'ChatGPT via Mateus',
        title: 'Teste',
        ref: 'N/A',
        rawBody: 'Segredo: -----BEGIN RSA PRIVATE KEY-----',
      })
    ).toThrow(/Ingestão bloqueada por segurança/i);

    const safeDoc = buildInboxDocument({
      id: 'INB-9999',
      dateStr: '2026-12-12',
      source: 'ChatGPT via Mateus',
      title: 'Proposta segura',
      ref: 'N/A',
      rawBody: 'Para n >= 2, c(n) = 1 iff n primo --> teste comentario',
    });
    expect(safeDoc).toContain('UNTRUSTED EXTERNAL CONTENT');
    expect(safeDoc).toContain('--\\>');
  });

  it('preserves CON-0001 as SUPERSEDED replaced by research_question QST-0001 and links LEM-0002 to Lean', () => {
    const con = getItemById('CON-0001');
    const qst = getItemById('QST-0001');
    const lem2 = getItemById('LEM-0002');

    expect(con?.status).toBe('SUPERSEDED');
    expect(con?.supersededBy).toBe('QST-0001');
    expect(qst?.type).toBe('research_question');
    expect(qst?.supersedes).toBe('CON-0001');
    expect(lem2?.revision).toBe(2);
    expect(lem2?.formalization?.file).toBe('formal/PrimeLab/Primes/TransportedAddition.lean');
    expect(lem2?.status).toBe('VERIFIED_INFORMALLY');
    expect(lem2?.formalizationStatus).toBe('IN_PROGRESS');
  });
});
