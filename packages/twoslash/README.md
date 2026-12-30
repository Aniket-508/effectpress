# Effectpress Twoslash

TypeScript Twoslash-powered Shiki highlighting for Effectpress code blocks.

## Installation

```bash
pnpm add -D @effectpress/twoslash
```

## Usage

```ts
import { createTwoslashHighlighter } from '@effectpress/twoslash'
import { effectpress } from '@effectpress/vite'

effectpress({ highlightCode: createTwoslashHighlighter() })
```

Import `@effectpress/twoslash/twoslash.css` when using the renderer outside the default Effectpress styles.

## Documentation

[Read the Effectpress documentation](https://effectpress.vercel.app/en/docs/markdown/twoslash).

## License

[MIT](https://github.com/Aniket-508/effectpress/blob/main/LICENSE)
