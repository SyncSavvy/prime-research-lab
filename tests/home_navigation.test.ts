import { readFileSync, existsSync } from 'node:fs';
import { expect, test } from 'vitest';

test('homepage keeps the library, simulator and observatory accessible from main', () => {
  const root = 'src/content/docs/';
  const home = readFileSync(root + 'index.mdx', 'utf8');
  const panel = readFileSync('src/components/research/LabStatePanel.astro', 'utf8');
  expect(panel).toContain('href="/library/"');
  expect(panel).toContain('↗');
  for (const route of ['library', 'multiplicative-geometry/exponent-space', 'analytic-number-theory/intrinsic-geometry-observatory']) {
    expect(home).toContain('href="/' + route + '/');
    expect(existsSync(root + route + '.mdx')).toBe(true);
  }
  expect(existsSync('public/favicon.svg')).toBe(true);
});

test('homepage and simulator link directly to the live Zeta Lab', () => {
  const site = 'https://syncsavvy.github.io/zeta-lab/';
  const home = readFileSync('src/content/docs/index.mdx', 'utf8');
  const simulator = readFileSync('src/content/docs/multiplicative-geometry/exponent-space.mdx', 'utf8');
  expect(home).toContain(`text: Abrir Zeta Lab\n      link: ${site}`);
  expect(simulator.split('## Laboratório Interativo')[0]).toContain(`href="${site}"`);
});
