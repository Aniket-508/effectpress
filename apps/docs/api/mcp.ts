import { createMcpHandler } from '@effectpress/mcp-server'

const handler = createMcpHandler({
  baseUrl: 'https://effectpress.vercel.app',
  corsOrigin: '*',
})

export { handler as GET, handler as OPTIONS, handler as POST }
