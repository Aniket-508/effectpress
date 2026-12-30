---
title: MCP discovery and page actions
description: Advertise a hosted MCP server and generate client connection commands.
---

# MCP discovery and page actions

Configure `ai.mcp` when your deployment mounts a Streamable HTTP MCP server.

```ts title="effectpress.config.ts"
export default defineConfig({
  site: {
    title: 'Acme Docs',
    baseUrl: 'https://docs.acme.example',
  },
  ai: {
    mcp: {
      enabled: true,
      name: 'Acme Docs',
      route: '/mcp',
    },
  },
})
```

Effectpress then emits:

- `/.well-known/mcp.json` for MCP discovery;
- `/.well-known/mcp/server-card.json` using SEP-2127;
- `/.well-known/api-catalog` using RFC 9727;
- a **Connect to MCP** submenu in the page action menu.

The submenu can copy the server URL, Claude Code command, or Codex command, and
can open the Cursor and VS Code MCP installation deep links.

The Vite plugin publishes discovery metadata; it does not implement the HTTP
transport at `route`. Your application or edge function owns that endpoint,
including authentication and rate limits.

## Local stdio server

The private workspace package can connect local clients to an already deployed
Effectpress site:

```sh
pnpm --filter @effectpress/mcp-server build
EFFECTPRESS_MCP_SERVER_URL=https://docs.acme.example effectpress-mcp
```

It lists pages, fetches Markdown, searches metadata, inspects navigation, and
reads site information from `/agent-readability.json`.
