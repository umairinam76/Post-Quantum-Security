# Compare two PQStamp inventories in n8n

[Download the workflow JSON](https://raw.githubusercontent.com/umairinam76/Post-Quantum-Security/main/n8n/PQStamp-release-review.json)

Import the inactive workflow into n8n and choose **Execute workflow**. Submit both prefilled samples to download a four-row CSV. You should see two additions, a carried dependency and a removal to confirm. No external API or account credentials are required.

## Use your own reports

1. Work with two trusted checkouts of the same Node.js service. Run `npx pqstamp@0.2.0 audit . --json` locally in each checkout, after checking the package and the runtime requirements in the [project README](../README.md). Paste only the resulting reports into the private test form. Keep the original reports locally.
2. Put the earlier report in Baseline and the later one in Current. Limit each report to 100,000 characters and 500 findings. Only version 1 reports with supported source and component labels are accepted. The workflow checks review counts before collapsing repeated source and component pairs. Conflicting priorities within a report stop the comparison.
3. Open the CSV. Review missing inputs and warnings first. The review window is in calendar days from submission. A zero means review today. Change teams and target days in **Assign review owners and compare releases** to match your process.
4. Reconcile each task against the release diff. A disappearing component can indicate a scope change. The workflow flags it as unknown if an input disappears or either report contains warnings. An unchanged record-only entry needs no task. A quiet release still produces a receipt.

Keep the form private. Before enabling persistent use, configure restricted access and suitable execution retention. The CSV contains fixed labels and counts. The original submissions can remain in n8n execution history. No tickets, emails, approvals, closures or production changes are made. Reports describe a limited inventory. They cannot establish application security.

## Reproduce the tests

Use Node.js to run `node --test n8n/release-review.test.cjs` from the repository root. This executes the two embedded Code nodes against synthetic cases. To test the form separately, submit a malformed report, check the correction screen, then run the prefilled pair and inspect the downloaded CSV.
