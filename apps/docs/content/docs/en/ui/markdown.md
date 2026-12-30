---
title: Markdown rendering
description: Render Effectpress AST nodes with Foldkit Markdown views and project components.
---

# Markdown rendering

`renderMarkdown` accepts Effectpress' deterministic document AST and a Foldkit HTML
builder. Standard text, emphasis, lists, and blockquotes reuse official
`@foldkit/markdown` views; Effectpress enriches code blocks, tables, headings, page
links, and documentation components.

## Options

`MarkdownViewOptions` supports typed Foldkit islands, custom inline and block
components, and copy-code messages. Unknown components render a safe semantic
fallback instead of evaluating arbitrary JavaScript.

```ts
import type { MdxComponents } from 'effectpress-ui'
import { inertHtml as h } from 'foldkit/html'

export const components: MdxComponents = {
  inline: {
    ProductName: (_component, content) => h.strong([], content),
  },
}
```

## Agent output

The same AST is serialized by `effectpress-mdx` for `.md` routes and LLM corpus
files, keeping browser content and agent-readable content aligned.

## Default components

Callouts, cards, steps, tabs, accordions, file trees, badges, headings, code
blocks, and tables have built-in Foldkit renderers and theme-aware CSS.
