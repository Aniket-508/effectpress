import type { ResolvedEffectpressConfig } from 'effectpress-core'
import { createHash } from 'node:crypto'
import { promises as fs } from 'node:fs'
import path from 'node:path'
import { gzipSync } from 'node:zlib'

export const agentSkillsDirectory = '.well-known/agent-skills'
export const agentSkillsIndexPath = `${agentSkillsDirectory}/index.json`
export const signaturesDirectoryPath =
  '.well-known/http-message-signatures-directory'
export const signaturesDirectoryType =
  'application/http-message-signatures-directory+json'
export const mcpDiscoveryPath = '.well-known/mcp.json'
export const mcpServerCardPath = '.well-known/mcp/server-card.json'
export const apiCatalogPath = '.well-known/api-catalog'
export const apiCatalogType = 'application/linkset+json'

export interface AgentSkillArtifact {
  readonly content: Uint8Array
  readonly description: string
  readonly digest: string
  readonly name: string
  readonly path: string
  readonly type: 'archive' | 'skill-md'
}

export interface CollectedAgentSkills {
  readonly skills: ReadonlyArray<AgentSkillArtifact>
  readonly warnings: ReadonlyArray<string>
}

interface ArchiveEntry {
  readonly path: string
  readonly content: Uint8Array
  readonly executable: boolean
}

const sha256 = (content: Uint8Array): string =>
  `sha256:${createHash('sha256').update(content).digest('hex')}`

const writeOctal = (
  buffer: Buffer,
  offset: number,
  length: number,
  value: number,
) => {
  const encoded = value
    .toString(8)
    .padStart(length - 1, '0')
    .slice(-(length - 1))
  buffer.write(encoded, offset, length - 1, 'ascii')
  buffer[offset + length - 1] = 0
}

const tarHeader = (entry: ArchiveEntry): Buffer => {
  if (Buffer.byteLength(entry.path) > 100)
    throw new TypeError(`Agent Skill archive path is too long: ${entry.path}`)
  const header = Buffer.alloc(512)
  header.write(entry.path, 0, 100, 'utf8')
  writeOctal(header, 100, 8, entry.executable ? 0o755 : 0o644)
  writeOctal(header, 108, 8, 0)
  writeOctal(header, 116, 8, 0)
  writeOctal(header, 124, 12, entry.content.byteLength)
  writeOctal(header, 136, 12, 0)
  header.fill(0x20, 148, 156)
  header[156] = '0'.charCodeAt(0)
  header.write('ustar\0', 257, 6, 'ascii')
  header.write('00', 263, 2, 'ascii')
  header.write('effectpress', 265, 7, 'ascii')
  header.write('effectpress', 297, 7, 'ascii')
  const checksum = header.reduce((sum, byte) => sum + byte, 0)
  const checksumText = checksum.toString(8).padStart(6, '0').slice(-6)
  header.write(checksumText, 148, 6, 'ascii')
  header[154] = 0
  header[155] = 0x20
  return header
}

const createTarGz = (entries: ReadonlyArray<ArchiveEntry>): Uint8Array => {
  const chunks: Buffer[] = []
  for (const entry of entries) {
    chunks.push(tarHeader(entry), Buffer.from(entry.content))
    const remainder = entry.content.byteLength % 512
    if (remainder !== 0) chunks.push(Buffer.alloc(512 - remainder))
  }
  chunks.push(Buffer.alloc(1024))
  return gzipSync(Buffer.concat(chunks), { level: 9 })
}

const collectArchiveEntries = async (
  directory: string,
  prefix = '',
): Promise<ReadonlyArray<ArchiveEntry>> => {
  const entries = await fs.readdir(directory, { withFileTypes: true })
  const collected: ArchiveEntry[] = []
  for (const entry of entries.sort((left, right) =>
    left.name.localeCompare(right.name),
  )) {
    if (entry.name.startsWith('.')) continue
    const file = path.join(directory, entry.name)
    const relative =
      prefix.length === 0 ? entry.name : `${prefix}/${entry.name}`
    if (entry.isDirectory()) {
      collected.push(...(await collectArchiveEntries(file, relative)))
    } else if (entry.isFile()) {
      const [content, stats] = await Promise.all([
        fs.readFile(file),
        fs.stat(file),
      ])
      collected.push({
        path: relative,
        content,
        executable: (stats.mode & 0o100) !== 0,
      })
    }
  }
  return collected
}

const unquote = (value: string): string => {
  const trimmed = value.trim()
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  )
    return trimmed.slice(1, -1)
  return trimmed
}

