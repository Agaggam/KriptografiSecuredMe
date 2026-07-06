import os
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from cryptography.hazmat.primitives.kdf.pbkdf2 import PBKDF2HMAC
from cryptography.hazmat.primitives import hashes
from cryptography.exceptions import InvalidTag

def derive_key(passphrase: str, salt: bytes) -> bytes:
    kdf = PBKDF2HMAC(
        algorithm=hashes.SHA256(),
        length=32,
        salt=salt,
        iterations=100000,
    )
    return kdf.derive(passphrase.encode('utf-8'))

def encrypt(plaintext: str, passphrase: str) -> bytes:
    salt = os.urandom(16)
    nonce = os.urandom(12)
    key = derive_key(passphrase, salt)
    
    aesgcm = AESGCM(key)
    ciphertext_and_tag = aesgcm.encrypt(nonce, plaintext.encode('utf-8'), None)
    
    # Payload format: salt (16) + nonce (12) + ciphertext_and_tag
    return salt + nonce + ciphertext_and_tag

def decrypt(payload: bytes, passphrase: str) -> str:
    if len(payload) < 28: # 16 salt + 12 nonce
        raise ValueError("Payload too short")
        
    salt = payload[:16]
    nonce = payload[16:28]
    ciphertext_and_tag = payload[28:]
    
    key = derive_key(passphrase, salt)
    aesgcm = AESGCM(key)
    
    try:
        plaintext = aesgcm.decrypt(nonce, ciphertext_and_tag, None)
        return plaintext.decode('utf-8')
    except InvalidTag:
        raise ValueError("Invalid passphrase or data has been tampered with")
