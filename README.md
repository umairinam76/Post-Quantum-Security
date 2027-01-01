# PQStamp · Post-quantum signatures for Node.js and Python

**Would your AI app notice if someone changed its agent policy after approval?** Sign the approved bytes, then verify them before your application loads them.

[Try the browser demo](https://umairinam76.github.io/Post-Quantum-Security/) · [Try the CLI](#try-it) · [Node.js and TypeScript](#use-in-your-app) · [Security model](SECURITY.md) · [Post-quantum security roadmap](ROADMAP.md)

PQStamp signs and verifies small files with ML-DSA-65. Use it for prompts, agent policies, configuration files and release manifests. The Node.js CLI and API use built-in crypto with no runtime dependencies. The Python library uses cryptography. [Sign in Python and verify in Node.js](https://umairinam76.github.io/Post-Quantum-Security/python-nodejs/).

[Read the Node.js walkthrough on DEV](https://dev.to/umairinam/would-your-ai-agent-notice-an-edited-policy-verify-files-with-ml-dsa-in-nodejs-2j1l) · [Check the latest platform tests](https://github.com/umairinam76/Post-Quantum-Security/actions/workflows/test.yml)

[Reproduce the Python and Node.js verification benchmarks](https://umairinam76.github.io/Post-Quantum-Security/benchmarks/) · [Report an independent test](https://github.com/umairinam76/Post-Quantum-Security/issues/1)

**[AI agent security guide](https://umairinam76.github.io/Post-Quantum-Security/ai-agent-security/)** · Test an authorized lookup, a changed rule and a forbidden refund.

**Planning a migration across your app?** [Build a free readiness plan](https://umair-portfolio-brown-one.vercel.app/pqstamp?utm_source=github&utm_medium=referral&utm_campaign=readiness) or [get the inventory template](https://umair-portfolio-brown-one.vercel.app/pqstamp/inventory). The planner reads supported build metadata locally. It does not scan websites or certify security.

**Want help integrating PQStamp?** The software is free under MIT. [Umair’s optional US$750 staging pilot](https://umair-portfolio-brown-one.vercel.app/pqstamp/pilot?utm_source=github&utm_medium=referral&utm_campaign=pqstamp_pilot&utm_content=readme) covers one action in one Node.js or Python service, four automated tests and a rollout checklist.

## VS Code preview

[Install from Visual Studio Marketplace](https://marketplace.visualstudio.com/items?itemName=umairinam76.pqstamp) or run `code --install-extension umairinam76.pqstamp`. In a trusted desktop window, open **PQStamp: Run Policy Demo** in the Command Palette.

[Test the key picker and watch the 30-second demo](https://umairinam76.github.io/Post-Quantum-Security/vscode/) · [Read the source](vscode/) · [Report a test result](https://github.com/umairinam76/Post-Quantum-Security/issues/new?template=vscode.yml). Verify a saved file locally using a trusted public key. No signing keys required.

## Integration guides

[Run the MCP client and server example](examples/mcp/) · [How to check a tool request before a calendar read](https://umairinam76.github.io/Post-Quantum-Security/mcp/). Seven tests, in-memory transport, no API key.

[OpenAI Responses](https://umairinam76.github.io/Post-Quantum-Security/openai/) · [LangChain](https://umairinam76.github.io/Post-Quantum-Security/langchain/) · [Express](https://umairinam76.github.io/Post-Quantum-Security/express/) · [Next.js](https://umairinam76.github.io/Post-Quantum-Security/nextjs/)

**Python 3.10+** · Install the [Python SDK preview from PyPI](https://pypi.org/project/pqstamp/0.1.0/) in a virtual environment.

```sh
python -m pip install pqstamp==0.1.0
```

Sign a policy in Python and verify it in Node.js, or go the other way. Both services must use the exact same bytes. [See the Python examples](python/).

See the [standalone Action](https://github.com/umairinam76/pqstamp-action) to inventory dependencies in CI.

[ReachFlyAI local staging case study](https://umairinam76.github.io/Post-Quantum-Security/reachflyai/) · Ten synthetic tests covering signed routing policies and fallback behavior.

## Try it

**[Open the interactive policy lab](https://umairinam76.github.io/Post-Quantum-Security/)** to change one refund rule and verify the original signature without an install. PQStamp signed the sample in Node.js. A separate browser verifier checks your edits locally.

On Node.js 24.8+ with ML-DSA-65 support, try it in a terminal with npm. No project setup required.

```sh
npx pqstamp@0.2.0 demo
```

The demo signs an example policy, changes the policy and checks both versions. Its disposable keys stay in memory.

![PQStamp accepts the signed policy that requires refund approval and rejects the edit that allows automatic refunds.](docs/pqstamp-demo.svg)

## Install in your project

[View the package on npm](https://www.npmjs.com/package/pqstamp) · [Read the v0.2.0 release notes](https://github.com/umairinam76/Post-Quantum-Security/releases/tag/v0.2.0)

```sh
npm install pqstamp
```

For reproducible builds, run `npm install --save-exact pqstamp@0.2.0` and keep your lockfile. You can also [review the source for this release](https://github.com/umairinam76/Post-Quantum-Security/tree/v0.2.0).

## Inventory a Node.js project

Run this in a project you maintain to see recognized dependencies and declared algorithms that may need review for a post-quantum migration.

```sh
npx pqstamp@0.2.0 audit
npx pqstamp@0.2.0 audit ./services/orders --json
```

After installation the inventory works offline. It reads selected JSON metadata in one directory and never executes project code. A dependency in a lockfile may be unused. A blank report cannot establish security or migration readiness. Use `--fail-on-review` to exit with status 1 when review items or coverage warnings remain.

[Coverage and sample configuration](https://github.com/umairinam76/Post-Quantum-Security/blob/main/AUDIT.md) · [GitHub Action setup](https://github.com/umairinam76/Post-Quantum-Security/blob/main/ACTION.md) · [Compare two releases in n8n and download a CSV queue](n8n/release-review.md)

## Sign your first policy

In an empty project with the package installed, run these commands. The first creates the example file only if it does not exist.

```sh
node -e "require('node:fs').writeFileSync('policy.json',JSON.stringify({refunds:'approval_required'}),{flag:'wx'})"
npx --no-install pqstamp init
npx --no-install pqstamp sign policy.json
npx --no-install pqstamp verify policy.json
```

The CLI saves the detached signature in `policy.json.sig`. Add one space to the policy, save it and verify again. The command exits with status 1 because even whitespace changes the signed bytes.

| Command | Behavior |
| --- | --- |
| `audit [directory] [--json] [--fail-on-review]` | Report selected project metadata for migration planning |
| `demo` | Self-check with disposable keys |
| `init [directory]` | Create a new directory containing private.pem and public.pem. Defaults to ~/.pqstamp |
| `public` | Print the default public key |
| `sign FILE [--key private.pem]` | Create FILE.sig without overwriting a previous signature |
| `verify FILE [--key public.pem]` | Verify FILE.sig against the trusted key |
| `--help`, `--version` | Show usage or the installed version |

For signature verification, exit 0 means success, 1 means signature mismatch and 2 means an input or runtime error. Treat every nonzero verification exit as a failure. The CLI accepts regular files up to 16 MiB. Re-signing requires a new filename or moving the previous signature first.

## Use in your app

ES modules and TypeScript can use named imports. CommonJS can use `const { verify } = require('pqstamp')`.

```js
import { readFileSync } from 'node:fs'
import { verify } from 'pqstamp'

const bytes = readFileSync('policy.json')
const signature = readFileSync('policy.json.sig')
const trustedKey = readFileSync('/trusted/public.pem')
if (!verify(bytes, signature, trustedKey)) throw new Error('Policy rejected')
const policy = JSON.parse(bytes.toString('utf8'))
// Apply application-specific schema and permission checks here.
```

[File verification example](example.mjs) · [Tests](test.js)

For signing in a separate trusted process:

```js
import { generateKeyPair, sign, verify } from 'pqstamp'
const { publicKey, privateKey } = generateKeyPair()
const approved = 'Ask before issuing a refund.'
const signature = sign(approved, privateKey)
console.log(verify(approved, signature, publicKey)) // true
console.log(verify('Issue every refund.', signature, publicKey)) // false
```

Data may be a UTF-8 string, Buffer or Uint8Array. Keys are PEM strings, PEM bytes or Node KeyObjects. Signatures are raw 3,309-byte values. Invalid keys throw. Never send private keys to a browser or AI model.

## Try an AI agent tool allowlist

[Save this three-test example as `agent-tools.test.mjs`](https://gist.github.com/umairinam76/40549fc28e5f19ab15f254d9fcf917f8) in a project with PQStamp installed. Run it with Node's built-in test runner.

```sh
node --test agent-tools.test.mjs
```

The first test permits order lookup. The second catches an edit that adds a refund tool to the policy. The third denies a refund even when the signature is valid, because the approved policy only permits lookups. No agent, account or live API is needed.

## Framework examples and measurements

Run five [integration tests](examples/README.md) with Node.js. No API keys or live model calls are required.

- [OpenAI Responses](examples/openai.mjs) and [LangChain tools](examples/langchain.mjs) check a tool policy again at dispatch.
- [Express](examples/express.mjs) and [Next.js](examples/app/api/policy/route.js) return HTTP 403 if the policy fails verification.
- [Performance measurements and reproducible benchmark](examples/BENCHMARK.md) · [Independent review checklist](examples/REVIEW.md)

## Compatibility and limits

A Node runtime with ML-DSA-65 is required. JavaScript is portable across supported Node platforms. Direct browser, edge and non-Node runtimes are outside this package's scope. Other languages can use the CLI exit code or an interoperable verifier. Check the actual runtime with `pqstamp demo`.

This is a developer preview. It verifies integrity and signer authenticity against a pinned key. It cannot encrypt data, ensure a policy is safe, prevent replay or secure the rest of your system. See [security guidance](SECURITY.md) before use.

## Tried the demo?

[Share a working result](https://github.com/umairinam76/Post-Quantum-Security/issues/1), [report a setup problem](https://github.com/umairinam76/Post-Quantum-Security/issues/new?template=compatibility.yml) or [suggest an integration](https://github.com/umairinam76/Post-Quantum-Security/issues/new). Include your OS, `node -v`, and what you expected. Use synthetic examples only. Never post keys, proprietary prompts or production logs. For sensitive reports, follow [SECURITY.md](SECURITY.md).

## Reproduce the checks

Run `npm test` in the repository. To include the seventh test with OpenSSL 3.5+, run `PQSTAMP_OPENSSL=1 npm test` in a POSIX shell. The test verifies signatures in both directions. Development checks ran on Linux with Node 24.8.0 and 24.24.0 and OpenSSL 3.5.10.

- [NIST FIPS 204](https://csrc.nist.gov/pubs/fips/204/final) and [Node crypto](https://nodejs.org/api/crypto.html)
- [Original learning roadmap and Python inventory lab](ROADMAP.md) · [Readiness checklist](readiness-checklist.md)

Built by [Umair Inam](https://github.com/umairinam76) · [Post-quantum migration readiness](https://umair-portfolio-brown-one.vercel.app/post-quantum-security?utm_source=github&utm_medium=referral&utm_campaign=pqstamp) · [Engineering consultation](https://calendly.com/umairinam76/30min)

[MIT](LICENSE) for PQStamp. The existing learning materials and Python inventory are separate.
