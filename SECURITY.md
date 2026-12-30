# PQStamp security model

The PQStamp Node.js package is an unaudited developer tool for signing small artifacts. It delegates ML-DSA-65 key generation and raw detached signatures to Node's crypto implementation. It has no network calls, telemetry, dependencies or installation scripts.

The [Python preview](python/) delegates signing and verification to the cryptography package. It has the same trust requirements as the Node.js API. Use the SDK in a trusted environment with a supported provider. Neither preview has an independent audit.

## Trust boundary

- Keep the signing key on a separate trusted system. The CLI writes **unencrypted PKCS#8 PEM**. It requests directory mode 0700 and file mode 0600 on POSIX. Check actual permissions and Windows ACLs. Use protected key management for sensitive workloads. Never give production signers to an agent.
- Distribute and pin the SPKI public key through a separate trusted channel. Never trust a verification key supplied by the artifact. Replace a compromised key via that trusted channel.
- Only sign artifacts you reviewed. A valid signature proves that a key signed these bytes. It does not judge the content, bind a filename, prevent rollback, enforce permissions, protect confidentiality or stop prompt injection. Sign a manifest with version, audience and expiry and enforce these fields separately when needed.
- Verify and use the same bytes in memory. Do not verify a mutable path and then reopen it as trusted input. For the CLI, use an isolated workspace without untrusted writers. Reject all errors. Limit request sizes before invoking synchronous code, and avoid large inputs on an application event loop.
- Keep Node and its crypto provider updated. Lack of runtime support is an error. No fallback to other algorithms is provided. There is no certification, independent audit or guarantee of security.

Report sensitive issues privately through the maintainer's [contact page](https://umair-portfolio-brown-one.vercel.app/). Omit real keys, customer files and personal data.

## Local migration inventory

The audit command and GitHub Action are intended for a stable local checkout. The local inventory is a limited planning aid, not a vulnerability assessment. They read only the fixed JSON inputs in [AUDIT.md](AUDIT.md) and emit only static labels, counts, and filenames. Never send a private repository, secrets or a production report with a public bug report. The action's job summary is visible to readers of the workflow run.
