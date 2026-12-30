# Effectpress Vite

Vite plugin for Effectpress content compilation, routes, SEO assets, search indices, and static output.

## Installation

```bash
pnpm add -D @effectpress/vite
```

## Usage

```ts
import { defineConfig } from 'vite'

import { effectpress } from '@effectpress/vite'

export default defineConfig({
  plugins: [
    effectpress({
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

[Read the Effectpress documentation](https://effectpress.vercel.app/en/docs/mdx/vite).

## License

[MIT](https://github.com/Aniket-508/effectpress/blob/main/LICENSE)
