import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { verify } from 'pqstamp'
import { z } from 'zod'

const policySchema = z.object({
  revision: z.number().int().positive(),
  tools: z.array(z.literal('list_slots')).max(1)
}).strict()

// Treat these dependencies as server-owned. Do not accept them from tool arguments.
export function makeServer({ trustedKey, readApproval, currentRevision, mayRead, listSlots }) {
  const server = new McpServer({ name: 'signed-slot-demo', version: '1.0.0' })
  server.registerTool('list_slots', {
    description: 'List synthetic availability for one location',
    inputSchema: { location: z.enum(['north', 'south']) }
  }, async ({ location }) => {
    const denied = { isError: true, content: [{ type: 'text', text: 'Request denied' }] }
    try {
      const { bytes, signature } = readApproval()
      const snapshot = Buffer.from(bytes)
      if (!verify(snapshot, signature, trustedKey)) return denied
      const policy = policySchema.parse(JSON.parse(snapshot.toString('utf8')))
      if (policy.revision !== currentRevision() || !policy.tools.includes('list_slots')) return denied
      if (mayRead(location) !== true) return denied
    } catch {
      return denied
    }
    return { content: [{ type: 'text', text: JSON.stringify(await listSlots(location)) }] }
  })
  return server
}
