import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { factorize } from '../src/lib/math';
import { extractProjectedCoords } from '../src/lib/primeAxesProjection';

const ROOT = process.cwd();

describe('Issue #31 — Direct Multiplicative Geometry Simulator Entry & Zeta Lab Preservation', () => {
  const indexMdx = fs.readFileSync(path.join(ROOT, 'src', 'content', 'docs', 'index.mdx'), 'utf8');
  const exponentMdx = fs.readFileSync(
    path.join(ROOT, 'src', 'content', 'docs', 'multiplicative-geometry', 'exponent-space.mdx'),
    'utf8'
  );

  it('renames homepage hero action to "Explorar Geometria Multiplicativa" linking directly to exponent-space', () => {
    expect(indexMdx).toContain('text: Explorar Geometria Multiplicativa');
    expect(indexMdx).toContain('link: /multiplicative-geometry/exponent-space/');
    expect(indexMdx).not.toContain('text: Explorar Espaço de Expoentes (A/B)');
  });

  it('preserves PR #32 Zeta Lab button immediately above "Laboratório Interativo A/B" and outside Proof', () => {
    const zetaIdx = exponentMdx.indexOf(
      '<LinkButton href="https://github.com/SyncSavvy/zeta-lab" variant="secondary" icon="github" iconPlacement="start">Abrir Zeta Lab no GitHub</LinkButton>'
    );
    const labHeadingIdx = exponentMdx.indexOf('## Laboratório Interativo A/B');
    const proofIdx = exponentMdx.indexOf('<Proof ');

    expect(zetaIdx).toBeGreaterThan(-1);
    expect(labHeadingIdx).toBeGreaterThan(zetaIdx);
    // Ensure nothing substantial sits between the Zeta Lab button and the simulator heading
    expect(exponentMdx.slice(zetaIdx, labHeadingIdx)).not.toContain('<Proof');
    expect(exponentMdx.slice(zetaIdx, labHeadingIdx)).not.toContain('<details');
    // Proof appears inside collapsible theory drawer AFTER the simulator
    expect(proofIdx).toBeGreaterThan(labHeadingIdx);
  });

  it('opens the interactive simulator directly before collapsible theory/proofs while preserving A/B & docs', () => {
    const simIdx = exponentMdx.indexOf('<MultiplicativeSpace client:load />');
    const drawerIdx = exponentMdx.indexOf('<details class="prl-theory-drawer">');

    expect(simIdx).toBeGreaterThan(-1);
    expect(drawerIdx).toBeGreaterThan(simIdx);
    expect(exponentMdx).toContain('A/B');
    expect(exponentMdx).toContain('<Definition id="DEF-0002">');
    expect(exponentMdx).toContain('<Theorem id="THM-0002">');
    expect(exponentMdx).toContain('<LeanProof id="THM-0002" />');
    expect(exponentMdx).toContain('<ResearchHistory id="DEF-0002" />');
  });

  it('confirms canonical regression 30 -> (1, 1, 1) on prime axes (2, 3, 5)', () => {
    expect(extractProjectedCoords(factorize(30), [2, 3, 5])).toEqual([1, 1, 1]);
  });
});
