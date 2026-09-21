# Foldocs Core

Typed configuration, navigation, manifests, sources, internationalization, and SEO for Foldocs.

## Installation

```bash
pnpm add foldocs-core effect
```

## Usage

```ts
import { defineConfig } from 'foldocs-core'

export default defineConfig({
  site: { title: 'My docs', baseUrl: 'https://docs.example.com' },
  content: { dir: 'content/docs' },
  seo: {
    contentSignals: { aiTrain: false },
  },
  redirects: [{ from: '/old', to: '/docs/new' }],
})
```

Configuration covers agent-readable outputs, WebMCP, MCP discovery, Agent
Skills, Web Bot Auth, redirects, SEO, locales, content sources, and UI layout.
Page feedback is visible by default; configure `feedback.endpoint` for
submission or use `feedback: false` to opt out.

## Documentation

[Read the Foldocs documentation](https://foldocs.vercel.app/en/docs/core).

## License

[MIT](https://github.com/tarkaworks/foldocs/blob/main/LICENSE)
