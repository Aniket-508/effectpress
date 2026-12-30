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
  readonly properties?: Record<string, unknown>
  readonly children?: ReadonlyArray<HtmlNode>
}

const absoluteLinks =
  (baseUrl: string) =>
  (node: HtmlNode): void => {
    for (const name of ['href', 'src']) {
      const value = node.properties?.[name]
      if (typeof value === 'string' && /^\/(?!\/)/u.test(value))
        node.properties![name] = `${baseUrl.replace(/\/+$/u, '')}${value}`
    }
    node.children?.forEach(absoluteLinks(baseUrl))
  }

const htmlToMarkdown = unified()
  .use(rehypeParse, { fragment: true })
  .use(() => (tree, file) => {
    if (typeof file.data.baseUrl === 'string')
      absoluteLinks(file.data.baseUrl)(tree as HtmlNode)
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
  baseUrl?: string,
): ((component: BlockComponent | InlineComponent) => string) => {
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
    return String(
      htmlToMarkdown.processSync({ value: html, data: { baseUrl } }),
    ).trim()
  }
}
