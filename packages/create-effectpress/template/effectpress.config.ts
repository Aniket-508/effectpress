import { defineConfig } from 'effectpress'

import { spanish } from '@effectpress/language'

export default defineConfig({
  site: {
    title: 'Effectpress',
    description: 'Production documentation for Foldkit, powered by Effect.',
    baseUrl: 'https://example.com',
    logoText: 'Effectpress',
    tagline:
      'Beautiful, searchable, LLM-ready documentation for Foldkit, powered by Effect.',
    githubUrl: 'https://github.com/Aniket-508/effectpress',
    npmUrl: 'https://www.npmjs.com/package/effectpress',
    keywords: ['Foldkit', 'Effect', 'documentation'],
    favicon: '/favicon.svg',
    locale: 'en',
  },
  i18n: {
    defaultLocale: 'en',
    fallbackLocale: 'en',
    locales: [{ locale: 'en', name: 'English' }, spanish()],
  },
  basePath: '/docs',
  layout: { preset: 'docs' },
  landing: {
    sections: ['hero', 'overview', 'features', 'cta'],
    command: 'pnpm create effectpress@latest',
  },
  content: { dir: 'content/docs' },
  llms: true,
  markdown: true,
  sitemap: true,
  og: true,
  prerender: true,
  search: { staticIndex: true },
})
