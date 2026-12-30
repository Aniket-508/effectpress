import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { Client } from '@modelcontextprotocol/sdk/client/index.js'
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js'
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js'

import { createEffectpressMcpServer, createMcpHandler } from '../src/index.js'

const manifest = {
  name: 'Effectpress',
  description: 'Docs site.',
  site: 'https://docs.example.com',
  artifacts: {
    searchIndex: {
      en: 'https://docs.example.com/en/search-index.json',
    },
  },
  pages: [{ title: 'Quick Start', url: '/en/docs' }],
  tools: [],
}

const searchIndex = [
  {
    id: 'en/docs.mdx',
    url: '/en/docs',
    title: 'Quick Start',
    type: 'page',
    pageId: 'en/docs.mdx',
    pageTitle: 'Quick Start',
    breadcrumbs: ['Framework'],
    description: 'Create a Effectpress application.',
    content:
      'Create a Effectpress application and start authoring documentation.',
    locale: 'en',
  },
  {
    id: 'en/docs/cli.mdx',
    url: '/en/docs/cli',
    title: 'CLI',
    type: 'page',
    pageId: 'en/docs/cli.mdx',
    pageTitle: 'CLI',
    breadcrumbs: ['CLI'],
    description: 'Command line interface.',
    content: 'Run effectpress commands from your terminal.',
    locale: 'en',
  },
]

const connectedClient = async () => {
  const server = createEffectpressMcpServer({
    baseUrl: 'https://docs.example.com',
  })
  const [clientTransport, serverTransport] =
    InMemoryTransport.createLinkedPair()
  const client = new Client({ name: 'test-client', version: '1.0.0' })
  await Promise.all([
    client.connect(clientTransport),
    server.connect(serverTransport),
  ])
  return client
}

describe('createEffectpressMcpServer', () => {
  beforeEach(() => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async (url: string) => {
        if (url.endsWith('/agent-readability.json'))
          return new Response(JSON.stringify(manifest), { status: 200 })
        if (url.endsWith('/en/search-index.json'))
          return new Response(JSON.stringify(searchIndex), { status: 200 })
        if (url === 'https://docs.example.com/en/docs.md')
          return new Response(
            '# Quick Start\n\nCreate a Effectpress application.',
            {
              status: 200,
            },
          )
        return new Response('Not found', { status: 404 })
      }),
    )
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('lists the expected tool surface', async () => {
    const client = await connectedClient()
    const { tools } = await client.listTools()
    expect(tools.map(tool => tool.name).toSorted()).toEqual([
      'get_page',
      'get_site_info',
      'list_sections',
      'search_docs',
    ])
  })

  it('ranks search_docs results using the published search index', async () => {
    const client = await connectedClient()
    const result = await client.callTool({
      name: 'search_docs',
      arguments: { query: 'effectpress application' },
    })
    const content = (result.content as Array<{ text: string }>)[0]?.text ?? ''
    const results = JSON.parse(content) as ReadonlyArray<{ url: string }>
    expect(results[0]?.url).toBe('/en/docs')
  })

  it('groups list_sections by top-level breadcrumb', async () => {
    const client = await connectedClient()
    const result = await client.callTool({
      name: 'list_sections',
      arguments: {},
    })
    const content = (result.content as Array<{ text: string }>)[0]?.text ?? ''
    const sections = JSON.parse(content) as ReadonlyArray<{
      section: string
      pages: ReadonlyArray<{ title: string; url: string }>
    }>
    expect(sections.map(section => section.section).toSorted()).toEqual([
      'CLI',
      'Framework',
    ])
  })

  it('fetches page content as markdown via get_page', async () => {
    const client = await connectedClient()
    const result = await client.callTool({
      name: 'get_page',
      arguments: { url: 'https://docs.example.com/en/docs' },
    })
    const content = (result.content as Array<{ text: string }>)[0]?.text ?? ''
    expect(content).toContain('# Quick Start')
  })

  it('reports site metadata via get_site_info', async () => {
    const client = await connectedClient()
    const result = await client.callTool({
      name: 'get_site_info',
      arguments: {},
    })
    const content = (result.content as Array<{ text: string }>)[0]?.text ?? ''
    expect(JSON.parse(content)).toMatchObject({
      name: 'Effectpress',
      url: 'https://docs.example.com',
      pageCount: 1,
    })
  })

  it('accepts the relative urls returned by search_docs in get_page', async () => {
    const client = await connectedClient()
    const result = await client.callTool({
      name: 'get_page',
      arguments: { url: '/en/docs#install' },
    })
    expect(JSON.stringify(result.content)).toContain('# Quick Start')
  })

  it('refuses to fetch pages from other origins', async () => {
    const client = await connectedClient()
    for (const url of ['http://169.254.169.254/latest', '//evil.example/x']) {
      const result = await client.callTool({
        name: 'get_page',
        arguments: { url },
      })
      expect(result.isError).toBe(true)
    }
    expect(fetch).not.toHaveBeenCalled()
  })

  it('retries after a failed manifest or index fetch', async () => {
    const healthy = vi.mocked(fetch).getMockImplementation()!
    const client = await connectedClient()
    const search = () =>
      client.callTool({ name: 'search_docs', arguments: { query: 'CLI' } })
    vi.mocked(fetch).mockImplementationOnce(
      async () => new Response('', { status: 503 }),
    )
    expect((await search()).isError).toBe(true)
    vi.mocked(fetch)
      .mockImplementationOnce(healthy)
      .mockImplementationOnce(async () => new Response('', { status: 503 }))
    expect((await search()).isError).toBe(true)
    expect((await search()).isError).toBeFalsy()
  })

  it('resolves root-relative index urls from sites without a baseUrl', async () => {
    vi.mocked(fetch).mockImplementationOnce(async () =>
      Response.json({
        ...manifest,
        artifacts: { searchIndex: { en: '/en/search-index.json' } },
      }),
    )
    const client = await connectedClient()
    await client.callTool({ name: 'list_sections', arguments: {} })
    expect(fetch).toHaveBeenLastCalledWith(
      'https://docs.example.com/en/search-index.json',
    )
  })
})

describe('createMcpHandler', () => {
  it('serves tools to a Streamable HTTP client', async () => {
    const handler = createMcpHandler({ baseUrl: 'https://docs.example.com' })
    const client = new Client({ name: 'test-client', version: '1.0.0' })
    await client.connect(
      new StreamableHTTPClientTransport(new URL('https://host.example/mcp'), {
        fetch: (url, init) => handler(new Request(url, init)),
      }) as Parameters<Client['connect']>[0],
    )
    const { tools } = await client.listTools()
    expect(tools).toHaveLength(4)
  })

  it('answers preflight and rejects other methods', async () => {
    const handler = createMcpHandler({
      baseUrl: 'https://docs.example.com',
      corsOrigin: '*',
    })
    const send = (method: string) =>
      handler(new Request('https://host.example/mcp', { method }))
    const preflight = await send('OPTIONS')
    expect(preflight.status).toBe(204)
    expect(preflight.headers.get('access-control-allow-origin')).toBe('*')
    expect((await send('GET')).status).toBe(405)
  })
})
