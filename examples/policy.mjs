// Use a trusted public key provisioned separately from the release bundle.
// Never let an HTTP caller choose the trusted key or file paths.
import { verify } from 'pqstamp'
import { readFileSync } from 'node:fs'

export function approvedTools(input, signature, trustedKey) {
  const bytes = Buffer.from(input)
  if (!verify(bytes, signature, trustedKey)) throw Error('Unverified policy')
  const policy = JSON.parse(bytes.toString('utf8'))
  if (policy?.version !== 1 || !Array.isArray(policy.tools) ||
      !policy.tools.every(name => name === 'lookup_order')) throw Error('Unexpected policy')
  return new Set(policy.tools)
}

export function loadTools() {
  const keyPath = process.env.PQSTAMP_TRUSTED_PEM
  if (!keyPath) throw Error('Configure PQSTAMP_TRUSTED_PEM')
  return approvedTools(readFileSync('policy.json'), readFileSync('policy.json.sig'), readFileSync(keyPath))
}
export function requireLookup(readTools) {
  if (!readTools().has('lookup_order')) throw Error('Tool denied')
}
