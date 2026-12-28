'use strict'
const test = require('node:test')
const assert = require('node:assert/strict')
const {spawnSync} = require('node:child_process')
const {tmpdir} = require('node:os')
const path = require('node:path')
const fs = require('node:fs')
const {generateKeyPair, sign, verify} = require('pqstamp')
const crypto = require('node:crypto')
const keys = generateKeyPair()
const second = generateKeyPair()
const content = Buffer.from('voice policy 🔊\n')
const sig = sign(content, keys.privateKey)
test('a detached signature verifies the exact bytes', () => {
  assert.equal(sig.length,3309)
  assert.equal(verify(content,sig,keys.publicKey),true)
  assert.equal(verify(content.toString(),sig,keys.publicKey),true)
  assert.equal(verify(content.subarray(0,-1),sig,keys.publicKey),false)
  assert.equal(verify(content,sig,second.publicKey),false)
})
test('invalid signature types, lengths and changed bytes fail', () => {
  const changed = Buffer.from(sig)
  changed[20] ^= 1
  for (const invalid of [changed, null, '', sig.subarray(1), new Uint8Array(3310)])
    assert.equal(verify(content,invalid,keys.publicKey),false)
})
test('other key types and wrong key roles fail closed', () => {
  const ed = crypto.generateKeyPairSync('ed25519')
  assert.throws(()=>sign(content,ed.privateKey))
  assert.throws(()=>verify(content,sig,ed.publicKey))
  assert.throws(()=>sign(content,keys.publicKey))
  assert.throws(()=>verify(content,sig,keys.privateKey))
  assert.throws(()=>verify(content,sig,keys.publicKey+second.publicKey))
  assert.throws(()=>sign({},keys.privateKey))
})
test('KeyObject, binary data, zero-length and ESM', async()=>{
  const api = await import('pqstamp')
  for (const data of [Buffer.alloc(0),new Uint8Array([255,0,128])]) {
    const s=api.sign(data,crypto.createPrivateKey(keys.privateKey))
    assert.ok(api.verify(data,s,crypto.createPublicKey(keys.publicKey)))
  }
})
function harness(t) {
  const cwd=fs.mkdtempSync(path.join(tmpdir(),'pqstamp test '))
  t.after(()=>fs.rmSync(cwd,{recursive:true, force:true}))
  function run(exe,args,code=0){
    const r=spawnSync(exe,args,{cwd,env:{...process.env,HOME:cwd,USERPROFILE:cwd},encoding:'utf8'})
    assert.equal(r.status,code,r.stderr||r.error?.message)
    return r.stdout
  }
  const cli=(args,code)=>run(process.execPath,[path.join(__dirname,'cli.js'), ...args],code)
  return {cwd,run,cli}
}
test('demo leaves no files, init protects keys and signing refuses overwrite',t=>{
  const {cwd,cli}=harness(t)
  cli(['demo'])
  assert.deepEqual(fs.readdirSync(cwd),[])
  cli(['init'])
  cli(['init'],2)
  if(process.platform!=='win32')assert.equal(fs.statSync(path.join(cwd,'.pqstamp','private.pem')).mode&0o077,0)
  fs.writeFileSync(path.join(cwd,'prompt.txt'),content)
  cli(['sign','prompt.txt'])
  cli(['sign','prompt.txt'],2)
  fs.writeFileSync(path.join(cwd,'trusted.pem'),cli(['public']))
  cli(['verify','prompt.txt','--key','trusted.pem'])
  fs.appendFileSync(path.join(cwd,'prompt.txt'),' ')
  cli(['verify','prompt.txt'],1)
  cli(['verify','absent.txt'],2)
  cli(['verify'],2)
})
test('explicit keys and the application example',t=>{
  const {cwd,cli,run}=harness(t)
  cli(['init','keys'])
  const f='policy.json'
  fs.writeFileSync(path.join(cwd,f),'{"refunds":"approval_required"}')
  cli(['sign',f,'--key','keys/private.pem'])
  run(process.execPath,[path.join(__dirname,'example.mjs'),f,'keys/public.pem'])
  fs.writeFileSync(path.join(cwd,f),'{"refunds":"automatic"}')
  run(process.execPath,[path.join(__dirname,'example.mjs'),f,'keys/public.pem'],1)
})
test('OpenSSL 3.5+ interoperability in both directions',{skip:process.env.PQSTAMP_OPENSSL!=='1'},t=>{
  const {cwd,cli,run}=harness(t)
  cli(['init','keys'])
  fs.writeFileSync(path.join(cwd,'input'),content)
  cli(['sign','input','--key','keys/private.pem'])
  run('openssl',['pkeyutl','-verify','-pubin','-inkey','keys/public.pem','-rawin','-in','input','-sigfile','input.sig'])
  run('openssl',['pkeyutl','-sign','-inkey','keys/private.pem','-rawin','-in','input','-out','input.sig'])
  cli(['verify','input','--key','keys/public.pem'])
})
