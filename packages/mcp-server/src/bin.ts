import { startEffectpressMcpServer } from './index.js'

const serverUrl = process.env.EFFECTPRESS_MCP_SERVER_URL
const manifestPath = process.env.EFFECTPRESS_MCP_MANIFEST_PATH

if (serverUrl === undefined) {
  console.error(
    'Error: EFFECTPRESS_MCP_SERVER_URL environment variable is required.',
  )
  console.error(
    'Usage: EFFECTPRESS_MCP_SERVER_URL=https://docs.example.com effectpress-mcp',
  )
  process.exit(1)
}

await startEffectpressMcpServer({
  baseUrl: serverUrl,
  manifestPath,
})
