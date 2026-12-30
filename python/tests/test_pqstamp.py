import json
from base64 import b64decode, b64encode
import subprocess
import unittest
from pathlib import Path
from cryptography.hazmat.primitives.asymmetric.mldsa import MLDSA44PrivateKey
from cryptography.hazmat.primitives import serialization as ser
import pqstamp as pq

ROOT = Path(__file__).resolve().parents[2]
TEXT = 'پالیسی 🚦' + chr(0) + 'allow'


def node(source, payload=None):
    # Only disposable test data passes over stdin. No keys in process arguments.
    result = subprocess.run(["node", "-e", "const pq=require('./index.js');"+source],
                            cwd=ROOT, input=json.dumps(payload), text=True,
                            capture_output=True, check=True, timeout=10)
    return json.loads(result.stdout)


class TestPQStamp(unittest.TestCase):
    def test_signatures(self):
        sk, pk = pq.generate_key_pair()
        for data in [b"", b"\x00\xff", TEXT]:
            sig = pq.sign(data, sk)
            self.assertTrue(pq.verify(data, sig, pk))
            self.assertFalse(pq.verify(b"changed", sig, pk))
            self.assertFalse(pq.verify(data, sig[:-1], pk))
            self.assertFalse(pq.verify(data, sig, pq.generate_key_pair()[1]))

    def test_reject_invalid_keys(self):
        sk, pk = pq.generate_key_pair()
        other = MLDSA44PrivateKey.generate().public_key().public_bytes(
            ser.Encoding.PEM, ser.PublicFormat.SubjectPublicKeyInfo)
        for bad in (other, sk, pk + pk, b''):
            with self.assertRaises(ValueError):
                pq.verify(b"", b"", bad)
        with self.assertRaises(TypeError):
            pq.sign(123, sk)

    def test_python_to_node(self):
        sk, pk = pq.generate_key_pair()
        result = node("""
          const [s,k,b]=JSON.parse(require('node:fs').readFileSync(0,'utf8'))
          console.log(JSON.stringify(pq.verify(s,Buffer.from(b,'base64'),k)))
        """, [TEXT, pk.decode(), b64encode(pq.sign(TEXT, sk)).decode()])
        self.assertIs(result, True)

    def test_node_to_python(self):
        pk, sig = node("""
          const {publicKey,privateKey}=pq.generateKeyPair()
          const s=JSON.parse(require('node:fs').readFileSync(0,'utf8'))
          console.log(JSON.stringify([publicKey,pq.sign(s,privateKey).toString('base64')]))
        """, TEXT)
        self.assertTrue(pq.verify(TEXT, b64decode(sig), pk))
        self.assertFalse(pq.verify(TEXT+' ', b64decode(sig), pk))
