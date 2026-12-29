'use strict'
const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')
const {spawnSync} = require('node:child_process')
const {audit} = require('./audit.js')

function fixture(t) {
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(),'pqs audit '))
  t.after(()=>fs.rmSync(cwd,{recursive:true,force:true}))
  const file = rel => path.join(cwd,rel)
  const put = (rel,obj) => fs.writeFileSync(file(rel),typeof obj==='string' ? obj : JSON.stringify(obj))
  function run(name,args=[],extra={}) {
    const result=spawnSync(process.execPath,[path.join(__dirname,name),...args],
      {cwd,encoding:'utf8',env:{...process.env,...extra}})
    assert.ifError(result.error)
    return result
  }
  const cli = (...args)=>run('cli.js',['audit',...args])
  const action = (directory='.',strict='false')=>run('action.js',[],{
    GITHUB_WORKSPACE:cwd, INPUT_DIRECTORY:directory,'INPUT_FAIL-ON-REVIEW':strict,
    GITHUB_OUTPUT:file('outputs'),GITHUB_STEP_SUMMARY:file('summary')})
  return {cwd,file,put,cli,action}
}
test('audit only returns public labels without values, paths or scripts',t=>{
  const {put,cli,cwd}=fixture(t)
  put('package.json',{scripts:{prepare:'exit 77'},dependencies:{jose:'secret-token', 'private-client':'0.0.1'},
    devDependencies:{test:'npm:jsonwebtoken@^9'},pqstamp:{signingAlgorithm:'ML-DSA-65'}})
  put('config.json',{auth:{jwt:{algorithms:['RS256','RS256','private-client']}},tls:{group:'X25519MLKEM768'}})
  put('.env','PRIVATE=secret-token')
  put('config.js',"require('node:fs').writeFileSync('touched','secret-token')")
  const before=fs.readdirSync(cwd)
  const r=cli('--json')
  assert.equal(r.status,0)
  assert.deepEqual(fs.readdirSync(cwd),before)
  assert.doesNotMatch(r.stdout+r.stderr,/secret-token|private-client|exit 77/)
  assert.ok(!r.stdout.includes(cwd))
  const data=JSON.parse(r.stdout)
  assert.equal(data.findings[0].item,'RSA')
  assert.equal(data.findings.filter(x=>x.item==='RSA').length,1)
  assert.deepEqual(data.findings.map(x=>x.item).sort(),
    ['RSA','ML-DSA','Hybrid group','Unclassified setting','jose','jsonwebtoken'].sort())
  assert.equal(data.reviewCount,6)
  assert.equal(cli('.','--fail-on-review').status,1)
})
test('lockfiles count lock-only entries once, without claiming direct usage',t=>{
  const {cwd,put}=fixture(t)
  put('package.json',{dependencies:{jose:'*'}})
  const packages={'':{},'node_modules/jose':{},'node_modules/@noble/curves':{},
    'node_modules/a/node_modules/@noble/curves':{},'node_modules/ssh2':{link:true}}
  for(const v of [2,3]){
    put('package-lock.json',{lockfileVersion:v,packages})
    const r=audit(cwd)
    assert.deepEqual(r.findings.map(x=>x.item),['jose','@noble/curves'])
    assert.deepEqual(r.warnings,[])
  }
  put('package-lock.json',{lockfileVersion:1})
  assert.equal(audit(cwd).warnings.length,1)
})
test('no evidence is reported as a coverage gap',t=>{
  const {cli,put}=fixture(t)
  assert.equal(cli().status,2)
  put('package.json',{})
  assert.match(cli().stdout,/No recognized entries/)
  assert.equal(cli('--fail-on-review').status,1)
  put('package-lock.json',{lockfileVersion:3,packages:{}})
  put('crypto.json',{algorithm:'AES-256-GCM'})
  assert.equal(cli('--fail-on-review').status,0)
})
test('invalid CLI options and oversized, malformed or non-file inputs stop the inventory',t=>{
  const {put,cli,file}=fixture(t)
  for(const args of [['--secret'],['--json','--json'],['a','b']]) assert.equal(cli(...args).status,2)
  put('package.json','{"secret-value"')
  const a=cli('--json')
  assert.equal(a.status,2)
  assert.doesNotMatch(a.stderr,/secret-value/)
  assert.equal(a.stdout,'')
  put('package.json',' '.repeat(1024*1024+1))
  assert.equal(cli().status,2)
  put('package.json',{})
  fs.mkdirSync(file('config.json'))
  assert.equal(cli().status,2)
})
test('symlinked input and directory are refused', {skip:process.platform==='win32'},t=>{
  const {put,cli,file,action}=fixture(t)
  put('other.json',{})
  fs.symlinkSync(file('other.json'),file('package.json'))
  assert.equal(cli().status,2)
  fs.symlinkSync('.',file('linked'))
  assert.equal(action('linked').status,2)
})
test('action writes safe output records and summary before optional failure',t=>{
  const {put,file,action}=fixture(t)
  fs.mkdirSync(file('service'))
  put('service/config.json',{algorithm:'RS256',keys:{alg:'x\n::warning::redacted'}})
  assert.equal(action('service','true').status,1)
  const s=fs.readFileSync(file('outputs'),'utf8').trim().split('\n')
  assert.equal(s.length,3)
  assert.equal(s[0],'review-count=2')
  assert.equal(s[1],'warning-count=0')
  assert.equal(JSON.parse(s[2].slice(7)).schemaVersion,1)
  assert.doesNotMatch(s.join(''),/redacted|::warning/)
  assert.match(fs.readFileSync(file('summary'),'utf8'),/PLAN/)
  assert.equal(action('service').status,0)
  for (const dir of ['..','/tmp','C:\\tmp','service/../service','..\\service']) assert.equal(action(dir).status,2)
  assert.equal(action('service','yes').status,2)
})
