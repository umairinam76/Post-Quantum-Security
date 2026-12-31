const { test, after } = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')
const pq = require('../index.js')
const { demo, verifyFile, decode } = require('./verify.cjs')
const folder = fs.mkdtempSync(path.join(os.tmpdir(),'pqstamp-test-'))
after(() => fs.rmSync(folder,{recursive:true,force:true}))
const { publicKey,privateKey } = pq.generateKeyPair()
const trusted = path.join(folder,'public.pem')
fs.writeFileSync(trusted,publicKey)
function sample(name) {
  const file = path.join(folder,name)
  const data = Buffer.from('policy\r\n✅')
  fs.writeFileSync(file,data)
  fs.writeFileSync(file+'.sig',pq.sign(data,privateKey))
  return file
}
test('offline demo',()=>assert.match(demo().join(' '),/MATCH.*REJECTED/))
test('signed bytes including CRLF and UTF-8', async()=>{
  const result = await verifyFile(sample('a'),trusted)
  assert.equal(result.valid,true)
  assert.match(result.fingerprint,/^[a-f0-9]{64}$/)
})
test('single extra byte',async()=>{
  const file = sample('b')
  fs.appendFileSync(file,' ')
  assert.equal((await verifyFile(file,trusted)).valid,false)
})
test('different key', async()=>{
  const other = path.join(folder,'other.pem')
  fs.writeFileSync(other,pq.generateKeyPair().publicKey)
  assert.equal((await verifyFile(sample('c'),other)).valid,false)
})
test('missing signature',async()=>{
  const file = sample('d')
  fs.unlinkSync(file+'.sig')
  await assert.rejects(verifyFile(file,trusted),{code:'ENOENT'})
})
test('truncated signature',async()=>{
  const file = sample('e')
  fs.truncateSync(file+'.sig',12)
  assert.equal((await verifyFile(file,trusted)).valid,false)
})
test('reject wrong PEM type or extra key',()=>{
  for (const value of [privateKey,publicKey+publicKey,'garbage']) assert.throws(()=>decode(value))
})
test('enforce file limit',async()=>{
  const file = sample('f')
  fs.truncateSync(file,16*1024*1024+1)
  await assert.rejects(verifyFile(file,trusted),/size limit/)
})
