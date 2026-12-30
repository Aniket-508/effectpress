---
title: GitHub Releases
description: Materialize repository releases as deterministic changelog Markdown during a Effectpress build.
---

# GitHub Releases

`githubReleases` turns each GitHub release into a typed Markdown page, so the
release notes you already publish can drive a Effectpress changelog.

```ts
import { githubReleases } from '@effectpress/content'

export default defineConfig({
  site: { title: 'Acme Docs' },
  content: {
    sources: [
      githubReleases({
        owner: 'acme',
        repo: 'sdk',
        baseDir: 'changelog',
      }),
    ],
  },
})
```

The adapter uses the release name or tag as its title, preserves the release
body, published time, version, and canonical GitHub URL, and marks the page as
changelog data. Drafts and prereleases are excluded unless enabled explicitly.

## Options

| Option        | Default           | Meaning                                 |
| ------------- | ----------------- | --------------------------------------- |
| `owner`       | required          | Repository owner                        |
| `repo`        | required          | Repository name                         |
| `baseDir`     | `changelog`       | Directory prepended to generated files  |
| `locale`      | none              | Locale assigned to every generated file |
| `drafts`      | `false`           | Include draft releases                  |
| `prereleases` | `false`           | Include prereleases                     |
| `limit`       | `100`             | Releases requested, from 1 through 100  |
| `token`       | `GITHUB_TOKEN`    | GitHub API token                        |
| `fetch`       | global `fetch`    | Injectable fetch implementation         |
| `name`        | `github-releases` | Adapter identity used in diagnostics    |

For private repositories, set `GITHUB_TOKEN` in the build environment. The
adapter fails on an unsuccessful or malformed API response so a deployment
cannot silently publish stale release notes. Pin or cache the input outside the
adapter if your build must work offline.
