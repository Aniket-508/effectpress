import { compile } from 'effectpress-mdx'
import { inertHtml as h } from 'foldkit/html'
import { describe, expect, it } from 'vitest'

import {
  isMarkdownPreferred,
  makeLandingMarkdown,
  makePageMarkdown,
  markdownAssetPath,
  pageUrlFromMarkdownPath,
} from '../src/markdown.js'

describe('Markdown routes', () => {
  it("uses Foldkit's appended .md path convention", () => {
    expect(markdownAssetPath('/')).toBe('index.md')
    expect(markdownAssetPath('/docs')).toBe('docs.md')
    expect(markdownAssetPath('/docs/getting-started')).toBe(
      'docs/getting-started.md',
    )
    expect(pageUrlFromMarkdownPath('/index.md')).toBe('/')
    expect(pageUrlFromMarkdownPath('/docs/getting-started.md')).toBe(
      '/docs/getting-started',
    )
  })

  it('recognizes Fumadocs-compatible Markdown Accept headers', () => {
    expect(isMarkdownPreferred('text/markdown, text/html;q=0.9')).toBe(true)
    expect(isMarkdownPreferred('text/plain')).toBe(true)
    expect(isMarkdownPreferred('text/html, */*;q=0.8')).toBe(false)
    expect(isMarkdownPreferred('text/markdown;q=0')).toBe(false)
  })

  it('emits processed content without frontmatter or a duplicate heading', async () => {
    const compiled = await compile(
      `---
title: Getting started
description: Build your first site.
---

# Getting started

Read [configuration](/docs/configuration).
`,
      { highlight: false },
    )

    expect(
      makePageMarkdown(
        { title: 'Effectpress', baseUrl: 'https://effectpress.vercel.app' },
        {
          metadata: {
            id: 'getting-started.mdx',
            slug: 'getting-started',
            url: '/docs/getting-started',
            file: 'content/docs/getting-started.mdx',
            frontmatter: compiled.frontmatter,
            toc: compiled.toc,
            plainText: compiled.plainText,
          },
          compiled,
        },
      ),
    ).toBe(`# Getting started

Build your first site.

Read [configuration](https://effectpress.vercel.app/docs/configuration).
`)
  })

  it('emits provenance frontmatter when requested', async () => {
    const compiled = await compile(
      `---
title: Getting started
description: Build your first site.
---

# Getting started
`,
      { highlight: false },
    )

    const markdown = makePageMarkdown(
      { title: 'Effectpress', baseUrl: 'https://effectpress.vercel.app' },
      {
        metadata: {
          id: 'getting-started.mdx',
          slug: 'getting-started',
          url: '/docs/getting-started',
          file: 'content/docs/getting-started.mdx',
          locale: 'es',
          sourceLocale: 'en',
          lastModified: '2026-08-03',
          frontmatter: compiled.frontmatter,
          toc: compiled.toc,
          plainText: compiled.plainText,
        },
        compiled,
      },
      {
        frontmatter: true,
        breadcrumbs: ['Framework'],
        version: '0.5.1',
      },
    )

    expect(markdown).toMatch(/^---\n/u)
    expect(markdown).toContain(
      'url: "https://effectpress.vercel.app/docs/getting-started"',
    )
    expect(markdown).toContain('locale: "en"')
    expect(markdown).toContain('breadcrumbs: ["Framework"]')
    expect(markdown).toContain('lastModified: "2026-08-03"')
    expect(markdown).toContain('version: "0.5.1"')
    expect(markdown).toContain('# Getting started')
  })

  it('represents the generated root landing at index.md', () => {
    expect(
      makeLandingMarkdown(
        {
          title: 'Effectpress',
          tagline: 'Docs powered by Effect.',
          baseUrl: 'https://effectpress.vercel.app',
        },
        '/docs',
      ),
    ).toContain('[Read the documentation](https://effectpress.vercel.app/docs)')
  })

  it('stamps landing Markdown with provenance', () => {
    const markdown = makeLandingMarkdown(
      { title: 'Example', tagline: 'Docs.', baseUrl: 'https://example.com' },
      '/es/docs',
      undefined,
      { url: '/es', locale: 'es', version: '1.2.3' },
    )
    expect(
      markdown.startsWith(
        '---\nurl: "https://example.com/es"\ntitle: "Example"\ndescription: "Docs."\nlocale: "es"\nversion: "1.2.3"\n---\n\n# Example\n',
      ),
    ).toBe(true)
  })

  it('exports what childless components and islands render', async () => {
    const compiled = await compile(
      `# Title

<WithChildren>CHILD_TEXT</WithChildren>

<SelfClosing />

<SelfClosing />

Status: <Status /> today.
`,
      { highlight: false },
    )
    const markdown = makePageMarkdown(
      { title: 'Effectpress', baseUrl: 'https://example.com' },
      {
        metadata: {
          id: 'title.mdx',
          slug: 'title',
          url: '/docs/title',
          file: 'content/docs/title.mdx',
          frontmatter: compiled.frontmatter,
          toc: compiled.toc,
          plainText: compiled.plainText,
        },
        compiled,
      },
      {
        islands: {
          SelfClosing: (_attributes, _content, index) =>
            h.table(
              [],
              [
                h.thead(
                  [],
                  [h.tr([], [h.th([], ['Island']), h.th([], ['Link'])])],
                ),
                h.tbody(
                  [],
                  [
                    h.tr(
                      [],
                      [
                        h.td([], [`OUTPUT_${String(index)}`]),
                        h.td([], [h.a([h.Href('/docs')], ['Docs'])]),
                      ],
                    ),
                  ],
                ),
              ],
            ),
        },
        components: { inline: { Status: () => h.strong([], ['healthy']) } },
      },
    )

    expect(markdown).toContain('CHILD_TEXT')
    expect(markdown).toMatch(
      /\| OUTPUT_0\s*\| \[Docs\]\(https:\/\/example\.com\/docs\) \|/u,
    )
    expect(markdown).toContain('OUTPUT_1')
    expect(markdown).toContain('Status: **healthy** today.')
  })

  it('exports text a view places in a textarea', async () => {
    const compiled = await compile('# Title\n\n<Editor />\n', {
      highlight: false,
    })
    const page = {
      metadata: {
        id: 'title.mdx',
        slug: 'title',
        url: '/docs/title',
        file: 'content/docs/title.mdx',
        frontmatter: compiled.frontmatter,
        toc: compiled.toc,
        plainText: compiled.plainText,
      },
      compiled,
    }
    const site = { title: 'Effectpress', baseUrl: 'https://example.com' }

    expect(
      makePageMarkdown(site, page, {
        islands: {
          Editor: () => h.textarea([h.Value('{\n  "name": "Ada"\n}')], []),
        },
      }),
    ).toContain('```\n{\n  "name": "Ada"\n}\n```')
  })

  it('points fragment links at their page when pages are concatenated', async () => {
    const compiled = await compile(
      '# Title\n\n<InlineTOC />\n\n[Jump](#usage)\n\n## Usage\n',
      { highlight: false },
    )
    const page = {
      metadata: {
        id: 'title.mdx',
        slug: 'title',
        url: '/docs/title',
        file: 'content/docs/title.mdx',
        frontmatter: compiled.frontmatter,
        toc: compiled.toc,
        plainText: compiled.plainText,
      },
      compiled,
    }
    const site = { title: 'Effectpress', baseUrl: 'https://example.com' }
    const source = 'https://example.com/docs/title'

    const corpus = makePageMarkdown(site, page, { fragmentBase: source })
    expect(corpus).toContain(`[Usage](${source}#usage)`)
    expect(corpus).toContain(`[Jump](${source}#usage)`)
    expect(makePageMarkdown(site, page)).toContain('[Usage](#usage)')
  })

  it('marks unregistered components but not intentionally empty views', async () => {
    const compiled = await compile('# Title\n\n<Unknown />\n', {
      highlight: false,
    })
    const page = {
      metadata: {
        id: 'title.mdx',
        slug: 'title',
        url: '/docs/title',
        file: 'content/docs/title.mdx',
        frontmatter: compiled.frontmatter,
        toc: compiled.toc,
        plainText: compiled.plainText,
      },
      compiled,
    }

    expect(makePageMarkdown({ title: 'Effectpress' }, page)).toContain(
      '<!-- Unknown: no static content',
    )
    expect(
      makePageMarkdown({ title: 'Effectpress' }, page, {
        islands: { Unknown: () => h.empty },
      }),
    ).not.toContain('Unknown')
    expect(
      makePageMarkdown({ title: 'Effectpress' }, page, {
        islands: {
          Unknown: () => h.div([h.DataAttribute('component', 'Unknown')], []),
        },
      }),
    ).not.toContain('Unknown')
  })

  it('exports property rows rendered by their parent type table', async () => {
    const compiled = await compile(
      `# Title

<TypeTable>
  <TypeTableItem name="retries" type="number" description="Attempts." />
</TypeTable>
`,
      { highlight: false },
    )
    const markdown = makePageMarkdown(
      { title: 'Effectpress' },
      {
        metadata: {
          id: 'title.mdx',
          slug: 'title',
          url: '/docs/title',
          file: 'content/docs/title.mdx',
          frontmatter: compiled.frontmatter,
          toc: compiled.toc,
          plainText: compiled.plainText,
        },
        compiled,
      },
    )

    expect(markdown).toContain('retries')
    expect(markdown).not.toContain('<!--')
  })
})
