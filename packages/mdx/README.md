# Foldocs MDX

Compile Markdown and deterministic MDX into typed, serializable Foldocs documents.

## Installation

```bash
pnpm add foldocs-mdx effect
```

## Usage

```ts
import { compile } from 'foldocs-mdx'

const page = await compile('# Hello')
```

The compiler includes frontmatter, GFM, directives, math, Shiki highlighting, typed islands, reusable includes, and document plugins.

Use `documentToMarkdown` to publish an agent-friendly representation. It
downlevels built-in tabs, steps, accordions, type tables, media, visibility,
and tree components, and accepts serializers for custom MDX components.

```ts
import { documentToMarkdown } from 'foldocs-mdx'

const markdown = documentToMarkdown(page.document, {
  frontmatter: page.frontmatter,
  components: {
    Status: ({ children }) => `**Status:** ${children}`,
  },
})
```

## Documentation

[Read the Foldocs documentation](https://foldocs.vercel.app/en/docs/mdx).

## License

[MIT](https://github.com/tarkaworks/foldocs/blob/main/LICENSE)
