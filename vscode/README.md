# PQStamp for VS Code

Does the saved policy still match what was signed? Check a local file and its adjacent raw `.sig` with an independently trusted ML-DSA-65 public key. The extension uses the bundled @noble/post-quantum verifier. It runs on demand, has no telemetry and does not sign or run workspace code.

## Try the preview

1. In desktop VS Code 1.95 or newer, open **Extensions → … → Install from VSIX**. Select the [preview package](https://umairinam76.github.io/Post-Quantum-Security/vscode/).
2. In a trusted window open the Command Palette and choose **PQStamp: Run Policy Demo**. Look for MATCH on the original and REJECTED on the edited refund policy.
3. For your own files, open a saved local file such as `policy.json`. Place its raw detached signature at `policy.json.sig`. Choose **PQStamp: Verify Saved File** and select a public PEM from a trusted source outside the project. Never select a private key.
4. Compare the displayed SPKI DER SHA-256 fingerprint with a trusted record. Check again after edits. A match applies to the disk snapshot at the time of the check. Your application must still enforce authorization, revision and expiry when loading a policy.

No signing keys or external Node installation are needed for the demo. Local regular files only, up to 16 MiB. No support for remote workspaces, virtual documents or unsaved changes. Preview with no independent security audit. [Share a test result](https://github.com/umairinam76/Post-Quantum-Security/issues/1) using synthetic data only.

## Build from a repository checkout

From the vscode directory, use Node.js 24.8+ with ML-DSA-65 support. Run `npm ci --ignore-scripts`, `npm test` and `npx @vscode/vsce@4.1.1 package --no-dependencies`. The build includes the public example from ../build/fixture.json. The tests use the root package as an independent signing implementation. To exercise activation in a clean desktop window, launch Code with `--extensionDevelopmentPath=<absolute vscode directory> --extensionTestsPath=<absolute path to host-test.cjs>` after building.
