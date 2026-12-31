import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Client } from '@modelcontextprotocol/sdk/client/index.js'
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js'
import { generateKeyPair, sign } from 'pqstamp'
import { makeServer } from './server.mjs'

// Disposable approval fixture. A real signing service stays outside the MCP server.
const { privateKey, publicKey } = generateKeyPair()
function approve(revision=7, tools=['list_slots']) {
  const bytes = Buffer.from(JSON.stringify({ revision, tools }))
  return { bytes, signature: sign(bytes, privateKey) }
}
async function exercise(t, approval, location='north') {
  const calls = []
  const server = makeServer({
    trustedKey: publicKey, readApproval: () => approval, currentRevision: () => 7,
    mayRead: place => place === 'north',
    listSlots: place => { calls.push(place); return ['10:30'] }
  })
  const client = new Client({ name: 'fixture', version: '1.0.0' })
  const [a,b] = InMemoryTransport.createLinkedPair()
  t.after(async () => { await client.close(); await server.close() })
  await server.connect(b)
  await client.connect(a)
  const result = await client.callTool({ name: 'list_slots', arguments: { location } })
  return { result, calls }
}
test('current policy and allowed location read once', async t => {
  const {result, calls} = await exercise(t,approve())
  assert.deepEqual(calls,['north'])
  assert.equal(result.content[0].text,'["10:30"]')
})
const changed = approve(7,[])
changed.bytes = approve().bytes
for (const [name, policy, place] of [
  ['tool added after signing', changed],
  ['retired signed revision', approve(6)],
  ['tool removed by owner', approve(7,[])],
  ['caller cannot read this location', approve(),'south'],
  ['signed unexpected schema', approve(7,['unsupported'])],
  ['approval unavailable', null]
]) {
  test(name, async t => {
    const {result, calls}=await exercise(t, policy, place)
    assert.equal(result.isError,true)
    assert.equal(result.content[0].text,'Request denied')
    assert.deepEqual(calls,[])
  })
}
