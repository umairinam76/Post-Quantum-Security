# Review a PQStamp inventory in n8n

[Download the workflow JSON](https://raw.githubusercontent.com/umairinam76/Post-Quantum-Security/v0.2.0/n8n/PQStamp-inventory.json). In n8n, create a workflow, import the JSON file and select **Execute workflow**. The inactive example uses a manual trigger and two JavaScript Code nodes. It needs no credentials, shell commands or external requests. It was imported and executed with n8n 2.50.20.

The sample uses a report from this repository's browser demo build. The final node returns three dependencies to confirm, zero warnings and `needsReview: true`. The sample does not inspect the machine running n8n.

## Use a real report

1. Run `npx pqstamp@0.2.0 audit --json` in a project you maintain with Node.js 24.8+. Check that the command succeeded.
2. Replace **Sample PQStamp report** with a trusted data source that returns the parsed report as one JSON item per project. Connect it directly to **Summarize for review**. Pass reports as data. Never paste untrusted JSON into executable code.
3. Route items with `needsReview` set to true to a manual review queue. This flag includes missing coverage and warnings. A false result cannot certify readiness or authorize a deployment.

The last node returns counts and flags only. Upstream data may contain dependency names. Check execution retention and access before using real reports. Read the [inventory limits](../AUDIT.md). Run `node --test n8n/workflow.test.js` from the repository root to check the sample and report handling.
