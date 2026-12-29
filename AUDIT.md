# PQStamp audit · a local migration inventory

Run inside a Node.js project on Node 24.8 or newer. No project setup, credentials or npm token required. The initial npm download needs a network connection. The installed checker works offline.

```sh
npx pqstamp@0.2.0 audit
npx pqstamp@0.2.0 audit ./services/orders --json
```

To install once and run from the project's dependencies:

```sh
npm install --save-exact pqstamp@0.2.0
npx --no-install pqstamp audit --json > inventory.json
```

Use a new output filename. Shell redirection can overwrite files. The checker itself never writes to the target. Do not use a report as the sole basis for compliance, purchasing, cryptographic changes or deployment approval.

## What gets read

Only the selected directory, never an automatic recursive scan. Run once per workspace. The results describe declarations, not observed runtime use.

| Input | What is recorded |
| --- | --- |
| package.json | Recognized direct, optional, peer and dev dependencies, npm aliases, and the optional pqstamp configuration block |
| package-lock.json and npm-shrinkwrap.json | Additional known names in npm v2/v3 lockfiles, grouped by file. Lock-only entries may be development or unused dependencies. Both files are included if both exist. |
| config.json, crypto.json and pqstamp.json | Recognized algorithm declarations in selected fields. Put a non-secret declaration in pqstamp.json when the effective settings live elsewhere. |

An example pqstamp.json for an application using signed tokens and file signatures:

```json
{"auth":{"jwt":{"alg":"RS256"}},"signing":{"algorithm":"ML-DSA-65"}}
```

Use only declarations that describe your actual system. Declaring an algorithm does not enable it. The example produces PLAN for RSA and VALIDATE for ML-DSA. Neither label is a vulnerability finding.

- **PLAN** — Confirm public-key usage with the owner. Record the purpose, protected data lifetime, vendor roadmap and interoperability requirements before deciding migration order.
- **CONFIRM** — A known dependency or unclassified field needs human review. Presence alone cannot establish usage.
- **VALIDATE** — A post-quantum or hybrid declaration needs implementation and interoperability evidence.
- **RECORD** — Inventory a recognized symmetric or MAC declaration separately.

The allowlist is in [audit.js](https://github.com/umairinam76/Post-Quantum-Security/blob/main/audit.js). Supported field names are alg, algorithm, algorithms, signingAlgorithm, keyAlgorithm, keyType, namedCurve, group and groups. The checker follows up to three levels of jwt, jose, auth, crypto, tls, signing, encryption, security and keys objects. Repeated family declarations in one input are counted once. Package versions and arbitrary input values are not printed.

Only use a stable local checkout you control. Each allowed file must be a regular, unlinked UTF-8 JSON object up to 1 MiB, or 16 MiB for lockfiles. The whole selected JSON file is parsed in memory. No shell scripts, dependencies or JavaScript configs are loaded. No .env files, key files, certificates, node_modules, source code or network endpoints are inspected. Other lockfile formats, built-in crypto and remote services require a separate review. Reports can still reveal which tools you use. Keep reports private where appropriate.

## Exit codes and automation

By default exit 0 means a report was produced, even with findings or warnings. With `--fail-on-review`, any PLAN, CONFIRM or VALIDATE entry or coverage warning returns 1. RECORD alone does not. Exit 2 means the input could not be processed. Treat errors and empty coverage as unknown.

A zero exit code never proves readiness. Prefer the default advisory mode until you understand your inventory. See the [GitHub Action guide](https://github.com/umairinam76/Post-Quantum-Security/blob/main/ACTION.md) for CI setup.

Reference material: [NIST migration project](https://www.nccoe.nist.gov/projects/migration-post-quantum-cryptography) · [Project security model](https://github.com/umairinam76/Post-Quantum-Security/blob/main/SECURITY.md).
