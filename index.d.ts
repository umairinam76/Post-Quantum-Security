import type { KeyObject } from 'node:crypto'
import type { Buffer } from 'node:buffer'
type Data = string | Uint8Array
type Key = Data | KeyObject
/** Creates a PKCS#8 private PEM and an SPKI public PEM. */
export declare function generateKeyPair(): { privateKey: string; publicKey: string }
/** Returns a detached binary ML-DSA-65 signature over the exact input. */
export declare function sign(data: Data, privateKey: Key): Buffer
/** Returns false for a signature mismatch. Invalid keys throw. */
export declare function verify(data: Data, signature: Uint8Array, publicKey: Key): boolean