const skillMetadata = (
  source: string,
): { readonly name: string; readonly description: string } | undefined => {
  const frontmatter = source.match(/^---\s*\n([\s\S]*?)\n---(?:\s*\n|$)/u)?.[1]
  if (frontmatter === undefined) return undefined
  const lines = frontmatter.split('\n')
  const values: Record<string, string> = {}
  for (let index = 0; index < lines.length; index++) {
    const match = lines[index]?.match(/^([a-zA-Z][\w-]*):\s*(.*)$/u)
    if (match?.[1] === undefined || match[2] === undefined) continue
    const key = match[1]
    const value = match[2]
    if (/^[>|][+-]?$/u.test(value)) {
      const continuation: string[] = []
      while (/^\s+/u.test(lines[index + 1] ?? '')) {
        continuation.push((lines[index + 1] ?? '').trim())
        index++
      }
      values[key] = value.startsWith('>')
        ? continuation.join(' ').trim()
        : continuation.join('\n').trim()
    } else values[key] = unquote(value)
  }
  const name = values.name
  const description = values.description
  return name === undefined || description === undefined
    ? undefined
    : { name, description }
}

export const collectAgentSkills = async (
  directory: string,
): Promise<CollectedAgentSkills> => {
  const skills: AgentSkillArtifact[] = []
  const warnings: string[] = []
  const directories = await fs
    .readdir(directory, { withFileTypes: true })
    .catch(error => {
      if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
        warnings.push(
          `Agent Skills directory ${directory} does not exist; no skills published.`,
        )
        return []
      }
      throw error
    })
  for (const item of directories.sort((left, right) =>
    left.name.localeCompare(right.name),
  )) {
    if (!item.isDirectory() || item.name.startsWith('.')) continue
    const entries = await collectArchiveEntries(path.join(directory, item.name))
    const skill = entries.find(entry => entry.path === 'SKILL.md')
    if (skill === undefined) continue
    const metadata = skillMetadata(new TextDecoder().decode(skill.content))
    if (metadata === undefined) {
      warnings.push(
        `Agent Skill ${item.name} is missing name or description frontmatter; skipped.`,
      )
      continue
    }
    if (
      !/^[a-z0-9]+(?:-[a-z0-9]+)*$/u.test(metadata.name) ||
      metadata.name.length > 64
    ) {
      warnings.push(
        `Agent Skill ${item.name} has invalid name ${metadata.name}; skipped.`,
      )
      continue
    }
    const single = entries.length === 1
    const content = single ? skill.content : createTarGz(entries)
    skills.push({
      content,
      description: metadata.description.slice(0, 1024),
      digest: sha256(content),
      name: metadata.name,
      path: single ? `${metadata.name}/SKILL.md` : `${metadata.name}.tar.gz`,
      type: single ? 'skill-md' : 'archive',
    })
  }
  return { skills, warnings }
}

export const makeAgentSkillsIndex = (
  skills: ReadonlyArray<AgentSkillArtifact>,
): string =>
  `${JSON.stringify(
    {
      $schema: 'https://schemas.agentskills.io/discovery/0.2.0/schema.json',
      skills: skills.map(skill => ({
        name: skill.name,
        description: skill.description,
        digest: skill.digest,
        type: skill.type,
        url: `/${agentSkillsDirectory}/${skill.path}`,
      })),
    },
    null,
    2,
  )}\n`

export const makeSignaturesDirectory = (
  config: ResolvedEffectpressConfig,
): string | undefined =>
  config.ai.webBotAuth.keys.length === 0
    ? undefined
    : `${JSON.stringify({ keys: config.ai.webBotAuth.keys }, null, 2)}\n`

const mcpUrl = (config: ResolvedEffectpressConfig): string =>
  absolute(config, config.ai.mcp.route)

const mcpTools = [
  ['list_pages', 'List all documentation pages with titles and URLs.'],
  ['get_page', 'Get a documentation page as Markdown.'],
  ['search_pages', 'Search page titles and descriptions.'],
  ['get_navigation', 'Get the documentation navigation structure.'],
  ['get_site_info', 'Get site metadata and available tools.'],
] as const

export const makeMcpDiscovery = (
  config: ResolvedEffectpressConfig,
): string | undefined =>
  config.ai.mcp.enabled
    ? `${JSON.stringify(
        {
          servers: [
            {
              name: config.ai.mcp.name,
              transport: 'streamable-http',
              url: mcpUrl(config),
            },
          ],
        },
        null,
        2,
      )}\n`
    : undefined

