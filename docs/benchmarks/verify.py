"""Local verification latency with the public PEM input on every call."""
import json
import platform
import statistics
from importlib.metadata import version
from time import perf_counter_ns

from pqstamp import generate_key_pair, sign, verify

key, pub = generate_key_pair()
print(json.dumps(dict(runtime=platform.python_version(), platform=platform.system(),
                      arch=platform.machine(), package=version('pqstamp'),
                      cryptography=version('cryptography'))))
for size in (1024, 65536):
    data = b'a' * size
    signature = sign(data, key)
    if verify(b'changed', signature, pub):
        raise RuntimeError('invalid control')

    def once():
        start = perf_counter_ns()
        ok = verify(data, signature, pub)
        elapsed = (perf_counter_ns() - start) / 1e6
        if not ok:
            raise RuntimeError('verification failed')
        return elapsed

    for _ in range(100):
        once()
    ms = sorted(once() for _ in range(1000))
    print(json.dumps(dict(bytes=size, n=len(ms), median_ms=statistics.median(ms), p95_ms=ms[949])))
