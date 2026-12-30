import { buildNavigation, resolveConfig } from 'effectpress-core'
import { compile } from 'effectpress-mdx'
import { describe, expect, it } from 'vitest'

import { makeLlmsFull, makeLlmsIndex } from '../src/index.js'

const page = async (
  id: string,
  url: string,
  title: string,
  extra: Readonly<Record<string, unknown>> = {},
) => {
  const compiled = await compile(
    `---\ntitle: ${title}\n---\n\nBody for ${title}.\n`,
    { highlight: false },
  )
  return {
    moduleId: `/${id}`,
    metadata: {
      id,
      slug: url.replace(/^\//u, ''),
      url,
      file: `content/${id}`,
      locale: 'en',
      frontmatter: { ...compiled.frontmatter, title, ...extra },
      toc: compiled.toc,
      plainText: compiled.plainText,
    },
    compiled,
  }
}

describe('makeLlmsIndex', () => {
  it('groups pages into navigation-ordered sections with .md links', async () => {
    const quickStart = await page('index.mdx', '/docs', 'Quick Start')
    const cliOverview = await page('cli/index.mdx', '/docs/cli', 'CLI')
    const cliInstall = await page(
      'cli/install.mdx',
      '/docs/cli/install',
      'Install',
    )
    const pages = [quickStart, cliOverview, cliInstall]
    const navigation = buildNavigation(pages.map(p => p.metadata))
    const config = resolveConfig({
      site: { title: 'Effectpress', baseUrl: 'https://effectpress.vercel.app' },
    })

    const index = makeLlmsIndex(config, pages, navigation, undefined, 'en')

    expect(index.indexOf('## Documentation')).toBeGreaterThanOrEqual(0)
    expect(index.indexOf('## Cli')).toBeGreaterThan(
      index.indexOf('## Documentation'),
    )
    expect(index).toContain(
      '[Quick Start](https://effectpress.vercel.app/docs.md)',
    )
    expect(index).toContain(
      '[Install](https://effectpress.vercel.app/docs/cli/install.md)',
    )
  })

  it('moves pages marked llms: optional into a trailing Optional section', async () => {
    const guide = await page('guide.mdx', '/docs/guide', 'Guide')
    const changelog = await page(
      'changelog.mdx',
      '/docs/changelog',
      'Changelog',
      { llms: 'optional' },
    )
    const pages = [guide, changelog]
    const navigation = buildNavigation(pages.map(p => p.metadata))
    const config = resolveConfig({ site: { title: 'Effectpress' } })

    const index = makeLlmsIndex(config, pages, navigation, undefined, 'en')

    expect(index.indexOf('## Optional')).toBeGreaterThan(
      index.indexOf('[Guide]'),
    )
    expect(index.indexOf('[Changelog]')).toBeGreaterThan(
      index.indexOf('## Optional'),
    )
  })

  it('titles sections after separators and merges repeated groups', async () => {
    const intro = await page('intro.mdx', '/docs/intro', 'Intro')
    const install = await page(
      'cli/install.mdx',
      '/docs/cli/install',
      'Install',
    )
    const outro = await page('outro.mdx', '/docs/outro', 'Outro')
    const orphan = await page('orphan.mdx', '/docs/orphan', 'Orphan')
    const pages = [orphan, outro, install, intro]
    const navigation = buildNavigation(
      [intro, install, outro].map(p => p.metadata),
      { '': { pages: ['---Start---', 'intro', 'cli', 'outro'] } },
    )
    const config = resolveConfig({
      site: { title: 'Effectpress' },
      markdown: false,
      llms: { frontmatter: false },
    })

    const index = makeLlmsIndex(config, pages, navigation, undefined, 'en')

    expect(index.slice(index.indexOf('## '))).toBe(`## Start

- [Intro](/docs/intro)
- [Outro](/docs/outro)

## Cli

- [Install](/docs/cli/install)

## Documentation

- [Orphan](/docs/orphan)
`)
  })

  it('stamps a generation date and version when llms.frontmatter is enabled', async () => {
    const guide = await page('guide.mdx', '/docs/guide', 'Guide')
    const pages = [guide]
    const config = resolveConfig({
      site: { title: 'Effectpress' },
      llms: { version: '1.2.3' },
    })

    const index = makeLlmsIndex(config, pages, [], '1.2.3', 'en')
    const full = makeLlmsFull(config, pages, [], '1.2.3')

    expect(index).toContain('Version 1.2.3.')
    expect(full).toContain('Version 1.2.3.')
    expect(full).toContain('```yaml\nurl: "/docs/guide"')
    expect(full).not.toMatch(/^---$/mu)
    expect(index).toMatch(/Generated \d{4}-\d{2}-\d{2}\./u)
  })

  it('omits the generation stamp when llms.frontmatter is disabled', async () => {
    const guide = await page('guide.mdx', '/docs/guide', 'Guide')
    const pages = [guide]
    const config = resolveConfig({
      site: { title: 'Effectpress' },
      llms: { frontmatter: false, version: '1.2.3' },
    })

    const index = makeLlmsIndex(config, pages, [], '1.2.3', 'en')

    expect(index).not.toContain('Generated')
    expect(index).not.toContain('Version')
  })
})
