---
title: Agent readability
description: Make every Effectpress site discoverable, readable, and usable by agents.
---

# Agent readability

Effectpress publishes human and agent interfaces from the same compiled content.
The defaults expose raw Markdown, `llms.txt`, WebMCP tools, and an
`agent-readability.json` inventory without duplicating page source.

## Feature map

| Feature                                                     | Output                                           | Default              |
| ----------------------------------------------------------- | ------------------------------------------------ | -------------------- |
| [Raw Markdown](./raw-markdown)                              | A `.md` mirror for every page                    | Enabled              |
| [`llms.txt`](./raw-markdown#llmstxt)                        | Compact and full page indexes                    | Enabled with `llms`  |
| [Agent manifest](./raw-markdown#agent-readability-manifest) | `/agent-readability.json`                        | Enabled              |
| [Content signals](./content-signals)                        | `robots.txt` policy and manifest metadata        | Enabled              |
| [WebMCP](./webmcp)                                          | Browser model-context tools                      | Enabled              |
| [Agent Skills](./agent-skills)                              | `/.well-known/agent-skills/index.json`           | Configured directory |
| [Web Bot Auth](./web-bot-auth)                              | Public HTTP message-signature keys               | Configured keys      |
| [MCP discovery](./mcp)                                      | Discovery document, server card, and API catalog | Configured server    |

```ts title="effectpress.config.ts"
export default defineConfig({
  site: {
    title: 'Acme Docs',
    description: 'Documentation for the Acme platform.',
    baseUrl: 'https://docs.acme.example',
  },
  llms: true,
  markdown: true,
  seo: {
    agentReadability: true,
    contentSignals: {
      search: true,
      aiInput: true,
      aiTrain: false,
    },
  },
})
```

Keep `site.baseUrl` configured so discovery documents and page actions can use
absolute URLs.
