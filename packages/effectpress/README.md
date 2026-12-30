# Effectpress

The beautiful and flexible Foldkit documentation framework, powered by Effect.

Effectpress runs on Foldkit 0.x and does not support Effect UI yet. See
[Foldkit and Effect UI](https://effectpress.vercel.app/en/docs/effect-ui).

## Installation

```bash
pnpm add effectpress foldkit effect
```

## Usage

```ts
import { defineConfig } from 'effectpress'

export default defineConfig({
  site: { title: 'My docs', baseUrl: 'https://docs.example.com' },
  content: { dir: 'content/docs' },
  ai: { webmcp: true },
})
```

For a complete application, start with `pnpm create effectpress@latest`.
Effectpress publishes Markdown mirrors, LLM indexes, agent discovery metadata, and
Content-Signal policy by default; Agent Skills, Web Bot Auth, and Ask AI remain
opt-in.

Every document also includes a compact title action menu, browser PDF and EPUB
exports, adjacent-page icon navigation, and a local feedback block. Configure
`feedback.endpoint` to store ratings or set `feedback: false` to hide it.

## Documentation

[Read the Effectpress documentation](https://effectpress.vercel.app/en/docs).

## License

[MIT](https://github.com/Aniket-508/effectpress/blob/main/LICENSE)
