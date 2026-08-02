import os
import base64
from cryptography.hazmat.primitives.ciphers.aead import AESGCM

def verify_encrypted_payload(payload):
    """
    Verifies the structure of a client-side AES-256-GCM encrypted payload.
    Expected keys: 'ciphertext', 'iv', 'salt', 'algorithm'
    """
    if not isinstance(payload, dict):
        return {'valid': False, 'error': 'Payload must be a JSON object'}

    ciphertext = payload.get('ciphertext')
    iv = payload.get('iv')
    salt = payload.get('salt')

    if not ciphertext or not iv or not salt:
        return {'valid': False, 'error': 'Missing required cryptographic fields (ciphertext, iv, salt)'}

    try:
        raw_iv = base64.b64decode(iv)
        raw_salt = base64.b64decode(salt)

        if len(raw_iv) != 12:
            return {'valid': False, 'error': 'Invalid GCM IV length (must be 12 bytes)'}

        return {
            'valid': True,
            'algorithm': 'AES-256-GCM',
            'iv_len': len(raw_iv),
            'salt_len': len(raw_salt),
            'status': 'Encrypted payload verified (Zero-Knowledge Vault)'
        }
    except Exception as e:
        return {'valid': False, 'error': f'Cryptographic decoding error: {str(e)}'}
