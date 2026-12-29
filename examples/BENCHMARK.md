# PQStamp 0.1.0 local benchmark

Follow the [example setup](README.md), then run `node benchmark.mjs`. One Linux x64 run with Node.js v24.24.0, OpenSSL 3.5.10 and an AMD EPYC 7763 processor produced the results below. A cached key is a Node KeyObject. The PEM row includes parsing the public key on each call.

Bytes | Operation | Median (ms) | p95 (ms)
---: | --- | ---: | ---:
1024 | sign (KeyObject) | 1.181 | 3.645
1024 | verify (KeyObject) | 0.238 | 0.604
1024 | verify (PEM) | 0.385 | 0.961
65536 | sign (KeyObject) | 1.404 | 4.567
65536 | verify (KeyObject) | 0.393 | 0.724
65536 | verify (PEM) | 0.471 | 1.110
1048576 | sign (KeyObject) | 4.562 | 8.279
1048576 | verify (KeyObject) | 3.573 | 6.278
1048576 | verify (PEM) | 3.480 | 5.331

Each row uses 30 warm-ups and 300 timed synchronous operations with an in-memory buffer of repeated ASCII A bytes. Values use sorted nearest ranks 150 and 285. The signing check is outside its timed interval. Excludes key generation, file I/O, model calls, request queueing and network latency. No CPU pinning or dedicated hardware. Run it again on the intended host before setting a latency budget.
