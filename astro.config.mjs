import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import react from '@astrojs/react';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';

import { readdir, readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

const base = process.env.GITHUB_PAGES === 'true' ? '/prime-research-lab' : '/';

// Astro handles generated assets. Scope literal MDX and Astro links before Pagefind indexes HTML.
const pagesLinks = {
  name: 'project-pages-links',
  hooks: {
    'astro:build:done': async ({ dir }) => {
      if (base === '/') return;
      const root = fileURLToPath(dir);
      for (const file of await readdir(root, { recursive: true })) {
        if (!file.endsWith('.html')) continue;
        const path = join(root, file);
        const html = await readFile(path, 'utf8');
        const scoped = html.replace(/(\s(?:href|src)=["'])(\/(?!\/)[^"']*)/g,
          (match, attr, url) => url === base || url.startsWith(base + '/') ? match : attr + base + url);
        if (scoped !== html) await writeFile(path, scoped);
      }
    },
  },
};

export default defineConfig({
  base,
  site: 'https://syncsavvy.github.io',
  vite: {
    server: {
      watch: {
        // Prevent Chokidar from watching tens of thousands of Mathlib cache/build files in formal/.lake
        ignored: [
          '**/formal/.lake/**',
          '**/formal/build/**',
          '**/dist/**',
          '**/papers/**/build/**',
          /[\\/]\.lake([\\/]|$)/,
        ],
      },
    },
  },
  markdown: {
    remarkPlugins: [remarkMath],
    rehypePlugins: [rehypeKatex],
  },
  integrations: [
    pagesLinks,
    starlight({
      title: 'Prime Research Lab',
      description:
        'Laboratório científico dedicado à teoria dos números, números primos, geometria multiplicativa, experimentação computacional e formalização em Lean 4.',
      defaultLocale: 'root',
      locales: {
        root: {
          label: 'Português',
          lang: 'pt-BR',
        },
      },
      social: {
        github: 'https://github.com/SyncSavvy/prime-research-lab',
      },
      customCss: ['katex/dist/katex.min.css', './src/styles/custom.css'],
      sidebar: [
        {
          label: 'Investigações (Hub)',
          items: [
            { label: 'Painel de Investigações', slug: 'investigations' },
            { label: 'Biblioteca Canônica', slug: 'library' },
            { label: 'INV-0001: Monoide Livre de Expoentes', slug: 'investigations/inv-0001-exponent-monoid' },
            { label: 'INV-0002: Adição Transportada (⊕)', slug: 'investigations/inv-0002-transported-addition' },
            { label: 'INV-0003: Geometria dos Divisores & c(n)', slug: 'investigations/inv-0003-divisor-geometry' },
            { label: 'INV-0004: Ponte Analítica & Dirichlet', slug: 'investigations/inv-0004-analytic-bridge' },
            { label: 'INV-0005: Geometria Espectral da Aritmética', slug: 'investigations/inv-0005-spectral-arithmetic' },
            { label: 'INV-0006: Ondas dos divisores', slug: 'investigations/inv-0006-ondas' },
            { label: 'INV-0007: Harmônicos dos momentos', slug: 'investigations/inv-0007-harmonics' },
            { label: 'INV-0008: Geometria Intrínseca do Espectro', slug: 'investigations/inv-0008-intrinsic-arithmetic-geometry' },
            { label: 'INV-0009: Positividade entre primos e zeros', slug: 'investigations/inv-0009-positividade' },
            { label: 'INV-0010: Crivo, primos e semiprimos', slug: 'investigations/inv-0010-sieve-energy-correlations' },
            { label: 'INV-0011: Partições primas', slug: 'investigations/inv-0011-prime-partitions' },
          ],
        },
        {
          label: '1–2. Fundamentos',
          items: [
            { label: '1. Naturais e Inteiros Positivos', slug: 'fundamentals/natural-numbers' },
            { label: '2. Teorema Fundamental da Aritmética', slug: 'fundamentals/fundamental-theorem' },
          ],
        },
        {
          label: '3–6. Geometria Multiplicativa',
          items: [
            { label: '3–4. Espaço de Expoentes Primos (A/B)', slug: 'multiplicative-geometry/exponent-space' },
            { label: '5. Operadores de Translação (T_p, S_p)', slug: 'multiplicative-geometry/translation-operators' },
            { label: '6. Adição Transportada & Multiplicação', slug: 'multiplicative-geometry/addition-vs-multiplication' },
            { label: 'Acessibilidade e emergência prima', slug: 'multiplicative-geometry/prime-axis-accessibility' },
          ],
        },
        {
          label: '7–8. Geometria dos Divisores',
          items: [
            { label: '7. Divisores e Famílias de Circunferências', slug: 'divisor-geometry/divisor-circles' },
            { label: '8. Hipérboles, k²−h²=4n e Primalidade', slug: 'divisor-geometry/hyperbolas-primality' },
            { label: '8B. Momentos Geométricos dos Divisores', slug: 'divisor-geometry/divisor-moments' },
          ],
        },
        {
          label: '9–12. Teoria Analítica & Abertos',
          items: [
            { label: '9. Séries de Dirichlet e c(n)', slug: 'analytic-number-theory/dirichlet-series' },
            { label: '9B. Geometria Espectral da Aritmética', slug: 'analytic-number-theory/spectral-arithmetic' },
            { label: '9C. Observatório da Geometria Intrínseca', slug: 'analytic-number-theory/intrinsic-geometry-observatory' },
            { label: '9D. Observatório de Fases Aritméticas', slug: 'analytic-number-theory/arithmetic-phase-observatory' },
            { label: '10. Produto de Euler e Função Zeta', slug: 'analytic-number-theory/euler-product-zeta' },
            { label: '11. Distribuição dos Números Primos', slug: 'analytic-number-theory/prime-distribution' },
            { label: '12. Problemas em Aberto', slug: 'analytic-number-theory/open-problems' },
          ],
        },
        {
          label: 'Métodos Formais & Publicações',
          items: [
            { label: 'Lean 4 & Mathlib', slug: 'formal-methods/lean4-mathlib' },
            { label: 'Artigos Científicos (LaTeX)', slug: 'publications/latex-papers' },
            { label: 'Arquitetura de Agentes & ChatGPT', slug: 'formal-methods/agents-and-protocol' },
          ],
        },
      ],
    }),
    react(),
  ],
});
