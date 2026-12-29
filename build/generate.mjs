import {generateKeyPair,sign,verify} from 'pqstamp'
import {createPublicKey} from 'node:crypto'
import {writeFileSync} from 'node:fs'
import {ml_dsa65} from '@noble/post-quantum/ml-dsa.js'
const {publicKey,privateKey}=generateKeyPair()
const message='{"refunds":"approval_required"}'
const key=createPublicKey(publicKey).export({format:'raw-public'})
const sig=sign(message,privateKey)
if(!verify(message,sig,publicKey)||!ml_dsa65.verify(sig,Buffer.from(message),key)) throw Error('interop failure')
writeFileSync('build/fixture.json',JSON.stringify({message,key:key.toString('base64'),signature:sig.toString('base64')}))
