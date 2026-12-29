# Verify AI tool policies in Node.js

Use a local checkout on Node.js 24.8+ with ML-DSA-65 support. From this directory, run:

```sh
npm ci --ignore-scripts
npm test
```

The five tests use ephemeral signing keys, a loopback HTTP listener and synthetic order data. No model account, production secret or billable API call is needed. Dependencies belong to this example project only.

| Integration | What to reuse |
| --- | --- |
| [OpenAI Responses](openai.mjs) | Check the policy before giving the model a tool. Recheck it at dispatch, validate the tool request and bind the callback to the authenticated user's own order. The test uses a mock fetch with the real SDK. |
| [LangChain](langchain.mjs) | Build a tool and verify again on every invocation. |
| [Express](express.mjs) | Pass a trusted loader to createApp. The example serves a synthetic status at GET /policy. |
| [Next.js](app/api/policy/route.js) | Use a dynamic Node route. GET /api/policy returns 403 on missing, edited or denied policy. |

### Run the Next.js example locally

These commands use a fresh POSIX shell in this directory. Use only disposable test keys for this exercise. The CLI writes the private key unencrypted.

```sh
keys=$(mktemp -d)
npx --no-install pqstamp init "$keys/test"
node -e "require('node:fs').writeFileSync('policy.json',JSON.stringify({version:1,tools:['lookup_order']}),{flag:'wx'})"
npx --no-install pqstamp sign policy.json --key "$keys/test/private.pem"
PQSTAMP_TRUSTED_PEM="$keys/test/public.pem" npm run dev
```

Visit http://127.0.0.1:3000/api/policy. Add one space to policy.json and reload. Expect 403. Stop the server, then remove the disposable directory and local test artifacts. Never commit private keys.

### Before adapting this code

[policy.mjs](policy.mjs) expects a small local policy and signature on trusted server storage. Supply the pinned public key path via server configuration. Use bounded immutable inputs, enforce user and tenant access separately, and restrict the signing service. The synchronous file loads here favor clarity. For high throughput, verify on an atomic policy update and invalidate stale snapshots. A schema version is not a freshness check. Design your own revocation and rollback controls.

[Reproduce the benchmark](BENCHMARK.md) · [Review checklist](REVIEW.md) · [Project security model](../SECURITY.md)
