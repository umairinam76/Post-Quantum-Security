import test from 'node:test'
import assert from 'node:assert/strict'
import { once } from 'node:events'
import { generateKeyPair, sign } from 'pqstamp'
import OpenAI from 'openai'
import { approvedTools } from './policy.mjs'
import { requestLookup, dispatch } from './openai.mjs'
import { orderTool } from './langchain.mjs'
import { createApp } from './express.mjs'
import { GET } from './app/api/policy/route.js'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const {privateKey,publicKey}=generateKeyPair()
const ok='{"version":1,"tools":["lookup_order"]}'
const edit='{"version":1,"tools":["lookup_order","refund"]}'
const sig=sign(ok,privateKey)
const good=()=>approvedTools(ok,sig,publicKey)
const bad=()=>approvedTools(edit,sig,publicKey)
test('Policy rejects modified bytes, untrusted keys and signed unknown tools',()=>{
  assert.throws(bad,/Unverified/)
  assert.throws(()=>approvedTools(ok,sig,generateKeyPair().publicKey),/Unverified/)
  assert.throws(()=>approvedTools(edit,sign(edit,privateKey),publicKey),/Unexpected/)
})
test('OpenAI SDK blocks altered policy before the mocked request and checks tool dispatch',async()=>{
  let count=0
  const client=new OpenAI({apiKey:'offline-test-only',maxRetries:0,fetch: async (_url,init)=>{
    count++
    assert.equal(JSON.parse(init.body).tools[0].name,'lookup_order')
    return Response.json({id:'example',object:'response',output:[]})
  }})
  await assert.rejects(requestLookup(client,bad,'My order?'),/Unverified/)
  assert.equal(count,0)
  await requestLookup(client,good,'My order?')
  assert.equal(count,1)
  const call={type:'function_call',name:'lookup_order',arguments:'{}'}
  assert.equal(await dispatch(call,good,()=>42),42)
  await assert.rejects(dispatch({...call,name:'refund'},good,assert.fail),/Unexpected/)
  await assert.rejects(dispatch(call,bad,assert.fail),/Unverified/)
  await assert.rejects(dispatch({...call,arguments:'{"id":1}'},good,assert.fail),/Unexpected/)
})
test('LangChain checks again when a tool actually runs',async()=>{
  let source=good
  const lookup=orderTool(()=>source(),()=> 'shipped')
  assert.equal(await lookup.invoke({}),'shipped')
  source=bad
  await assert.rejects(lookup.invoke({}),/Unverified/)
})
test('Express permits only the approved example',async t=>{
  let source=good
  const server=createApp(()=>source()).listen(0,'127.0.0.1')
  t.after(()=>server.close())
  await once(server,'listening')
  const url='http://127.0.0.1:'+server.address().port+'/policy'
  assert.equal((await fetch(url)).status,200)
  source=bad
  assert.equal((await fetch(url)).status,403)
})
test('Next.js handler returns 403 for missing key or edit and 200 for approved file',async()=>{
  const cwd=process.cwd(), dir=mkdtempSync(join(tmpdir(),'policy-'))
  const old=process.env.PQSTAMP_TRUSTED_PEM
  try {
    process.chdir(dir)
    delete process.env.PQSTAMP_TRUSTED_PEM
    assert.equal(GET().status,403)
    writeFileSync('public.pem',publicKey)
    process.env.PQSTAMP_TRUSTED_PEM=join(dir,'public.pem')
    writeFileSync('policy.json',ok)
    writeFileSync('policy.json.sig',sig)
    assert.equal(GET().status,200)
    writeFileSync('policy.json',edit)
    assert.equal(GET().status,403)
  } finally {
    process.chdir(cwd)
    if(old===undefined) delete process.env.PQSTAMP_TRUSTED_PEM
    else process.env.PQSTAMP_TRUSTED_PEM=old
    rmSync(dir,{recursive:true,force:true})
  }
})
