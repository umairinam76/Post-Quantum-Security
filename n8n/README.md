# Review a PQStamp inventory in n8n

## Route reports to two destinations

[Download the routing workflow](https://raw.githubusercontent.com/umairinam76/Post-Quantum-Security/main/n8n/PQStamp-review-routing.json) and import it into n8n. Choose **Execute workflow**. In n8n 2.50.20 the included example sent three items for confirmation to **Queue for human review**. The template starts inactive. No credentials are required.

Paste a parsed report into **Sample PQStamp report** using the Edit Fields node's JSON mode. This version needs no code edits. Use only trusted reports. The IF node directs reports with warnings, missing coverage or pending review items to the review branch. Other reports go to **Record summary only**. Both destinations are placeholders. Replace them with your own internal tools after checking data handling and retention.

To try the second path, supply this synthetic report in the Edit Fields node and run again.

```json
{"schemaVersion":1,"inputs":["package.json"],"findings":[],"warnings":[],"reviewCount":0}
```

## Minimal example for a single summary

[Download the workflow JSON](https://raw.githubusercontent.com/umairinam76/Post-Quantum-Security/v0.2.0/n8n/PQStamp-inventory.json). In n8n, create a workflow, import the JSON file and select **Execute workflow**. The inactive example uses a manual trigger and two JavaScript Code nodes. It needs no credentials, shell commands or external requests. It was imported and executed with n8n 2.50.20.

The sample uses a report from this repository's browser demo build. The final node returns three dependencies to confirm, zero warnings and `needsReview: true`. The sample does not inspect the machine running n8n.

## Use a real report

1. Run `npx pqstamp@0.2.0 audit --json` in a project you maintain with Node.js 24.8+. Check that the command succeeded.
2. Replace **Sample PQStamp report** with a trusted data source that returns the parsed report as one JSON item per project. Connect it directly to **Summarize for review**. Pass reports as data. Never paste untrusted JSON into executable code.
3. Route items with `needsReview` set to true to a manual review queue. This flag includes missing coverage and warnings. A false result cannot certify readiness or authorize a deployment.

The last node returns counts and flags only. Upstream data may contain dependency names. Check execution retention and access before using real reports. Read the [inventory limits](../AUDIT.md). Run `node --test n8n/workflow.test.js` from the repository root to check the sample and report handling.
