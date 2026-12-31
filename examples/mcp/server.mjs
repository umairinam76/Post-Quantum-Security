import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { verify } from 'pqstamp'
import { z } from 'zod'

const policySchema = z.object({
  revision: z.number().int().positive(),
  tools: z.array(z.literal('list_slots')).max(1)
}).strict()

// Only server-owned dependencies can supply policy data and caller permissions.
function denialReason({ trustedKey, readApproval, currentRevision, mayRead }, location) {
  const approval = readApproval()
  if (!approval) return 'approval_unavailable'
  const snapshot = Buffer.from(approval.bytes)
  if (!verify(snapshot, approval.signature, trustedKey)) return 'signature_mismatch'
  let policy
  try {
    policy = policySchema.parse(JSON.parse(snapshot.toString('utf8')))
  } catch {
    return 'invalid_policy'
  }
  if (policy.revision !== currentRevision()) return 'retired_revision'
  if (!policy.tools.includes('list_slots')) return 'tool_not_allowed'
  if (mayRead(location) !== true) return 'location_denied'
  return null
}

export function makeServer(dependencies) {
  const { listSlots, recordDenial } = dependencies
  if (typeof recordDenial !== 'function') throw new TypeError('Provide a server-side denial recorder')
  const server = new McpServer({ name: 'signed-slot-demo', version: '1.0.0' })
  server.registerTool('list_slots', {
    description: 'List synthetic availability for one location',
    inputSchema: { location: z.enum(['north', 'south']) }
  }, async ({ location }) => {
    let reason
    try {
      reason = denialReason(dependencies, location)
    } catch {
      reason = 'check_unavailable'
    }
    if (reason !== null) {
      // One attempt per denial. No request contents, raw errors or identity fields.
      try {
        await recordDenial({ tool: 'list_slots', reason })
      } catch {
        // A failed recorder must never turn a denial into a read.
        // Monitor delivery separately in the server's logging infrastructure.
      }
      return { isError: true, content: [{ type: 'text', text: 'Request denied' }] }
    }
    return { content: [{ type: 'text', text: JSON.stringify(await listSlots(location)) }] }
  })
  return server
}
