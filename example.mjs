// Usage: node example.mjs policy.json /trusted/public.pem
import { readFileSync } from 'node:fs'
import { verify } from 'pqstamp'
const [, , file, trustedKey] = process.argv
if (!file || !trustedKey) throw new Error('Provide a policy and a pinned public key path')
const raw = readFileSync(file)
const signature = readFileSync(file + '.sig')
if (!verify(raw, signature, readFileSync(trustedKey))) {
  throw new Error('Refusing to load an unverified policy')
}
// Use exactly the bytes that passed verification. Validate the schema separately.
const policy = JSON.parse(raw.toString('utf8'))
if (policy.refunds !== 'approval_required') throw new Error('Unexpected refund policy')
console.log('Verified policy requires approval')
