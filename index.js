'use strict'
const crypto = require('node:crypto')
const algorithm = 'ml-dsa-65'
function bytes(data) {
  if (typeof data === 'string') return Buffer.from(data, 'utf8')
  if (!ArrayBuffer.isView(data) || !(data instanceof Uint8Array)) {
    throw new TypeError('Pass a UTF-8 string, Buffer or Uint8Array')
  }
  return data
}
function requireKey(value, type) {
  let key = value
  if (!(key instanceof crypto.KeyObject)) {
    const pem = Buffer.from(bytes(value)).toString('utf8').trim()
    const label = type.toUpperCase() + ' KEY'
    if (!pem.startsWith('-----BEGIN ' + label + '-----') ||
        !pem.endsWith('-----END ' + label + '-----') ||
        pem.indexOf('-----BEGIN ', 1) !== -1) {
      throw new TypeError('Expected one ' + type + ' PEM key')
    }
    key = type === 'private' ? crypto.createPrivateKey(pem) : crypto.createPublicKey(pem)
  }
  if (key.type !== type || key.asymmetricKeyType !== algorithm) {
    throw new TypeError('Expected an ML-DSA-65 ' + type + ' key')
  }
  return key
}
function generateKeyPair() {
  return crypto.generateKeyPairSync(algorithm, {
    privateKeyEncoding: {type: 'pkcs8', format: 'pem'},
    publicKeyEncoding: {type: 'spki', format: 'pem'}
  })
}
function sign(data, privateKey) {
  return crypto.sign(null, bytes(data), requireKey(privateKey, 'private'))
}
function verify(data, signature, publicKey) {
  const key = requireKey(publicKey, 'public')
  if (!(signature instanceof Uint8Array) || signature.byteLength !== 3309) return false
  return crypto.verify(null, bytes(data), key, signature)
}
exports.generateKeyPair = generateKeyPair
exports.sign = sign
exports.verify = verify
