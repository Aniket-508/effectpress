# Effectpress MDX

Compile Markdown and deterministic MDX into typed, serializable Effectpress documents.

## Installation

```bash
pnpm add effectpress-mdx effect
```

## Usage

```ts
import { compile } from 'effectpress-mdx'

const page = await compile('# Hello')
```

The compiler includes frontmatter, GFM, directives, math, Shiki highlighting, typed islands, reusable includes, and document plugins.

Use `documentToMarkdown` to publish an agent-friendly representation. It
downlevels built-in tabs, steps, accordions, type tables, media, visibility,
and tree components, and accepts serializers for custom MDX components.

```ts
import { documentToMarkdown } from 'effectpress-mdx'

const markdown = documentToMarkdown(page.document, {
  frontmatter: page.frontmatter,
  components: {
    Status: ({ children }) => `**Status:** ${children}`,
  },
})
```

## Documentation

[Read the Effectpress documentation](https://effectpress.vercel.app/en/docs/mdx).

## License

[MIT](https://github.com/Aniket-508/effectpress/blob/main/LICENSE)
