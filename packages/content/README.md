# Effectpress Content

Typed content contracts, collections, and build-time source adapters for Effectpress.

## Installation

```bash
pnpm add @effectpress/content effect
```

## Usage

```ts
import { defineContentAdapter } from '@effectpress/content'

export const source = defineContentAdapter('example', async () => [
  { path: 'guide.md', source: '# Guide' },
])
```

Load GitHub Releases as changelog pages with the built-in adapter:

```ts
import { githubReleases } from '@effectpress/content'

export const releases = githubReleases({
  owner: 'acme',
  repo: 'sdk',
  baseDir: 'changelog',
})
```

Private repositories read `GITHUB_TOKEN` unless `token` is passed explicitly.

## Documentation

[Read the Effectpress documentation](https://effectpress.vercel.app/en/docs/core/content-sources).

## License

[MIT](https://github.com/Aniket-508/effectpress/blob/main/LICENSE)
