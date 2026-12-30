import { describe, expect, it } from 'vitest'

import {
  defaultLandingSections,
  defineOgTemplate,
  resolveConfig,
} from '../src/config.js'

describe('landing configuration', () => {
  it('uses a concise default landing composition', () => {
    expect(defaultLandingSections).toEqual([
      'hero',
      'overview',
      'features',
      'cta',
    ])
  })

  it('resolves an author-selected landing composition', () => {
    const config = resolveConfig({
      site: {
        title: 'Docs',
        icons: { rocket: '<svg viewBox="0 0 24 24"></svg>' },
      },
      landing: {
        sections: ['hero', 'features', 'cta'],
        headline: 'Own your documentation.',
        command: 'pnpm create effectpress@latest docs',
        footer: {
          author: 'Aniket',
          copyright: '© 2026 Tarkaworks',
          twitterUrl: 'https://x.com/tarkaworks',
        },
      },
    })
    expect(config.landing).toMatchObject({
      sections: ['hero', 'features', 'cta'],
      headline: 'Own your documentation.',
      command: 'pnpm create effectpress@latest docs',
      footer: {
        author: 'Aniket',
        copyright: '© 2026 Tarkaworks',
        twitterUrl: 'https://x.com/tarkaworks',
      },
    })
    expect(config.site.icons).toEqual({
      rocket: '<svg viewBox="0 0 24 24"></svg>',
    })
  })

  it('requires one unique hero section', () => {
    expect(() =>
      resolveConfig({
        site: { title: 'Docs' },
        landing: { sections: ['features'] },
      }),
    ).toThrow(/must include hero/u)
    expect(() =>
      resolveConfig({
        site: { title: 'Docs' },
        landing: { sections: ['hero', 'hero'] },
      }),
    ).toThrow(/must not contain duplicates/u)
  })
})

describe('Open Graph image configuration', () => {
  it('resolves the standard social image dimensions and custom templates', () => {
    const template = defineOgTemplate(({ title }) => `<div>${title}</div>`)
    const config = resolveConfig({
      site: { title: 'Docs' },
      og: {
        directory: '/social/',
        width: 1600,
        height: 900,
        logoSvg: '<svg viewBox="0 0 10 10"></svg>',
        template,
      },
    })

    expect(config.og).toEqual({
      enabled: true,
      directory: 'social',
      width: 1600,
      height: 900,
      logoSvg: '<svg viewBox="0 0 10 10"></svg>',
      template,
    })
  })

  it('rejects invalid image dimensions', () => {
    expect(() =>
      resolveConfig({ site: { title: 'Docs' }, og: { width: 0 } }),
    ).toThrow(/og\.width must be a positive integer/u)
    expect(() =>
      resolveConfig({ site: { title: 'Docs' }, og: { height: 630.5 } }),
    ).toThrow(/og\.height must be a positive integer/u)
  })
})

describe('SEO configuration', () => {
  it('resolves author, publisher, social accounts, robots, and JSON-LD', () => {
    const config = resolveConfig({
      site: {
        title: 'Docs',
        baseUrl: 'https://docs.example.com',
        favicon: '/favicon.svg',
      },
      seo: {
        titleTemplate: '%s — Docs',
        author: {
          type: 'Person',
          name: 'Ada',
          url: 'https://example.com/ada',
        },
        publisher: { name: 'Example', url: 'https://example.com' },
        twitterSite: '@example',
        robots: { index: false },
      },
    })

    expect(config.seo).toMatchObject({
      titleTemplate: '%s — Docs',
      author: { type: 'Person', name: 'Ada' },
      publisher: { name: 'Example' },
      twitterSite: '@example',
      robots: { index: false, follow: true },
      jsonLd: true,
    })
  })

  it('requires the page-title placeholder', () => {
    expect(() =>
      resolveConfig({
        site: { title: 'Docs' },
        seo: { titleTemplate: 'Docs only' },
      }),
    ).toThrow(/must include `%s`/u)
  })

  it('resolves agent discovery and Content-Signal policy defaults', () => {
    const defaults = resolveConfig({ site: { title: 'Docs' } })
    expect(defaults.seo).toMatchObject({
      agentReadability: true,
      contentSignals: { search: true, aiInput: true, aiTrain: true },
      robots: { enabled: true },
    })
    expect(defaults.agentManifest).toBe(true)

    const restricted = resolveConfig({
      site: { title: 'Docs' },
      seo: {
        agentReadability: false,
        contentSignals: { aiTrain: false },
        robots: { enabled: false },
      },
    })
    expect(restricted.seo.contentSignals).toEqual({
      search: true,
      aiInput: true,
      aiTrain: false,
    })
    expect(restricted.seo.robots.enabled).toBe(false)
    expect(restricted.agentManifest).toBe(false)

    const omitted = resolveConfig({
      site: { title: 'Docs' },
      seo: { contentSignals: false },
    })
    expect(omitted.seo.contentSignals).toBe(false)
  })
})

describe('agent and redirect configuration', () => {
  it('normalizes custom redirects and structured llms settings', () => {
    const config = resolveConfig({
      site: { title: 'Docs' },
      llms: { enabled: false },
      redirects: [
        { from: 'old', to: '/new' },
        { from: '/temporary', to: 'https://example.com', status: 307 },
      ],
    })

    expect(config.llms).toBe(false)
    expect(config.redirects).toEqual({
      enabled: true,
      rules: [
        { from: '/old', to: '/new', status: 301 },
        {
          from: '/temporary',
          to: 'https://example.com',
          status: 307,
        },
      ],
    })
  })

  it('refuses duplicate redirects and private Web Bot Auth keys', () => {
    expect(() =>
      resolveConfig({
        site: { title: 'Docs' },
        redirects: [
          { from: '/old', to: '/new' },
          { from: 'old', to: '/other' },
        ],
      }),
    ).toThrow(/redirect source.*duplicated/iu)

    expect(() =>
      resolveConfig({
        site: { title: 'Docs' },
        ai: {
          webBotAuth: {
            keys: [{ kty: 'OKP', crv: 'Ed25519', x: 'public', d: 'private' }],
          },
        },
      }),
    ).toThrow(/private JWK material/iu)
  })

  it('validates agent paths, MCP routes, and redirect statuses at runtime', () => {
    expect(() =>
      resolveConfig({ site: { title: 'Docs' }, ai: { skills: '  ' } }),
    ).toThrow(/ai\.skills must not be empty/u)
    expect(() =>
      resolveConfig({
        site: { title: 'Docs' },
        ai: { mcp: { route: 'mcp' } },
      }),
    ).toThrow(/root-relative path/u)
    expect(() =>
      resolveConfig({
        site: { title: 'Docs' },
        redirects: [{ from: '/old', to: '/new', status: 303 as 301 }],
      }),
    ).toThrow(/unsupported status 303/u)
  })
})
