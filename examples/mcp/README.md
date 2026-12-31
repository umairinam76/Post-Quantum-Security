# Check a signed policy at MCP tool dispatch

The example connects a real MCP SDK client and server using an in-memory transport. No model, credentials, network service or calendar is involved. The availability provider is a test double. Use a Node.js runtime with ML-DSA-65 support (tested on Node 24.24.0).

```sh
git clone --depth 1 https://github.com/umairinam76/Post-Quantum-Security.git
cd Post-Quantum-Security/examples/mcp
npm ci --ignore-scripts
npm test
```

The first test allows one synthetic read. Six denials leave the provider call log empty. Try changing the expected revision in the fixture and observe which assertion changes.

| Input | Expected behavior |
| --- | --- |
| Current approved policy and north location | Return a single synthetic slot |
| Tool added after signing | Deny before reading |
| Signed revision 6 with 7 required | Deny before reading |
| Empty allowed tool list | Deny before reading |
| South location outside caller scope | Deny before reading |
| Unrecognized tool in signed data | Deny before reading |
| Missing approval | Deny before reading |

The fixture signs in memory for convenience. Keep signing outside the real server. Provision the trusted public key and active revision independently of the policy file. Resolve caller identity from a verified session, scope each request to its tenant and recheck authorization in the data layer. The example assumes synchronous policy reads and permission checks. Do not replace them with async functions without awaiting and validating their results. This demo does not authenticate clients, provide a network transport, prevent every replay or authorize calendar writes.

[Read the walkthrough](https://umairinam76.github.io/Post-Quantum-Security/mcp/) · [Review the tests](server.test.mjs) · [Report a reproducible issue](https://github.com/umairinam76/Post-Quantum-Security/issues/1). Use synthetic details only.
