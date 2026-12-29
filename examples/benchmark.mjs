import { performance } from 'node:perf_hooks'
import { cpus } from 'node:os'
import { generateKeyPair, sign, verify } from 'pqstamp'
import { createPrivateKey, createPublicKey } from 'node:crypto'
const pair=generateKeyPair()
const pub=createPublicKey(pair.publicKey), priv=createPrivateKey(pair.privateKey)
console.log(process.version,process.platform,process.arch,cpus()[0].model,process.versions.openssl)
console.log('bytes | operation | p50 ms | p95 ms')
for(const size of [1024,65536,1048576]){
  const data=Buffer.alloc(size,65),sig=sign(data,priv)
  for(const [name,fn] of [
    ['sign (KeyObject)',()=>sign(data,priv)],
    ['verify (KeyObject)',()=>verify(data,sig,pub)],
    ['verify (PEM)',()=>verify(data,sig,pair.publicKey)]
  ]){
    const samples=[]
    for(let i=-30;i<300;i++){
      const start=performance.now()
      const result=fn()
      const ms=performance.now()-start
      if(!result || (name.startsWith('sign') && !verify(data,result,pub))) throw Error('unexpected result')
      if(i>=0)samples.push(ms)
    }
    samples.sort((a,b)=>a-b)
    console.log([size,name,samples[149].toFixed(3),samples[284].toFixed(3)].join(' | '))
  }
}
