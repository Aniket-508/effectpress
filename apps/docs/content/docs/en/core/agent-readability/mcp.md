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

The Vite plugin publishes discovery metadata; it does not serve `route` itself.
Your application or edge function owns that endpoint, including authentication
and rate limits.

## Serve the endpoint

`createMcpHandler` is a stateless Streamable HTTP handler built on the standard
`Request` and `Response`, so it runs on any host that supports them:

```ts title="api/mcp.ts"
import { createMcpHandler } from '@effectpress/mcp-server'

const handler = createMcpHandler({ baseUrl: 'https://docs.acme.example' })

export { handler as GET, handler as OPTIONS, handler as POST }
```

Rewrite `ai.mcp.route` to the function. On Vercel:

```json title="vercel.json"
{
  "rewrites": [{ "source": "/mcp", "destination": "/api/mcp" }]
}
```

Set `corsOrigin` when browser-based clients on other origins need access.

## Local stdio server

The same tools are available to local clients over stdio, for any published
Effectpress site:

```sh
pnpm --filter @effectpress/mcp-server build
EFFECTPRESS_MCP_SERVER_URL=https://docs.acme.example effectpress-mcp
```

`@effectpress/mcp-server` is currently a private workspace package and is not
published to npm.

## Tools

| Tool            | Purpose                                                     |
| --------------- | ----------------------------------------------------------- |
| `search_docs`   | Ranked full-text search over the published search index     |
| `get_page`      | Fetch one page as Markdown, by URL or path on the same site |
| `list_sections` | List pages grouped by top-level navigation section          |
| `get_site_info` | Read the site name, description, and page count             |

`search_docs` and `list_sections` accept a `locale`. Both need
`search.staticIndex` to be enabled, because they read the generated
`search-index.json`.
