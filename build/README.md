# Static policy lab

In this directory, run `npm ci --ignore-scripts`, then `sh rebuild.sh`. Serve ../docs locally. The browser verifies a sample Node-generated signature with @noble/post-quantum and does not send input to a server. No external runtime scripts.

The fixture is public test material. To replace it, run `node build/generate.mjs` from the repository root with Node 24.24 and then rebuild. This generates a fresh in-memory key pair and saves only the public key, message and signature. The compiled bundle is separate from the npm package.
