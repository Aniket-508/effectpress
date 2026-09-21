# Foldocs Vite

Vite plugin for Foldocs content compilation, routes, SEO assets, search indices, and static output.

## Installation

```bash
pnpm add -D @foldocs/vite
```

## Usage

```ts
import { defineConfig } from 'vite'

import { foldocs } from '@foldocs/vite'

export default defineConfig({
  plugins: [
    foldocs({
      site: { title: 'My docs', baseUrl: 'https://docs.example.com' },
      ai: {
        skills: './skills',
        webmcp: true,
      },
    }),
  ],
})
```

The plugin emits Markdown mirrors, `llms.txt`, agent discovery metadata,
Content-Signal policy, optional Agent Skills and Web Bot Auth keys, search
indices, redirects, SEO assets, and deterministic static routes.

## Documentation

[Read the Foldocs documentation](https://foldocs.vercel.app/en/docs/mdx/vite).

## License

[MIT](https://github.com/tarkaworks/foldocs/blob/main/LICENSE)
