"""PQStamp detached ML-DSA-65 signatures using the cryptography library."""
from cryptography.exceptions import InvalidSignature
from cryptography.hazmat.primitives import serialization as ser
from cryptography.hazmat.primitives.asymmetric.mldsa import (
    MLDSA65PrivateKey, MLDSA65PublicKey,
)

__all__ = ["generate_key_pair", "sign", "verify"]


def _bytes(value: bytes | str) -> bytes:
    if isinstance(value, str):
        return value.encode("utf-8")
    if isinstance(value, bytes):
        return value
    raise TypeError("Expected bytes or UTF-8 text")


def _key(pem: bytes | str, private: bool):
    data = _bytes(pem).strip()
    label = b"PRIVATE KEY" if private else b"PUBLIC KEY"
    if (not data.startswith(b"-----BEGIN " + label + b"-----") or
            not data.endswith(b"-----END " + label + b"-----") or
            data.count(b"-----BEGIN ") != 1 or data.count(b"-----END ") != 1):
        raise ValueError("Expected a single PEM key")
    if private:
        key = ser.load_pem_private_key(data, password=None)
        if isinstance(key, MLDSA65PrivateKey):
            return key
    else:
        key = ser.load_pem_public_key(data)
        if isinstance(key, MLDSA65PublicKey):
            return key
    raise ValueError("Expected an ML-DSA-65 key")


def generate_key_pair() -> tuple[bytes, bytes]:
    """Return (private_pem, public_pem) in memory. Private PEM is unencrypted."""
    key = MLDSA65PrivateKey.generate()
    return (key.private_bytes(ser.Encoding.PEM, ser.PrivateFormat.PKCS8, ser.NoEncryption()),
            key.public_key().public_bytes(ser.Encoding.PEM, ser.PublicFormat.SubjectPublicKeyInfo))


def sign(data: bytes | str, private_key: bytes | str) -> bytes:
    """Sign exact bytes with an unencrypted PKCS#8 PEM signing key."""
    return _key(private_key, True).sign(_bytes(data))


def verify(data: bytes | str, signature: bytes, public_key: bytes | str) -> bool:
    """Check a raw detached signature using a separately trusted SPKI PEM."""
    key = _key(public_key, False)
    message = _bytes(data)
    if not isinstance(signature, bytes) or len(signature) != 3309:
        return False
    try:
        key.verify(signature, message)
    except InvalidSignature:
        return False
    return True
