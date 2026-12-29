#!/usr/bin/env node
'use strict'
const fs = require('node:fs')
const path = require('node:path')
const os = require('node:os')
const {generateKeyPair, sign, verify} = require('./index.js')
const home = path.join(os.homedir(), '.pqstamp')
const usage = `PQStamp · ML-DSA-65 file signatures
  pqstamp audit [directory] [--json] [--fail-on-review]
                                            Inventory local Node.js metadata
  pqstamp demo                              Try a valid and a changed prompt
  pqstamp init [directory]                  Create a new key directory
  pqstamp sign FILE [--key PRIVATE.pem]     Write FILE.sig once
  pqstamp verify FILE [--key PUBLIC.pem]    Check FILE against FILE.sig
  pqstamp public                            Print the default public key
  pqstamp --version                         Print the installed version

Keys default to ~/.pqstamp. Pin the public key separately from the file.
Exit codes: 0 success, 1 signature mismatch, 2 input or runtime error.`
function read(file, max) {
  const fd = fs.openSync(file, 'r')
  try {
    const info = fs.fstatSync(fd)
    if (!info.isFile() || info.size > max) throw Error('Expected a regular file of at most '+max+' bytes')
    const data = Buffer.alloc(info.size)
    let pos = 0
    while (pos < data.length) {
      const count = fs.readSync(fd, data, pos, data.length - pos, null)
      if (!count) throw Error('File changed during read')
      pos += count
    }
    if (fs.readSync(fd, Buffer.alloc(1), 0, 1, null)) throw Error('File changed during read')
    return data
  } finally { fs.closeSync(fd) }
}
function run([command, ...args]) {
  if (!command || ['help','--help','-h'].includes(command)) return console.log(usage)
  if (command === '--version' && !args.length) return console.log(require('./package.json').version)
  if (command === 'audit') {
    if (args.length === 1 && ['-h','--help'].includes(args[0])) {
      console.log('pqstamp audit [directory] [--json] [--fail-on-review]\nReads package.json, npm lockfiles and selected JSON config fields. No network or writes.\nExit 0: report produced. 1: review requested in strict mode. 2: input error.')
      return
    }
    const flags = new Set()
    let target
    for (const arg of args) {
      if (arg === '--json' || arg === '--fail-on-review') {
        if (flags.has(arg)) throw Error('Duplicate audit option')
        flags.add(arg)
      } else if (!arg || arg.startsWith('-') || target !== undefined) {
        throw Error('Usage: pqstamp audit [directory] [--json] [--fail-on-review]')
      } else target = arg
    }
    const {audit,format} = require('./audit.js')
    const report = audit(target)
    console.log(flags.has('--json') ? JSON.stringify(report,null,2) : format(report))
    if (flags.has('--fail-on-review') && (report.reviewCount || report.warnings.length)) process.exitCode = 1
    return
  }
  if (command === 'demo' && !args.length) {
    const {publicKey, privateKey} = generateKeyPair()
    const policy = '{"refunds":"approval_required"}'
    const sig = sign(policy, privateKey)
    if (!verify(policy, sig, publicKey) || verify('{"refunds":"automatic"}', sig, publicKey)) {
      throw Error('Runtime self-check failed')
    }
    return console.log('PASS  Signed policy accepted\nPASS  Changed policy rejected\nEphemeral keys only. No files written.')
  }
  if (command === 'init' && args.length <= 1) {
    const dir = args[0] || home
    const {publicKey, privateKey} = generateKeyPair()
    fs.mkdirSync(dir, {mode: 0o700})
    const put = (name, data) => fs.writeFileSync(path.join(dir,name),data,{mode:0o600,flag:'wx'})
    put('.gitignore', '*\n')
    put('private.pem', privateKey)
    put('public.pem', publicKey)
    return console.log('Created '+dir+'\nKeep private.pem secret. Distribute public.pem through a trusted channel.')
  }
  if (command === 'public' && !args.length) {
    return process.stdout.write(read(path.join(home, 'public.pem'), 32768))
  }
  if (!['sign','verify'].includes(command) ||
      !(args.length === 1 || (args.length === 3 && args[1] === '--key' && args[2]))) {
    throw Error('Usage error. Run pqstamp --help')
  }
  const file = args[0]
  const signing = command === 'sign'
  const key = read(args[2] || path.join(home, signing ? 'private.pem' : 'public.pem'), 32768)
  const data = read(file, 16 * 1024 * 1024)
  if (signing) {
    fs.writeFileSync(file+'.sig', sign(data, key), {flag:'wx',mode:0o644})
    return console.log('Signed '+file+'.sig')
  }
  if (!verify(data, read(file+'.sig', 32768), key)) {
    console.error('INVALID signature')
    process.exitCode = 1
  } else console.log('VERIFIED '+file)
}
try { run(process.argv.slice(2)) }
catch (error) {
  const hint = process.argv[2] === 'audit' && error.code ? 'Cannot read the requested project directory.' :
    error.code === 'EEXIST' ? 'Already exists. Refusing to overwrite.' :
    error.code === 'ENOENT' ? 'File missing. Check the path or run pqstamp init to create signing keys.' :
    error.message
  console.error('pqstamp: '+hint)
  process.exitCode = 2
}
