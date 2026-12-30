import { describe, expect, it } from 'vitest'

import { resolveConfig } from '../src/config.js'
import {
  buildSeoJsonLd,
  formatSeoTitle,
  openGraphLocale,
  robotsContent,
  robotsTxt,
  serializeJsonLd,
} from '../src/seo.js'

describe('SEO metadata', () => {
  const config = resolveConfig({
    site: {
      title: 'Effectpress',
      description: 'Documentation framework.',
      baseUrl: 'https://docs.example.com',
      favicon: '/favicon.svg',
      githubUrl: 'https://github.com/example/docs',
    },
    seo: {
      author: { type: 'Person', name: 'Ada', url: '/about' },
      publisher: { name: 'Example', url: 'https://example.com' },
    },
  })

  it('emits and can omit the Content-Signal declaration', () => {
    const defaults = resolveConfig({ site: { title: 'Docs' } })
    expect(robotsTxt(defaults.seo)).toContain(
      'Content-Signal: search=yes, ai-input=yes, ai-train=yes',
    )
    const disabled = resolveConfig({
      site: { title: 'Docs' },
      seo: { contentSignals: false },
    })
    expect(robotsTxt(disabled.seo)).not.toContain('Content-Signal:')
  })

  it('announces the llms.txt corpus alongside the sitemap', () => {
    const defaults = resolveConfig({ site: { title: 'Docs' } })
    const withoutLlms = robotsTxt(
      defaults.seo,
      'https://docs.example.com/sitemap.xml',
    )
    expect(withoutLlms).not.toContain('llms.txt')
    const withLlms = robotsTxt(
      defaults.seo,
      'https://docs.example.com/sitemap.xml',
      'https://docs.example.com/llms.txt',
    )
    expect(withLlms).toContain(
      '# Markdown corpus for LLM clients: https://docs.example.com/llms.txt',
    )
    expect(withLlms.indexOf('llms.txt')).toBeLessThan(
      withLlms.indexOf('Sitemap:'),
    )
  })

  it('formats titles, locales, and crawler directives', () => {
    expect(
      formatSeoTitle('Quick Start', 'Effectpress', '%s | Effectpress'),
    ).toBe('Quick Start | Effectpress')
    expect(
      formatSeoTitle('Effectpress', 'Effectpress', '%s | Effectpress'),
    ).toBe('Effectpress')
    expect(openGraphLocale('en')).toBe('en_US')
    expect(robotsContent(config.seo)).toContain('max-image-preview:large')
  })

  it('builds a linked website, article, image, and breadcrumb graph', () => {
    const graph = buildSeoJsonLd({
      kind: 'page',
      site: config.site,
      seo: config.seo,
      title: 'Quick <Start>',
      description: 'Start here.',
      url: '/en/docs',
      image: '/og/en/index.png',
      locale: 'en',
      locales: ['en', 'es'],
      lastModified: '2026-08-03T12:00:00.000Z',
      keywords: ['docs', 'foldkit'],
      breadcrumbs: [
        { name: 'Effectpress', url: '/en' },
        { name: 'Quick Start', url: '/en/docs' },
      ],
    })
    const serialized = serializeJsonLd(graph!)

    expect(serialized).toContain('TechArticle')
    expect(serialized).toContain('BreadcrumbList')
    expect(serialized).toContain('https://docs.example.com/og/en/index.png')
    expect(serialized).toContain('\\u003cStart')
    expect(serialized).not.toContain('<Start')
  })
})
