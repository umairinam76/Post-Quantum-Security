'use strict'
// Local inventory for migration planning. Only fixed, public labels enter reports.
const fs = require('node:fs')
const path = require('node:path')
const packages = new Map([
  ['jose','JOSE and token handling'], ['jsonwebtoken','JWT handling'],
  ['@auth/core','Authentication'], ['openid-client','OpenID Connect'],
  ['node-forge','Certificates and PKI'], ['@peculiar/x509','Certificates and PKI'],
  ['ssh2','SSH'], ['openpgp','OpenPGP'], ['tweetnacl','Cryptography library'],
  ['libsodium-wrappers','Cryptography library'], ['@noble/curves','Curve operations'],
  ['@aws-sdk/client-kms','Cloud key management'], ['@azure/keyvault-keys','Cloud key management'],
  ['@google-cloud/kms','Cloud key management'], ['@noble/post-quantum','Post-quantum primitives'],
  ['pqstamp','File signature verification']
])
const families = new Map([
  ['RSA', /^(?:RSA(?:-(?:PSS|OAEP|SHA(?:256|384|512)))?|(?:RS|PS)(?:256|384|512))$/],
  ['ECDSA', /^(?:ECDSA|ES(?:256K?|384|512))$/],
  ['EdDSA', /^(?:EDDSA|ED25519|ED448)$/],
  ['Key agreement', /^(?:DHE?|ECDH(?:-ES)?|X25519|X448)$/],
  ['ML-DSA', /^ML-?DSA(?:-?(?:44|65|87))?$/],
  ['ML-KEM', /^ML-?KEM(?:-?(?:512|768|1024))?$/],
  ['SLH-DSA', /^SLH-?DSA(?:-(?:SHA2|SHAKE)-(?:128|192|256)[FS])?$/],
  ['Hybrid group', /^(?:X25519|SECP256R1)MLKEM768$/],
  ['Symmetric or MAC', /^(?:HS(?:256|384|512)|HMAC|AES(?:-?(?:128|192|256))?(?:-GCM)?)$/]
])
const actions = {
  plan:'Document the use, owner, retention and vendor migration plan. Test protocol support before changing anything.',
  confirm:'Confirm where this dependency or setting is used and which operations it enables.',
  validate:'Check interoperability, deployment coverage and key lifecycle with the provider.',
  record:'Document purpose separately from public-key migration.'
}
const limits = 'Partial inventory only. No code execution, network checks, safety score or certification.'
const isObject = v => v !== null && typeof v === 'object' && !Array.isArray(v)
function readInput(root,name) {
  const file = path.join(root,name)
  const stat = fs.lstatSync(file,{throwIfNoEntry:false})
  if (!stat) return
  const max = name.endsWith('lock.json') || name === 'npm-shrinkwrap.json' ? 16*1024*1024 : 1024*1024
  if (!stat.isFile() || stat.nlink !== 1 || stat.size > max) throw Error('unsupported file')
  const fd = fs.openSync(file,fs.constants.O_RDONLY | (fs.constants.O_NOFOLLOW || 0))
  try {
    const actual = fs.fstatSync(fd)
    if (!actual.isFile() || actual.size !== stat.size || actual.ino !== stat.ino ||
        actual.dev !== stat.dev || actual.nlink !== 1) throw Error('input changed')
    const buffer = Buffer.alloc(actual.size)
    let offset = 0
    while (offset < buffer.length) {
      const n = fs.readSync(fd,buffer,offset,buffer.length-offset,null)
      if (!n) throw Error('input changed')
      offset += n
    }
    if (fs.readSync(fd,Buffer.alloc(1),0,1,null)) throw Error('input changed')
    const data = JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(buffer))
    if (!isObject(data)) throw Error('expected JSON object')
    return data
  } finally { fs.closeSync(fd) }
}
function audit(directory='.') {
  const root = path.resolve(directory)
  if (!fs.lstatSync(root).isDirectory()) throw Error('Expected a local project directory')
  const inputs = [], warnings = [], rows = new Map(), direct = new Set()
  const warn = s => {if (!warnings.includes(s)) warnings.push(s)}
  function add(priority,source,item,usage) {
    const row = {priority,source,item,usage}
    rows.set(JSON.stringify(row),row)
  }
  function dependency(name,scope) {
    if (packages.has(name)) add('confirm',scope,name,packages.get(name))
  }
  function config(obj,source) {
    // Bounded walk of named config sections only. Never echo input keys or values.
    const sections = ['jwt','jose','auth','crypto','tls','signing','encryption','security','keys']
    const fields = ['alg','algorithm','algorithms','signingAlgorithm','keyAlgorithm','keyType','namedCurve','group','groups']
    const walk = (node,level) => {
      if (!isObject(node)) return
      for (const key of fields) {
        if (!Object.hasOwn(node,key)) continue
        const values = Array.isArray(node[key]) ? node[key] : [node[key]]
        if (!values.length) warn('An algorithm field was empty. Check the effective configuration.')
        for (const value of values) {
          const label = typeof value === 'string' && value.length <= 64 ? value.trim().toUpperCase() : ''
          const family = [...families].find(([,re])=>re.test(label))?.[0]
          const priority = !family ? 'confirm' : ['RSA','ECDSA','EdDSA','Key agreement'].includes(family)
            ? 'plan' : family === 'Symmetric or MAC' ? 'record' : 'validate'
          add(priority,source,family || 'Unclassified setting','Declared algorithm family')
        }
      }
      if (level<3) for (const key of sections) if (Object.hasOwn(node,key)) walk(node[key],level+1)
    }
    walk(obj,0)
  }
  for (const file of ['package.json','npm-shrinkwrap.json','package-lock.json','config.json','crypto.json','pqstamp.json']) {
    let data
    try { data = readInput(root,file) }
    catch { throw Error('Cannot inventory '+file+'. Use a regular, unlinked UTF-8 JSON object within the documented size limit.') }
    if (!data) continue
    inputs.push(file)
    if (file === 'package.json') {
      for (const section of ['dependencies','optionalDependencies','peerDependencies','devDependencies']) {
        if (!Object.hasOwn(data,section)) continue
        if (!isObject(data[section])) throw Error('Expected a dependency map in package.json')
        for (const [name,spec] of Object.entries(data[section])) {
          if (typeof spec !== 'string') throw Error('Expected string dependency specifiers')
          const alias = /^npm:((?:@[^/]+\/)?[^@]+)(?:@|$)/.exec(spec)?.[1]
          const target = alias || name
          direct.add(target)
          dependency(target,section)
        }
      }
      if (Object.hasOwn(data,'pqstamp')) config(data.pqstamp,'package.json#pqstamp')
    } else if (file === 'package-lock.json' || file === 'npm-shrinkwrap.json') {
      if (![2,3].includes(data.lockfileVersion) || !isObject(data.packages)) {
        warn('Only npm lockfile versions 2 and 3 with a packages map are inventoried.')
        continue
      }
      for (const [location,entry] of Object.entries(data.packages)) {
        if (!isObject(entry)) throw Error('Invalid npm lockfile entry')
        if (!location || entry.link) continue
        const name = entry.name || location.split('node_modules/').at(-1)
        if (!direct.has(name)) dependency(name,file+' (lock only)')
      }
    } else config(data,file)
  }
  if (!inputs.length) throw Error('No supported inputs. Choose a directory with package.json or supported JSON configuration.')
  if (inputs.includes('package.json') && !inputs.some(x=>x.includes('lock') || x==='npm-shrinkwrap.json'))
    warn('No npm lockfile read. Transitive dependencies are not covered.')
  const order = Object.keys(actions)
  const findings = [...rows.values()].sort((a,b)=>order.indexOf(a.priority)-order.indexOf(b.priority))
  if (!findings.length) warn('No recognized entries. Check built-in crypto, infrastructure and vendor settings manually.')
  const nextSteps = order.filter(p=>findings.some(f=>f.priority===p)).map(priority=>({priority,action:actions[priority]}))
  return {schemaVersion:1,inputs,findings,reviewCount:findings.filter(f=>f.priority!=='record').length,nextSteps,warnings,limits}
}
function format(report) {
  return ['PQStamp | Post-quantum migration inventory','Inputs: '+report.inputs.join(', '),
    report.findings.length+' entries, '+report.reviewCount+' to review',
    ...report.findings.map(f=>'  '+f.priority.toUpperCase()+'  '+f.item+' | '+f.usage+' | '+f.source),
    ...report.nextSteps.map(s=>s.priority.toUpperCase()+': '+s.action),
    ...report.warnings.map(s=>'Note: '+s),report.limits].join('\n')
}
module.exports = {audit,format}
