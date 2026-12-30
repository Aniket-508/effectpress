# Effectpress MCP Server

Read a deployed Effectpress site's `agent-readability.json` through a local Model
Context Protocol server.

## Workspace build

```bash
pnpm --filter @effectpress/mcp-server build
```

## Usage

```bash
EFFECTPRESS_MCP_SERVER_URL=https://docs.example.com effectpress-mcp
```

The stdio server exposes `search_docs` (ranked full-text search over the
site's published `search-index.json`, the same index and relevance ranking
the site's own search box uses), `get_page`, `list_sections` (an orientation
view of pages grouped by top-level navigation section), and `get_site_info`.
Set `EFFECTPRESS_MCP_MANIFEST_PATH` when the manifest is not served at
`/agent-readability.json`.

`createMcpHandler` serves the same tools over Streamable HTTP. Mount it at the
route configured in `ai.mcp`.

This package is private to the Effectpress monorepo.

## Documentation

[Read the Effectpress documentation](https://effectpress.vercel.app/en/docs/core/agent-readability#mcp-server).

## License

[MIT](https://github.com/Aniket-508/effectpress/blob/main/LICENSE)
