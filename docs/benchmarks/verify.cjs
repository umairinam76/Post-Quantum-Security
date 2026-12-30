// Run in a clean directory with pqstamp@0.2.0 installed. No keys are written.
const { generateKeyPair, sign, verify } = require('pqstamp')
const { platform, arch, version, hrtime } = process
const { privateKey, publicKey } = generateKeyPair()
console.log(JSON.stringify({runtime: version, platform, arch, package: 'pqstamp@0.2.0'}))
for (const bytes of [1024, 65536]) {
  const data = Buffer.alloc(bytes, 97)
  const signature = sign(data, privateKey)
  if (verify(Buffer.from('changed'), signature, publicKey)) throw Error('invalid control')
  function once () {
    const start = hrtime.bigint()
    const ok = verify(data, signature, publicKey)
    const elapsed = Number(hrtime.bigint() - start) / 1e6
    if (!ok) throw Error('verification failed')
    return elapsed
  }
  for (let i = 0; i < 100; i++) once()
  const ms = Array.from({length: 1000}, once).sort((a, b) => a - b)
  console.log(JSON.stringify({bytes, n: ms.length, median_ms: (ms[499] + ms[500]) / 2, p95_ms: ms[949]}))
}
