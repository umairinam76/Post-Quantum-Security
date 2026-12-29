import { tool } from '@langchain/core/tools'
import { z } from 'zod'
import { requireLookup } from './policy.mjs'

export function orderTool(readTools, getMyOrder) {
  requireLookup(readTools)
  return tool(async () => {
    requireLookup(readTools)
    return getMyOrder()
  }, { name: 'lookup_order', description: 'Get my order status', schema: z.object({}).strict() })
}
