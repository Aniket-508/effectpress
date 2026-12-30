import { resolveConfig } from 'effectpress-core'
import { promises as fs } from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { gunzipSync } from 'node:zlib'
import { describe, expect, it } from 'vitest'

import {
  agentSkillsIndexPath,
  collectAgentSkills,
  makeAgentReadability,
  makeAgentSkillsIndex,
  makeApiCatalog,
  makeHomeLinkHeader,
  makeMcpDiscovery,
  makeMcpServerCard,
  makeSignaturesDirectory,
  makeWebMcpScript,
  markdownTokenCount,
} from '../src/agents.js'

describe('agent discovery artifacts', () => {
  it('publishes standalone skills and deterministic resource archives', async () => {
    const root = await fs.mkdtemp(path.join(os.tmpdir(), 'effectpress-skills-'))
    const simple = path.join(root, 'simple')
    const extended = path.join(root, 'extended')
    await fs.mkdir(simple)
    await fs.mkdir(path.join(extended, 'references'), { recursive: true })
    await fs.writeFile(
      path.join(simple, 'SKILL.md'),
      '---\nname: simple\ndescription: >-\n  A simple skill with\n  folded frontmatter.\n---\n\n# Simple\n',
    )
    await fs.writeFile(
      path.join(extended, 'SKILL.md'),
      '---\nname: extended\ndescription: A skill with resources.\n---\n\n# Extended\n',
    )
    await fs.writeFile(
      path.join(extended, 'references', 'guide.md'),
      '# Guide\n',
    )

    const first = await collectAgentSkills(root)
    const second = await collectAgentSkills(root)
    expect(first.warnings).toEqual([])
    expect(first.skills.map(skill => [skill.name, skill.type])).toEqual([
      ['extended', 'archive'],
      ['simple', 'skill-md'],
    ])
    expect(
      first.skills.find(skill => skill.name === 'simple')?.description,
    ).toBe('A simple skill with folded frontmatter.')
    expect(first.skills.map(skill => skill.digest)).toEqual(
      second.skills.map(skill => skill.digest),
    )
    expect(gunzipSync(first.skills[0]!.content).toString('utf8')).toContain(
      'references/guide.md',
    )

    const index = JSON.parse(makeAgentSkillsIndex(first.skills)) as {
      $schema: string
      skills: Array<{ url: string }>
    }
    expect(index.$schema).toContain('agentskills.io/discovery/0.2.0')
    expect(index.skills[0]?.url).toBe(
      '/.well-known/agent-skills/extended.tar.gz',
    )
    expect(agentSkillsIndexPath).toBe('.well-known/agent-skills/index.json')

    const missing = await collectAgentSkills(path.join(root, 'missing'))
    expect(missing.skills).toEqual([])
    expect(missing.warnings[0]).toContain('does not exist')
  })

  it('describes the complete machine-readable surface', () => {
    const config = resolveConfig({
      site: {
        title: 'Docs',
        description: 'Reference.',
        baseUrl: 'https://docs.example.com',
      },
      ai: {
        endpoint: '/api/ask',
        skills: './skills',
        webBotAuth: {
          keys: [{ kty: 'OKP', crv: 'Ed25519', x: 'public' }],
        },
      },
      rss: true,
    })
    const manifest = JSON.parse(
      makeAgentReadability(config, [
        { title: 'Start', description: 'Begin.', url: '/docs/start' },
      ]),
    ) as {
      artifacts: Record<string, unknown>
      contentUsage: Record<string, boolean>
      pages: Array<{ url: string }>
    }

    expect(manifest.artifacts).toMatchObject({
      llmsTxt: 'https://docs.example.com/llms.txt',
      agentSkills:
        'https://docs.example.com/.well-known/agent-skills/index.json',
      httpMessageSignaturesDirectory:
        'https://docs.example.com/.well-known/http-message-signatures-directory',
    })
    expect(manifest.contentUsage).toEqual({
      search: true,
      'ai-input': true,
      'ai-train': true,
    })
    expect(manifest.pages[0]?.url).toBe('https://docs.example.com/docs/start')
    const withSearchIndex = JSON.parse(
      makeAgentReadability(
        config,
        [{ title: 'Start', description: 'Begin.', url: '/docs/start' }],
        { en: '/en/search-index.json' },
      ),
    ) as { artifacts: Record<string, unknown> }
    expect(withSearchIndex.artifacts.searchIndex).toEqual({
      en: 'https://docs.example.com/en/search-index.json',
    })

    expect(manifest.artifacts.markdown).toEqual({
      pattern: 'https://docs.example.com/{route}.md',
    })
    expect(JSON.parse(makeSignaturesDirectory(config)!)).toEqual({
      keys: [{ kty: 'OKP', crv: 'Ed25519', x: 'public' }],
    })
    expect(makeHomeLinkHeader(config)).toContain('rel="alternate"')
  })

  it('builds a valid inert WebMCP registration script and token estimates', () => {
    const script = makeWebMcpScript({
      searchIndex: '/search-index.json',
      llms: '/llms.txt',
    })
    expect(() => new Function(script)).not.toThrow()
    expect(script).toContain("name: 'search_docs'")
    expect(script).toContain("name: 'get_page'")
    expect(script).toContain("name: 'list_pages'")
    expect(markdownTokenCount('12345678')).toBe(2)
  })

  it('publishes MCP discovery and an RFC 9727 API catalog when enabled', () => {
    const config = resolveConfig({
      site: {
        title: 'Acme Docs',
        baseUrl: 'https://docs.example.com',
      },
      ai: { mcp: { enabled: true, route: '/mcp' } },
    })
    expect(JSON.parse(makeMcpDiscovery(config)!)).toMatchObject({
      servers: [
        {
          name: 'Acme Docs',
          transport: 'streamable-http',
          url: 'https://docs.example.com/mcp',
        },
      ],
    })
    expect(JSON.parse(makeMcpServerCard(config)!)).toMatchObject({
      name: 'com.example.docs/acme-docs',
      transport: 'streamable-http',
      tools: [
        { name: 'search_docs' },
        { name: 'get_page' },
        { name: 'list_sections' },
        { name: 'get_site_info' },
      ],
    })
    expect(JSON.parse(makeApiCatalog(config)!)).toMatchObject({
      linkset: [{ anchor: 'https://docs.example.com/mcp' }],
    })
    expect(makeHomeLinkHeader(config)).toContain('rel="api-catalog"')
  })
})
