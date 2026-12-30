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
  plugins: [effectpress({ site: { title: 'My docs' } })],
})
```

## Documentation

[Read the Effectpress documentation](https://effectpress.vercel.app/en/docs/mdx/vite).

## License

[MIT](https://github.com/Aniket-508/effectpress/blob/main/LICENSE)
