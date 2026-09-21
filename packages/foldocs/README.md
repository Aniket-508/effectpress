# Foldocs

The beautiful and flexible Foldkit documentation framework, powered by Effect.

## Installation

```bash
pnpm add foldocs foldkit effect
```

## Usage

```ts
import { defineConfig } from 'foldocs'

export default defineConfig({
  site: { title: 'My docs', baseUrl: 'https://docs.example.com' },
  content: { dir: 'content/docs' },
  ai: { webmcp: true },
})
```

For a complete application, start with `pnpm create foldocs@latest`.
Foldocs publishes Markdown mirrors, LLM indexes, agent discovery metadata, and
Content-Signal policy by default; Agent Skills, Web Bot Auth, and Ask AI remain
opt-in.

Every document also includes a compact title action menu, browser PDF and EPUB
exports, adjacent-page icon navigation, and a local feedback block. Configure
`feedback.endpoint` to store ratings or set `feedback: false` to hide it.

## Documentation

[Read the Foldocs documentation](https://foldocs.vercel.app/en/docs).

## License

[MIT](https://github.com/tarkaworks/foldocs/blob/main/LICENSE)
