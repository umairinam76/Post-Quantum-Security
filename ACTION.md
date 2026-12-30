# PQStamp on GitHub Actions

The Action reads a checked-out project and writes an inventory to the job summary. It does not run npm install, invoke a shell or execute files from the target project. Its own JavaScript runs under the runner's Node 24 runtime. It uses no tokens, network calls or external packages. GitHub handles checkout and downloading the action.

Create .github/workflows/pqstamp.yml in your application. The example uses an immutable checkout revision. The PQStamp step is pinned to the tested 0.2.0 code revision. Review any new revision before updating it.

```yaml
name: PQStamp inventory
on:
  workflow_dispatch:
  pull_request:
permissions:
  contents: read
jobs:
  inventory:
    runs-on: ubuntu-latest
    timeout-minutes: 5
    steps:
      - uses: actions/checkout@d23441a48e516b6c34aea4fa41551a30e30af803
        with:
          persist-credentials: false
      - name: Inventory Node metadata
        uses: umairinam76/Post-Quantum-Security@73be7df4153043d903bd20fd6c94da05db6073c5
        id: pqstamp
        with:
          directory: '.'
          fail-on-review: 'false'
```

Use one step per workspace. The directory must stay under GITHUB_WORKSPACE. Absolute paths, symlinks and parent directory segments are rejected. Enable the optional strict mode only after reading [the coverage limits](AUDIT.md). The job summary and outputs are written before a strict-mode failure. Malformed input fails in both modes.

Outputs are review-count, warning-count and report (a single line of JSON). Read them in subsequent steps via environment variables. Keep sensitive repositories and logs private. Avoid pull_request_target and running untrusted code with write permissions.
