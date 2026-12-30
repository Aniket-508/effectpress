---
title: Raw Markdown and discovery
description: Serve page Markdown, llms.txt indexes, token hints, and the agent-readability manifest.
---

# Raw Markdown and discovery

Every documentation page has a plain-Markdown mirror. Append `.md` to the page
route or send `Accept: text/markdown` during development and preview.

```text
/en/docs/core/configuration
/en/docs/core/configuration.md
```

Markdown responses include `X-Markdown-Tokens`, a lightweight token-count
estimate, and `Vary: Accept`. The page action menu links directly to the same
representation, while **Copy page** fetches it and writes it to the clipboard.

## llms.txt

Set `llms: true` to emit:

- `/llms.txt` for a compact page index;
- `/llms-full.txt` for the complete agent-readable corpus.

The homepage advertises `llms.txt`, raw Markdown, and the agent manifest with
RFC 8288 `Link` headers in development, preview, and the generated `_headers`
file.

## Agent-readability manifest

`/agent-readability.json` inventories canonical pages and every enabled agent
surface: Markdown mirrors, `llms.txt`, feeds, sitemap, Agent Skills, Web Bot
Auth, MCP, Ask AI, and the content-usage policy.

```ts
export default defineConfig({
  seo: { agentReadability: true },
})
```

This is enabled by default. Set `seo.agentReadability: false` to opt out. The
legacy top-level `agentManifest` boolean remains an explicit override for
existing projects.
