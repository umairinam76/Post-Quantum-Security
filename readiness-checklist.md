# Post-quantum readiness checklist for AI and SaaS teams

Use this as a planning worksheet. This is a defensive inventory exercise and does not certify a system. Replace the illustrative rows with internal records in a private copy. Keep credentials, customer data, key material and network details out of public issues and repositories.

## 1. Pick one data flow
- [ ] Name a product owner and system owner.
- [ ] Record retention and deletion expectations for each copy of the data, including backups.
- [ ] Establish scope with the privacy, security and operations teams.

| Example component | Owner | Evidence required | Next decision |
| --- | --- | --- | --- |
| Voice archive | Platform | Storage provider configuration report and retention policy | Confirm who can change the settings |
| Transcription integration | Vendor lead | Dated statement of supported client versions and roadmap | Request a staging tenant |
| Backup restore | Operations | Synthetic restore rehearsal and recovery time | Name a rollback owner |
| Signed client release | Release team | Supported client list and signing service documentation | Agree a compatibility matrix |

## 2. Ask each vendor
- [ ] Which product versions and endpoints are covered by the migration plan?
- [ ] Which changes require client updates? What is the support window for older clients?
- [ ] What documented configuration can be tested in staging? Who owns escalation?
- [ ] Which statements describe available functionality and which are still roadmap items?

## 3. Rehearse release and rollback
- [ ] Record the before and after configuration versions.
- [ ] Use supported libraries and synthetic data to check supported client connections, existing file access, release acceptance and restores.
- [ ] Record functional failures, operational cost, timeouts and rollback criteria.
- [ ] Demonstrate rollback and a second successful restore before approval.

## 4. Report status
For each dependency record owner, evidence date, last working test, outstanding issue and next review date. Use planned, tested in staging, deployed, or unknown. Keep unconfirmed vendor statements separate from completed tests.

Reference: [NIST Post-Quantum Cryptography](https://csrc.nist.gov/projects/post-quantum-cryptography). [Application readiness services](https://umair-portfolio-brown-one.vercel.app/post-quantum-security).
