---
title: WebMCP
description: Register read-only documentation tools with supporting agentic browsers.
---

# WebMCP

WebMCP is enabled by default and is inert in browsers without a model context.
Supporting agentic browsers receive three read-only tools:

- `search_docs` searches the generated local index;
- `get_page` fetches a route's Markdown mirror;
- `list_pages` reads the `llms.txt` index.

```ts title="effectpress.config.ts"
export default defineConfig({
  ai: { webmcp: true },
})
```

Set `ai.webmcp: false` to omit the registration script. WebMCP uses the same
public outputs as the site UI and does not expose filesystem paths, build-time
credentials, or private page data.
