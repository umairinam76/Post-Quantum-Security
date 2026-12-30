# PQStamp for Python

Sign exact bytes in Python and verify them in Node.js, or reverse the direction. This preview uses the cryptography library's ML-DSA-65 support. It supports raw detached signatures, PKCS#8 private PEM and SPKI public PEM. It has no network calls or key storage. The Node inventory command is separate.

## Install the Python SDK

Use a fresh Python 3.10+ virtual environment. The Python package has its own release version, independent of the Node.js package.

```sh
python -m pip install pqstamp==0.1.0
```

## Install from a checkout

Use Python 3.10+ and a cryptography 50+ installation with ML-DSA support. From the root of a reviewed checkout, use a fresh virtual environment.

```sh
python -m pip install ./python
```

This is a developer preview without an independent security audit.

## Try it

```python
from pqstamp import generate_key_pair, sign, verify

secret, trusted = generate_key_pair()
policy = b'{"refunds":"approval_required"}'
signature = sign(policy, secret)
assert verify(policy, signature, trusted)
assert not verify(policy + b" ", signature, trusted)
```

The private key is unencrypted. Use disposable keys here. Keep a real signing key off the verifying server and provision the trusted public key separately. Do not print or commit the private PEM. Handle key-loading errors as failures. Check the same bytes you parse, validate the policy schema and enforce authorization and freshness independently.

## Verify a file signed by the Node CLI

```python
from pathlib import Path
from pqstamp import verify

data = Path("policy.json").read_bytes()
sig = Path("policy.json.sig").read_bytes()
trusted = Path("trusted/public.pem").read_bytes()
if not verify(data, sig, trusted):
    raise SystemExit("Policy rejected")
```

Use small, bounded local files. Text input is encoded as UTF-8 with no normalization. Signature mismatches return False. Invalid keys raise errors. No encryption, revocation or application-level authorization is provided.

For the cross-runtime suite, install the package, then from the repository root run `python -m unittest discover -s python/tests -v` with Node.js 24.8+ and ML-DSA-65 support. See [the security model](https://github.com/umairinam76/Post-Quantum-Security/blob/main/SECURITY.md). Independent review is welcome.
