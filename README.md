# Post Quantum Security — Practical Learning Roadmap

**Post-quantum cryptography (PQC), crypto-agility and migration readiness for software engineers.** Maintained by Umair Inam (Muhammad Umair).

[Use the SaaS readiness checklist](./readiness-checklist.md) to record owners, vendor evidence, compatibility tests and rollback decisions.

## What is post-quantum security?

PQC is cryptography designed to resist attacks from both classical and future quantum computers. A sufficiently capable quantum computer would threaten important public-key constructions such as RSA and elliptic-curve cryptography. PQC is not a replacement for secure authentication, authorization, endpoint protection, sound key management or application security. It is one part of a broader security strategy; no system should be described as guaranteed quantum-proof.

## Learn the foundations first

| Stage | Topics | Deliverable |
| --- | --- | --- |
| 1 | Discrete math, modular arithmetic, probability, basic linear algebra | Explain confidentiality, integrity, signatures and key exchange |
| 2 | Symmetric encryption, AEAD, hashes, MACs, PKI, TLS, key lifecycle | Trace trust and key flow in a sandbox HTTPS application |
| 3 | Quantum computing basics; Shor and Grover at a conceptual level; harvest-now-decrypt-later risk | Threat model distinguishing public-key exposure and long-lived sensitive data |
| 4 | Lattice-based and hash-based cryptography; NIST PQC standards | Compare KEM versus signature use cases |
| 5 | Vetted cryptographic libraries, test vectors, performance, interoperability and side-channel awareness | Local sandbox benchmark and negative tests |
| 6 | Cryptographic asset inventory, vendor readiness, crypto-agility, rollout and rollback | Prioritized migration plan with system owners and evidence |
| 7 | Secure SaaS and AI application design | Capstone readiness assessment, guarded integrations and deployment checklist |

## Standards to study

| Standard | Algorithm | Purpose |
| --- | --- | --- |
| [FIPS 203](https://csrc.nist.gov/pubs/fips/203/final) | ML-KEM | Key establishment; not a standalone file encryption scheme |
| [FIPS 204](https://csrc.nist.gov/pubs/fips/204/final) | ML-DSA | Digital signatures for authenticity and integrity |
| [FIPS 205](https://csrc.nist.gov/pubs/fips/205/final) | SLH-DSA | Stateless hash-based digital signatures |

NIST published these initial standards in 2024. Check current guidance, errata, protocol profiles and library support before adopting them. Implementations and deployments have distinct compliance and validation requirements; using an algorithm name does not make a product certified.

## Practical labs (local, authorized, synthetic data)

1. **Cryptographic inventory:** map a demo SaaS system's TLS, identity tokens, signed artifacts, encryption-at-rest keys, backups and third-party dependencies. Record algorithms, purpose, owner, provider, data-retention horizon and replacement path. Identify unknowns.
2. **KEM and signature exercise:** use a maintained library's documented examples and published test vectors. Verify matching shared secrets, successful signature verification, rejection of tampered messages, and error handling. Never implement primitives for production from scratch or log secrets.
3. **Benchmark:** compare supported classical/PQC choices in a controlled test environment. Record library version, algorithm parameters, hardware, key/ciphertext/signature size, p50/p95 execution time, test count and failure rates. Avoid presenting these as production measurements.
4. **Crypto-agility:** isolate algorithm choices in an explicitly versioned policy. Test backward compatibility and failure behavior; reject unexpected algorithms and downgrade attempts. Use standardized protocol implementations instead of designing your own hybrid construction.
5. **Migration plan:** identify long-lived confidential data, high-impact trust chains and vendor dependencies. Prioritize by risk and feasibility. Define owner, compatibility tests, staged rollout, rollback policy and verification evidence.

## Example inventory template

| Asset | Cryptographic purpose | Current algorithm/provider | Data lifetime | Owner | Migration status |
| --- | --- | --- | --- | --- | --- |
| Sandbox API | TLS key establishment | Verify actual configuration | Defined by data classification | Platform | Discover |
| Sandbox artifact signing | Supply-chain integrity | Verify signed artifacts | Release lifetime | DevOps | Discover |
| Demo identity provider | Token signatures | Verify provider support | Session/token lifetime | Identity | Discover |

## Applying PQC readiness to AI and SaaS

- Map transport encryption across model providers, tools, APIs and vector stores, not only your own frontend.
- Inventory document storage, backups, signing keys and customer-controlled keys; document vendor boundaries.
- Keep model tool permissions scoped; enforce tenant isolation and approvals independently of cryptography.
- Redact logs, audit privileged operations, use managed key lifecycle controls and test recovery.
- Evaluate protocol compatibility and production key management before a migration; engage qualified cryptographers for high-assurance deployments.

## Reading and references

- [NIST Post-Quantum Cryptography project](https://csrc.nist.gov/Projects/Post-Quantum-Cryptography)
- [NIST 2024 standards announcement](https://csrc.nist.gov/News/2024/postquantum-cryptography-fips-approved)
- [Open Quantum Safe project](https://openquantumsafe.org/) — research and interoperability experiments; assess production suitability separately.
- [Post-quantum readiness for AI SaaS](https://umair-portfolio-brown-one.vercel.app/blog/post-quantum-readiness-ai-saas)
- [Security research and scope](https://umair-portfolio-brown-one.vercel.app/research)
- [Forward Deployed Engineer roadmap](https://github.com/umairinam76/Forward-Deployed-Engineer)

## Readiness checklist

- [ ] Can distinguish key establishment from encryption and signatures.
- [ ] Can explain the risk to current public-key systems and data-retention implications.
- [ ] Can produce an asset inventory and evidence-based migration plan.
- [ ] Can benchmark library implementations and document limitations.
- [ ] Can test compatibility, controlled failure, rollback and trust boundaries.
- [ ] Understands that learning labs are not audits, compliance attestations or certifications.

This independent educational roadmap does not assert that any listed project has undergone a post-quantum security audit or is certified quantum-resistant.

## Connect with Umair Inam

I'm a Forward Deployed AI Engineer, senior software engineer and technical founder at CodeSync Labs and ReachFlyAI. If you're building a production AI system, modernizing a SaaS product, or exploring crypto-agility, let's discuss the workflow, constraints and measurable outcome.

- [Professional portfolio](https://umair-portfolio-brown-one.vercel.app/)
- [Book a 30-minute discussion](https://calendly.com/umairinam76/30min)
- [Hire on Upwork](https://www.upwork.com/freelancers/~01d25155cf2184ac9c)
- [LinkedIn](https://www.linkedin.com/in/umair-inam-b1a064158/)
- [GitHub](https://github.com/umairinam76)
- [CodeSync Labs](https://www.codesynclabsdev.com/)
- [ReachFlyAI](https://reachflyai.com/)

If this guide helps, star it, share feedback through Issues, or propose improvements through a pull request.


## Runnable cryptographic inventory lab

Run `python inventory.py --self-test`, `python inventory.py --demo`, or `python inventory.py assets.csv` (Python 3.10+). CSV columns: asset,algorithm,purpose,owner,retention_years,vendor_readiness. Vendor readiness must be supported, unsupported or unknown. This offline heuristic flags missing inventory metadata, common classical public-key dependencies and standardized PQC placeholders requiring further validation. Three synthetic checks are included. It does not scan infrastructure, implement cryptographic algorithms, validate protocols or certify quantum safety. Use authorized, non-sensitive data and review unknown/hybrid algorithms manually. See [Production AI Security Checklist](https://github.com/umairinam76/Production-AI-Security-Checklist).
