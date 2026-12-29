// Pass an OpenAI client configured by your server. The test intercepts fetch.
import { requireLookup } from './policy.mjs'
export async function requestLookup(client, readTools, question) {
  requireLookup(readTools)
  return client.responses.create({
    model: process.env.OPENAI_MODEL || 'gpt-4.1-mini',
    input: question,
    tools: [{type: 'function', name: 'lookup_order', description: 'Look up my order status',
      strict: true, parameters: {type: 'object', properties: {}, required: [], additionalProperties: false}}]
  })
}
// A model tool call is a request. Only dispatch a locally allowed operation.
// getMyOrder must be bound to the authenticated user and their authorized order.
export async function dispatch(call, readTools, getMyOrder) {
  requireLookup(readTools)
  if (call?.type !== 'function_call' || call.name !== 'lookup_order' ||
      typeof call.arguments !== 'string') throw Error('Unexpected tool call')
  const args = JSON.parse(call.arguments)
  if (!args || typeof args !== 'object' || Array.isArray(args) || Object.keys(args).length)
    throw Error('Unexpected arguments')
  return getMyOrder()
}