const mcpCardName = (config: ResolvedEffectpressConfig): string => {
  let namespace = 'localhost'
  if (config.site.baseUrl !== undefined) {
    try {
      namespace = new URL(config.site.baseUrl).hostname
        .split('.')
        .reverse()
        .join('.')
    } catch {
      // Keep the honest local namespace for a non-URL development value.
    }
  }
  const name = config.ai.mcp.name
    .toLowerCase()
    .replace(/[^a-z0-9]+/gu, '-')
    .replace(/^-+|-+$/gu, '')
  return `${namespace}/${name || 'docs'}`
}

const truncateCardText = (value: string): string =>
  value.length > 100 ? `${value.slice(0, 99)}…` : value

export const makeMcpServerCard = (
  config: ResolvedEffectpressConfig,
): string | undefined => {
  if (!config.ai.mcp.enabled) return undefined
  const url = mcpUrl(config)
  return `${JSON.stringify(
    {
      $schema:
        'https://static.modelcontextprotocol.io/schemas/v1/server-card.schema.json',
      capabilities: { tools: { listChanged: false } },
      description: truncateCardText(
        `Model Context Protocol server for the ${config.ai.mcp.name} documentation.`,
      ),
      name: mcpCardName(config),
      ...(url.startsWith('http')
        ? { remotes: [{ type: 'streamable-http', url }] }
        : {}),
      serverInfo: { name: config.ai.mcp.name, version: '0.1.0' },
      title: truncateCardText(config.ai.mcp.name),
      tools: mcpTools.map(([name, description]) => ({
        name,
        description,
        annotations: { readOnlyHint: true, openWorldHint: false },
      })),
      transport: 'streamable-http',
      transports: [{ endpoint: url, type: 'streamable-http' }],
      url,
      version: '0.1.0',
      ...(config.site.baseUrl === undefined
        ? {}
        : { websiteUrl: config.site.baseUrl.replace(/\/+$/u, '') }),
    },
    null,
    2,
  )}\n`
}

export const makeApiCatalog = (
  config: ResolvedEffectpressConfig,
): string | undefined =>
  config.ai.mcp.enabled
    ? `${JSON.stringify(
        {
          linkset: [
            {
              anchor: mcpUrl(config),
              'service-desc': [
                {
                  href: absolute(config, `/${mcpDiscoveryPath}`),
                  type: 'application/json',
                },
              ],
              'service-doc': [
                { href: absolute(config, '/'), type: 'text/html' },
              ],
            },
          ],
        },
        null,
        2,
      )}\n`
    : undefined

const absolute = (config: ResolvedEffectpressConfig, value: string): string =>
  config.site.baseUrl === undefined
    ? value
    : `${config.site.baseUrl.replace(/\/+$/u, '')}/${value.replace(/^\/+/, '')}`

export interface AgentManifestPage {
  readonly title: string
  readonly description?: string
  readonly url: string
  readonly lastModified?: string
}

export const makeAgentReadability = (
  config: ResolvedEffectpressConfig,
  pages: ReadonlyArray<AgentManifestPage>,
  searchIndexUrls: Readonly<Record<string, string>> = {},
): string => {
  const artifacts: Record<string, unknown> = {
    markdown: { pattern: absolute(config, '/{route}.md') },
  }
  if (config.llms) {
    artifacts.llmsTxt = absolute(config, '/llms.txt')
    artifacts.llmsFullTxt = absolute(config, '/llms-full.txt')
  }
  if (config.search.staticIndex && Object.keys(searchIndexUrls).length > 0)
    artifacts.searchIndex = Object.fromEntries(
      Object.entries(searchIndexUrls).map(([locale, url]) => [
        locale,
        absolute(config, url),
      ]),
    )
  if (config.sitemap && config.site.baseUrl !== undefined)
    artifacts.sitemap = absolute(config, '/sitemap.xml')
  if (config.rss.enabled && config.site.baseUrl !== undefined)
    artifacts.feeds = config.i18n.locales.map(({ locale }) =>
      absolute(
        config,
        `/${config.i18n.enabled && locale !== config.i18n.defaultLocale ? `${locale}/` : ''}${config.rss.path}`,
      ),
    )
  if (config.ai.skills !== undefined)
    artifacts.agentSkills = absolute(config, `/${agentSkillsIndexPath}`)
  if (config.ai.webBotAuth.keys.length > 0)
    artifacts.httpMessageSignaturesDirectory = absolute(
      config,
      `/${signaturesDirectoryPath}`,
    )
  if (config.ai.mcp.enabled)
    artifacts.mcp = {
      url: absolute(config, config.ai.mcp.route),
      discovery: absolute(config, `/${mcpDiscoveryPath}`),
      name: config.ai.mcp.name,
    }
  if (config.ai.enabled) artifacts.askApi = absolute(config, config.ai.endpoint)

  const contentUsage =
    config.seo.contentSignals === false
      ? undefined
      : {
          search: config.seo.contentSignals.search,
          'ai-input': config.seo.contentSignals.aiInput,
          'ai-train': config.seo.contentSignals.aiTrain,
        }
  const resolvedPages = pages.map(page => ({
    ...page,
    url: absolute(config, page.url),
  }))
  return `${JSON.stringify(
    {
      name: config.site.title,
      description: config.site.description,
      site: config.site.baseUrl ?? null,
      url: config.site.baseUrl ?? '',
      generator: 'effectpress',
      ...(config.site.githubUrl === undefined
        ? {}
        : { repository: config.site.githubUrl }),
      artifacts,
      ...(contentUsage === undefined ? {} : { contentUsage }),
      pages: resolvedPages,
      docs: resolvedPages,
      navigation: resolvedPages.map(page => ({
        title: page.title,
        url: page.url,
      })),
      ...(config.ai.enabled ? { api: config.ai.endpoint } : {}),
      tools: [
        ...(config.ai.enabled
          ? [
              {
                name: 'ask_ai',
                description: 'Ask an AI assistant about the documentation.',
                endpoint: config.ai.endpoint,
              },
            ]
          : []),
      ],
    },
    null,
    2,
  )}\n`
}

