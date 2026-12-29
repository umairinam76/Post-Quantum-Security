# Independent review checklist

PQStamp is an unaudited developer preview. These are review requests for an independent engineer, not the findings of an audit.

1. Record the exact package, integrity value, Node build, OpenSSL provider, OS and architecture. Compare the tarball to the published release source. Examine lifecycle scripts and dependencies.
2. Verify interoperability with an independent implementation using non-sensitive fixtures. Confirm that each integration consumes the exact bytes it checked and treats every verification error as a denial.
3. Review key provisioning, file permissions and rotation. Confirm the public key is pinned independently, the runtime cannot sign, and the signing service requires approval.
4. Check policy freshness, tenant binding, schema validation and end-user authorization independently of file authenticity. Exercise missing keys, invalid JSON, normal edits and old signed policies in isolated fixtures.
5. Review size limits, resource budgets, concurrency and deployment rollback. Confirm logs omit private keys, prompts and customer content.
6. Document scope, reviewer independence, versions, evidence, limitations and remediation owners. Use the [private reporting route](../SECURITY.md) for sensitive issues.

The static browser demo bundles a test key alongside a test message and runs a separate verifier. Treat it as an illustration, never as a trust anchor.
