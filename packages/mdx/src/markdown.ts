import type {
  Block,
  BlockComponent,
  Document,
  Inline,
  InlineComponent,
  TableRow,
} from './ast.js'

export interface MarkdownSerializeOptions {
  /** Production origin used to make root-relative links agent-friendly. */
  readonly baseUrl?: string
  /** Page URL prepended to `#fragment` links when pages are concatenated. */
  readonly fragmentBase?: string | undefined
  /**
   * Renders a component that has no Markdown children, so output produced by
   * its view is exported too. Return `undefined` when no view is available.
   */
  readonly renderComponent?: (
    component: BlockComponent | InlineComponent,
  ) => string | undefined
  /** Custom MDX component serializers for agent-facing Markdown. */
  readonly components?: Readonly<
    Record<
      string,
      (input: {
        readonly attributes: Readonly<Record<string, string>>
        readonly children: string
        readonly frontmatter: Readonly<Record<string, unknown>>
      }) => string | null
    >
  >
  readonly frontmatter?: Readonly<Record<string, unknown>>
}

const renderChildless = (
  component: BlockComponent | InlineComponent,
  options: MarkdownSerializeOptions,
): string => {
  const rendered = options.renderComponent?.(component)?.trim()
  if (rendered !== undefined && rendered.length > 0) return rendered
  const { title, label, value, caption } = component.attributes
  const name = title ?? label ?? caption
  if (name !== undefined && value !== undefined) return `${name}: ${value}`
  const fallback = name ?? value
  if (fallback !== undefined) return fallback
  if (rendered !== undefined) return ''
  // A comment opening a paragraph would turn its whole line into raw HTML.
  return component._tag === 'InlineComponent'
    ? `\`<${component.name} />\``
    : `<!-- ${component.name}: no static content available for Markdown export -->`
}

