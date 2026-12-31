'use strict'
const { ml_dsa65 } = require('@noble/post-quantum/ml-dsa.js')
const { open, lstat } = require('node:fs/promises')
const { constants } = require('node:fs')
const { createHash } = require('node:crypto')

// Accept only the exact DER SubjectPublicKeyInfo form exported by PQStamp.
// The prefix includes the ML-DSA-65 OID and zero unused bits.
const prefix = Buffer.from('308207b2300b0609608648016503040312038207a100','hex')
function decode(pem) {
  const match = /^-----BEGIN PUBLIC KEY-----\r?\n([A-Za-z0-9+/=\r\n]+)\r?\n-----END PUBLIC KEY-----$/.exec(pem.toString('utf8').trim())
  if (!match) throw Error('Select one public PEM file from a trusted source.')
  const base64 = match[1].replace(/[\r\n]/g,'')
  const der = Buffer.from(base64,'base64')
  if (der.toString('base64') !== base64 || der.length !== prefix.length + 1952 ||
      !der.subarray(0,prefix.length).equals(prefix)) throw Error('Expected a PQStamp ML-DSA-65 public key.')
  return { key:der.subarray(prefix.length), fingerprint:createHash('sha256').update(der).digest('hex') }
}
async function read(file, max) {
  const info = await lstat(file)
  if (!info.isFile() || info.size > max) throw Error('Expected a regular file within the size limit.')
  const fd = await open(file, constants.O_RDONLY | (constants.O_NOFOLLOW || 0) | (constants.O_NONBLOCK || 0))
  try {
    const st = await fd.stat()
    if (!st.isFile() || st.size > max) throw Error('Invalid input.')
    const data = Buffer.alloc(st.size + 1)
    let offset = 0
    while (offset < data.length) {
      const { bytesRead } = await fd.read(data, offset, data.length - offset, offset)
      if (!bytesRead) break
      offset += bytesRead
    }
    if (offset !== st.size) throw Error('Size changed during verification.')
    return data.subarray(0,offset)
  } finally { await fd.close() }
}
async function verifyFile(file, pemPath) {
  const {key,fingerprint} = decode(await read(pemPath,32768))
  const sig = await read(file + '.sig',3309)
  const bytes = await read(file,16 * 1024 * 1024)
  return {valid:sig.length === 3309 && ml_dsa65.verify(sig,bytes,key), fingerprint, size:bytes.length}
}
function demo() {
  const {message,key,signature} = require('../build/fixture.json')
  const check = str => ml_dsa65.verify(Buffer.from(signature,'base64'),Buffer.from(str),Buffer.from(key,'base64'))
  const changed = '{"refunds":"automatic"}'
  if (!check(message) || check(changed)) throw Error('Demo self-check failed.')
  return [message + '   MATCH', changed + '   REJECTED']
}
module.exports = {verifyFile,demo,decode}
