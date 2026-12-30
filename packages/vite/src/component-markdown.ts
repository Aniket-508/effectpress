import type {
  Block,
  BlockComponent,
  CompiledPage,
  InlineComponent,
} from 'effectpress-mdx'
import {
  type MarkdownIslands,
  type MdxComponents,
  renderMarkdown,
} from 'effectpress-ui'
import { inertHtml } from 'foldkit/html'
import rehypeParse from 'rehype-parse'
import rehypeRemark from 'rehype-remark'
import remarkGfm from 'remark-gfm'
import remarkStringify from 'remark-stringify'
import { unified } from 'unified'

import { serializeHtml } from './prerender.js'

export interface ComponentViews {
  readonly components?: MdxComponents | undefined
  readonly islands?: MarkdownIslands | undefined
}

interface HtmlNode {
  type: string
  value?: string
  tagName?: string
  properties?: Record<string, unknown>
  children?: Array<HtmlNode>
}

/** Views set a textarea's text through `value`, which HTML parsers ignore. */
const textareasToCode = (node: HtmlNode): void => {
  const value = node.properties?.value
  if (node.tagName === 'textarea' && typeof value === 'string') {
    node.tagName = 'pre'
    node.properties = {}
    node.children = [
      {
        type: 'element',
        tagName: 'code',
        properties: {},
        children: [{ type: 'text', value }],
      },
    ]
    return
  }
  node.children?.forEach(textareasToCode)
}

interface LinkBases {
  readonly baseUrl?: string | undefined
  readonly fragmentBase?: string | undefined
}

const absoluteLinks =
  (bases: LinkBases) =>
  (node: HtmlNode): void => {
    const { baseUrl, fragmentBase } = bases
    for (const name of ['href', 'src']) {
      const value = node.properties?.[name]
      if (typeof value !== 'string') continue
      if (fragmentBase !== undefined && value.startsWith('#'))
        node.properties![name] = `${fragmentBase}${value}`
      else if (baseUrl !== undefined && /^\/(?!\/)/u.test(value))
        node.properties![name] = `${baseUrl.replace(/\/+$/u, '')}${value}`
    }
    node.children?.forEach(absoluteLinks(bases))
  }

const htmlToMarkdown = unified()
  .use(rehypeParse, { fragment: true })
  .use(() => (tree, file) => {
    textareasToCode(tree as HtmlNode)
    absoluteLinks(file.data as LinkBases)(tree as HtmlNode)
  })
  .use(rehypeRemark)
  .use(remarkGfm)
  .use(remarkStringify, {
    bullet: '-',
    rule: '-',
    handlers: {
      // Underscores inside a word never open emphasis in GFM.
      text: (node: { readonly value: string }, _parent, state, info) =>
        state
          .safe(node.value, info)
          .replace(/(?<=[\p{L}\p{N}])\\_(?=[\p{L}\p{N}])/gu, '_'),
    },
  })

/** Matches the per-name index the page view passes to each island. */
const islandOccurrences = (
  blocks: ReadonlyArray<Block>,
): ReadonlyMap<Block, number> => {
  const indexes = new Map<Block, number>()
  const counts = new Map<string, number>()
  const visit = (block: Block): void => {
    if (block._tag === 'List') {
      for (const item of block.items) item.blocks.forEach(visit)
    } else if (block._tag === 'Blockquote') {
      block.blocks.forEach(visit)
    } else if (block._tag === 'BlockComponent') {
      block.blocks.forEach(visit)
      const index = counts.get(block.name) ?? 0
      counts.set(block.name, index + 1)
      indexes.set(block, index)
    }
  }
  blocks.forEach(visit)
  return indexes
}

/** Exports what a childless component's view renders, converted to Markdown. */
export const componentMarkdownRenderer = (
  page: CompiledPage,
  { components, islands }: ComponentViews,
  bases: LinkBases = {},
): ((component: BlockComponent | InlineComponent) => string | undefined) => {
  const occurrences = islandOccurrences(page.document.blocks)
  return component => {
    const block: Block =
      component._tag === 'BlockComponent'
        ? component
        : { _tag: 'Paragraph', content: [component] }
    const island = islands?.[component.name]
    const html = serializeHtml(
      renderMarkdown(
        { blocks: [block] },
        {
          toc: page.toc,
          ...(components === undefined ? {} : { components }),
          ...(island === undefined
            ? {}
            : {
                islands: {
                  [component.name]: (attributes, content) =>
                    island(attributes, content, occurrences.get(block) ?? 0),
                },
              }),
        },
        inertHtml,
      ),
    )
    const markdown = String(
      htmlToMarkdown.processSync({ value: html, data: { ...bases } }),
    ).trim()
    // Only a registered view can be empty on purpose.
    const registered =
      island !== undefined ||
      (component._tag === 'BlockComponent'
        ? components?.block?.[component.name]
        : components?.inline?.[component.name]) !== undefined
    return markdown.length > 0 || registered ? markdown : undefined
  }
}