export const makeHomeLinkHeader = (
  config: ResolvedEffectpressConfig,
): string => {
  const links: string[] = []
  if (config.agentManifest)
    links.push(
      '</agent-readability.json>; rel="describedby"; type="application/json"',
    )
  if (config.llms)
    links.push('</llms.txt>; rel="describedby"; type="text/plain"')
  if (config.markdown)
    links.push('</index.md>; rel="alternate"; type="text/markdown"')
  if (config.ai.mcp.enabled)
    links.push(
      `</${apiCatalogPath}>; rel="api-catalog"; type="${apiCatalogType}"`,
    )
  return links.join(', ')
}

export const markdownTokenCount = (value: string): number =>
  Math.max(1, Math.ceil(value.length / 4))

export const makeWebMcpScript = (options: {
  readonly searchIndex: string
  readonly llms: string
}): string => `(() => {
  const context = navigator.modelContext || document.modelContext;
  if (!context) return;
  const result = (text, isError = false) => ({ content: [{ type: 'text', text }], ...(isError ? { isError: true } : {}) });
  const tools = [
    {
      name: 'search_docs',
      description: 'Search this documentation site and return matching pages.',
      annotations: { readOnlyHint: true, openWorldHint: false },
      inputSchema: { type: 'object', properties: { query: { type: 'string' } }, required: ['query'] },
      execute: async ({ query }) => {
        if (typeof query !== 'string' || !query.trim()) return result('Provide a non-empty query.', true);
        try {
          const pages = await fetch(${JSON.stringify(options.searchIndex)}).then(response => response.json());
          const terms = query.toLocaleLowerCase().split(/\\s+/).filter(Boolean);
          const hits = pages.filter(page => terms.every(term => (String(page.title) + ' ' + String(page.description || '') + ' ' + String(page.content || '')).toLocaleLowerCase().includes(term))).slice(0, 10);
          return result(hits.length === 0 ? 'No results for "' + query + '".' : hits.map(hit => String(hit.title) + ' — ' + String(hit.url) + '\\n' + String(hit.description || '')).join('\\n\\n'));
        } catch { return result('Search is unavailable right now.', true); }
      },
    },
    {
      name: 'get_page',
      description: 'Fetch a documentation page as Markdown.',
      annotations: { readOnlyHint: true, openWorldHint: false },
      inputSchema: { type: 'object', properties: { route: { type: 'string' } }, required: ['route'] },
      execute: async ({ route }) => {
        if (typeof route !== 'string' || !route.startsWith('/')) return result('Pass a root-relative route.', true);
        const target = route === '/' ? '/index.md' : route.replace(/\\/+$/, '') + '.md';
        const response = await fetch(target).catch(() => null);
        return response?.ok ? result(await response.text()) : result('No Markdown found for ' + route + '.', true);
      },
    },
    {
      name: 'list_pages',
      description: 'List every documentation page from the llms.txt index.',
      annotations: { readOnlyHint: true, openWorldHint: false },
      inputSchema: { type: 'object', properties: {} },
      execute: async () => {
        const response = await fetch(${JSON.stringify(options.llms)}).catch(() => null);
        return response?.ok ? result(await response.text()) : result('The page index is unavailable.', true);
      },
    },
  ];
  if (typeof context.provideContext === 'function') context.provideContext({ tools });
  else if (typeof context.registerTool === 'function') tools.forEach(tool => context.registerTool(tool));
})();`
