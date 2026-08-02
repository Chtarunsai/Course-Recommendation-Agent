/**
 * CoursePulse AI Cryptography Engine
 * End-to-End Encryption (E2EE) using Web Crypto API (AES-256-GCM + PBKDF2)
 */

class E2EECryptoEngine {
  constructor() {
    this.masterKey = null;
    this.salt = null;
    this.isInitialized = false;
  }

  /**
   * Initializes encryption key from passphrase
   */
  async initialize(passphrase = 'CoursePulseKeySecret2026!') {
    try {
      const encoder = new TextEncoder();
      const keyMaterial = await window.crypto.subtle.importKey(
        'raw',
        encoder.encode(passphrase),
        { name: 'PBKDF2' },
        false,
        ['deriveKey']
      );

      // Generate or reuse salt
      const saltBuffer = window.crypto.getRandomValues(new Uint8Array(16));
      this.salt = saltBuffer;

      this.masterKey = await window.crypto.subtle.deriveKey(
        {
          name: 'PBKDF2',
          salt: this.salt,
          iterations: 100000,
          hash: 'SHA-256'
        },
        keyMaterial,
        { name: 'AES-GCM', length: 256 },
        false,
        ['encrypt', 'decrypt']
      );

      this.isInitialized = true;
      return true;
    } catch (e) {
      console.error('Failed to initialize E2EE Web Crypto Engine', e);
      return false;
    }
  }

  /**
   * Encrypts plaintext string using AES-256-GCM
   */
  async encryptData(plaintext) {
    if (!this.isInitialized) await this.initialize();

    try {
      const encoder = new TextEncoder();
      const iv = window.crypto.getRandomValues(new Uint8Array(12)); // 96-bit GCM IV

      const encryptedBuffer = await window.crypto.subtle.encrypt(
        {
          name: 'AES-GCM',
          iv: iv
        },
        this.masterKey,
        encoder.encode(typeof plaintext === 'string' ? plaintext : JSON.stringify(plaintext))
      );

      return {
        ciphertext: this._arrayBufferToBase64(encryptedBuffer),
        iv: this._arrayBufferToBase64(iv.buffer),
        salt: this._arrayBufferToBase64(this.salt.buffer),
        algorithm: 'AES-256-GCM',
        timestamp: Date.now()
      };
    } catch (e) {
      console.error('Encryption failed', e);
      return null;
    }
  }

  /**
   * Decrypts AES-256-GCM payload back to plaintext
   */
  async decryptData(encryptedPayload) {
    if (!this.isInitialized) await this.initialize();

    try {
      const decoder = new TextDecoder();
      const ciphertextBuffer = this._base64ToArrayBuffer(encryptedPayload.ciphertext);
      const ivBuffer = this._base64ToArrayBuffer(encryptedPayload.iv);

      const decryptedBuffer = await window.crypto.subtle.decrypt(
        {
          name: 'AES-GCM',
          iv: new Uint8Array(ivBuffer)
        },
        this.masterKey,
        ciphertextBuffer
      );

      const str = decoder.decode(decryptedBuffer);
      try {
        return JSON.parse(str);
      } catch {
        return str;
      }
    } catch (e) {
      console.error('Decryption failed', e);
      return null;
    }
  }

  _arrayBufferToBase64(buffer) {
    let binary = '';
    const bytes = new Uint8Array(buffer);
    for (let i = 0; i < bytes.byteLength; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return window.btoa(binary);
  }

  _base64ToArrayBuffer(base64) {
    const binaryString = window.atob(base64);
    const bytes = new Uint8Array(binaryString.length);
    for (let i = 0; i < binaryString.length; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }
    return bytes.buffer;
  }
}

// Global Crypto Engine instance
window.cryptoEngine = new E2EECryptoEngine();
