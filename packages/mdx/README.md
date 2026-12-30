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

## Documentation

[Read the Effectpress documentation](https://effectpress.vercel.app/en/docs/mdx).

## License

[MIT](https://github.com/Aniket-508/effectpress/blob/main/LICENSE)