const resolveUrl = (
  value: string,
  { baseUrl, fragmentBase }: MarkdownSerializeOptions,
): string => {
  if (fragmentBase !== undefined && value.startsWith('#'))
    return `${fragmentBase}${value}`
  if (baseUrl === undefined || !value.startsWith('/')) return value
  return new URL(
    value.replace(/^\//u, ''),
    `${baseUrl.replace(/\/+$/u, '')}/`,
  ).toString()
}

const inlineCode = (value: string): string => {
  const fence = value.includes('`') ? '``' : '`'
  const padding = /^\s|\s$/u.test(value) ? ' ' : ''
  return `${fence}${padding}${value}${padding}${fence}`
}

const renderInline = (
  inline: Inline,
  options: MarkdownSerializeOptions,
): string => {
  switch (inline._tag) {
    case 'Text':
      return inline.value
    case 'InlineCode':
      return inlineCode(inline.value)
    case 'InlineMath':
      return `$${inline.value}$`
    case 'HardBreak':
      return '  \n'
    case 'Emphasis':
      return `_${renderInlines(inline.content, options)}_`
    case 'Strong':
      return `**${renderInlines(inline.content, options)}**`
    case 'Strikethrough':
      return `~~${renderInlines(inline.content, options)}~~`
    case 'Link': {
      const title =
        inline.title === undefined
          ? ''
          : ` \"${inline.title.replaceAll('"', '\\"')}\"`
      return `[${renderInlines(inline.content, options)}](${resolveUrl(inline.url, options)}${title})`
    }
    case 'Image': {
      const title =
        inline.title === undefined
          ? ''
          : ` \"${inline.title.replaceAll('"', '\\"')}\"`
      return `![${inline.alt}](${resolveUrl(inline.url, options)}${title})`
    }
    case 'InlineComponent': {
      const content = renderInlines(inline.content, options)
      const custom = options.components?.[inline.name]?.({
        attributes: inline.attributes,
        children: content,
        frontmatter: options.frontmatter ?? {},
      })
      if (custom !== undefined && custom !== null) return custom
      if (inline.name === 'Visibility') {
        const audience = inline.attributes.for ?? 'web'
        return ['agent', 'agents', 'ai', 'llm', 'all'].includes(audience)
          ? content
          : ''
      }
      return content.length > 0 ? content : renderChildless(inline, options)
    }
  }
}

const renderInlines = (
  content: ReadonlyArray<Inline>,
  options: MarkdownSerializeOptions,
): string => content.map(inline => renderInline(inline, options)).join('')

const indent = (value: string, prefix: string): string =>
  value
    .split('\n')
    .map(line => (line.length === 0 ? line : `${prefix}${line}`))
    .join('\n')

/** Blank lines keep their marker, since an unquoted one would end the quote. */
const quote = (value: string): string =>
  value
    .split('\n')
    .map(line => (line.length === 0 ? '>' : `> ${line}`))
    .join('\n')

const tableRow = (row: TableRow, options: MarkdownSerializeOptions): string =>
  `| ${row.cells
    .map(cell =>
      renderInlines(cell.content, options)
        .replaceAll('|', '\\|')
        .replaceAll('\n', ' '),
    )
    .join(' | ')} |`

const renderFileTree = (
  component: BlockComponent,
  options: MarkdownSerializeOptions,
): string => {
  if (component.name === 'File') {
    const notes = renderBlocks(component.blocks, options)
    return `- ${inlineCode(component.attributes.name ?? 'File')}${
      notes.length === 0 ? '' : `\n\n${indent(notes, '  ')}`
    }`
  }
  const entries = component.blocks
    .map(block => renderBlock(block, options).trim())
    .filter(value => value.length > 0)
    .join('\n')
  if (component.name === 'Files') return entries
  const folder = `- ${inlineCode(`${component.attributes.name ?? 'Folder'}/`)}`
  return entries.length === 0 ? folder : `${folder}\n${indent(entries, '  ')}`
}

const renderComponent = (
  component: BlockComponent,
  options: MarkdownSerializeOptions,
): string => {
  if (['Files', 'Folder', 'File'].includes(component.name))
    return renderFileTree(component, options)

  const body = renderBlocks(component.blocks, options)
  const title = component.attributes.title
  const custom = options.components?.[component.name]?.({
    attributes: component.attributes,
    children: body,
    frontmatter: options.frontmatter ?? {},
  })
  if (custom !== undefined && custom !== null) return custom

  if (component.name === 'Callout' || component.name === 'Note') {
    const kind = (component.attributes.type ?? 'NOTE').toUpperCase()
    const header = `> [!${kind}]${title === undefined ? '' : ` ${title}`}`
    return body.length === 0 ? header : `${header}\n${quote(body)}`
  }

  if (component.name === 'Card' && title !== undefined) {
    const href = component.attributes.href
    const heading =
      href === undefined
        ? `### ${title}`
        : `### [${title}](${resolveUrl(href, options)})`
    return body.length === 0 ? heading : `${heading}\n\n${body}`
  }

  if (component.name === 'Steps') {
    return component.blocks
      .flatMap(block =>
        block._tag === 'BlockComponent' && block.name === 'Step'
          ? [renderBlocks(block.blocks, options)]
          : [],
      )
      .map((step, index) => {
        const [first = '', ...rest] = step.split('\n')
        return `${String(index + 1)}. ${first}${
          rest.length === 0 ? '' : `\n${indent(rest.join('\n'), '   ')}`
        }`
      })
      .join('\n')
  }

  if (component.name === 'Tabs') {
    return component.blocks
      .flatMap(block =>
        block._tag === 'BlockComponent' && block.name === 'Tab'
          ? [
              {
                title:
                  block.attributes.title ?? block.attributes.value ?? 'Tab',
                body: renderBlocks(block.blocks, options),
              },
            ]
          : [],
      )
      .map(
        tab =>
          `**${tab.title}**${tab.body.length === 0 ? '' : `\n\n${tab.body}`}`,
      )
      .join('\n\n')
  }

  if (component.name === 'Accordion') {
    const items = component.blocks.flatMap(block =>
      block._tag === 'BlockComponent' && block.name === 'AccordionItem'
        ? [renderComponent(block, options)]
        : [],
    )
    if (items.length > 0) return items.join('\n\n')
  }

  if (component.name === 'YouTube') {
    const id = component.attributes.id
    const href =
      id === undefined
        ? component.attributes.url
        : `https://www.youtube.com/watch?v=${encodeURIComponent(id)}`
    const label = component.attributes.caption ?? title ?? 'YouTube video'
    return href === undefined ? label : `[${label}](${href})`
  }

  if (component.name === 'TypeTable') {
    const rows = component.blocks.flatMap(block =>
      block._tag === 'BlockComponent' && block.name === 'TypeTableItem'
        ? [
            [
              block.attributes.name ?? block.attributes.property ?? '',
              block.attributes.type ?? '',
              block.attributes.default ?? '—',
              block.attributes.description ??
                renderBlocks(block.blocks, options).replaceAll('\n', ' '),
            ],
          ]
        : [],
    )
    if (rows.length > 0)
      return [
        '| Property | Type | Default | Description |',
        '| --- | --- | --- | --- |',
        ...rows.map(
          row =>
            `| ${row.map(value => value.replaceAll('|', '\\|')).join(' | ')} |`,
        ),
      ].join('\n')
  }

  if (component.name === 'Visibility') {
    const audience = component.attributes.for ?? 'web'
    return ['agent', 'agents', 'ai', 'llm', 'all'].includes(audience)
      ? body
      : ''
  }

  if (component.name === 'Icon')
    return (
      component.attributes.label ??
      component.attributes.name ??
      component.attributes.icon ??
      ''
    )

  if (
    component.name === 'TreeFile' ||
    component.name === 'File' ||
    component.name === 'ColorItem' ||
    component.name === 'ColorSwatch'
  )
    return (
      component.attributes.name ??
      component.attributes.label ??
      component.attributes.color ??
      body
    )

  if (component.name === 'MdxModule') return ''

  if (body.length > 0)
    return title === undefined ? body : `**${title}**\n\n${body}`
  return renderChildless(component, options)
}

const renderBlock = (
  block: Block,
  options: MarkdownSerializeOptions,
): string => {
  switch (block._tag) {
    case 'Heading':
      return `${'#'.repeat(Math.max(1, Math.min(6, block.level)))} ${renderInlines(block.content, options)}`
    case 'Paragraph':
      return renderInlines(block.content, options)
    case 'CodeBlock': {
      const longestFence = Math.max(
        3,
        ...[...block.value.matchAll(/`+/gu)].map(([value]) => value.length + 1),
      )
      const fence = '`'.repeat(longestFence)
      const info = [block.language, block.meta].filter(Boolean).join(' ')
      return `${fence}${info}\n${block.value.replace(/\n+$/u, '')}\n${fence}`
    }
    case 'MathBlock':
      return `$$\n${block.value}\n$$`
    case 'Mermaid':
      return `\`\`\`mermaid\n${block.value.replace(/\n+$/u, '')}\n\`\`\``
    case 'PackageInstall': {
      const longestFence = Math.max(
        3,
        ...[...block.source.matchAll(/`+/gu)].map(
          ([value]) => value.length + 1,
        ),
      )
      const fence = '`'.repeat(longestFence)
      const info = [block.sourceLanguage, block.meta].filter(Boolean).join(' ')
      return `${fence}${info}\n${block.source.replace(/\n+$/u, '')}\n${fence}`
    }
    case 'List':
      return block.items
        .map((item, index) => {
          const marker = block.ordered
            ? `${(block.start ?? 1) + index}. `
            : '- '
          const check =
            item.checked === undefined ? '' : `[${item.checked ? 'x' : ' '}] `
          const body = renderBlocks(item.blocks, options)
          const lines = body.split('\n')
          const first = lines[0] ?? ''
          const rest = lines
            .slice(1)
            .map(line =>
              line.length === 0 ? line : `${' '.repeat(marker.length)}${line}`,
            )
          return `${marker}${check}${first}${rest.length === 0 ? '' : `\n${rest.join('\n')}`}`
        })
        .join('\n')
    case 'Blockquote':
      return quote(renderBlocks(block.blocks, options))
    case 'ThematicBreak':
      return '---'
    case 'Table': {
      const alignment = block.alignments.map(value => {
        switch (value) {
          case 'left':
            return ':---'
          case 'center':
            return ':---:'
          case 'right':
            return '---:'
          default:
            return '---'
        }
      })
      return [
        tableRow(block.header, options),
        `| ${alignment.join(' | ')} |`,
        ...block.rows.map(row => tableRow(row, options)),
      ].join('\n')
    }
    case 'BlockComponent':
      return renderComponent(block, options)
  }
}

const renderBlocks = (
  blocks: ReadonlyArray<Block>,
  options: MarkdownSerializeOptions,
): string =>
  blocks
    .map(block => renderBlock(block, options).trim())
    .filter(value => value.length > 0)
    .join('\n\n')

/** Serializes Effectpress' deterministic MDX AST into portable Markdown. */
export const documentToMarkdown = (
  document: Document,
  options: MarkdownSerializeOptions = {},
): string => `${renderBlocks(document.blocks, options).trim()}\n`
