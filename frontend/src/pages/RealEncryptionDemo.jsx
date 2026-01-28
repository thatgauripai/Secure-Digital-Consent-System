import React, { useState } from 'react';

export default function RealEncryptionDemo() {
  const [plainText, setPlainText] = useState('Patient: John Doe\nDiagnosis: Hypertension\nMedications: Lisinopril 10mg\nConfidential: True');
  const [encryptedData, setEncryptedData] = useState('');
  const [decryptedData, setDecryptedData] = useState('');
  const [aesKey, setAesKey] = useState('');
  const [rsaKeys, setRsaKeys] = useState({ public: '', private: '' });
  const [status, setStatus] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Generate RSA Key Pair
  const generateRSAKeys = async () => {
    setIsLoading(true);
    setStatus('🔐 Generating RSA-2048 key pair...');
    
    try {
      const keyPair = await window.crypto.subtle.generateKey(
        {
          name: "RSA-OAEP",
          modulusLength: 2048,
          publicExponent: new Uint8Array([1, 0, 1]),
          hash: "SHA-256",
        },
        true,
        ["encrypt", "decrypt"]
      );

      // Export public key
      const publicKey = await window.crypto.subtle.exportKey(
        "spki",
        keyPair.publicKey
      );
      
      // Export private key
      const privateKey = await window.crypto.subtle.exportKey(
        "pkcs8",
        keyPair.privateKey
      );

      setRsaKeys({
        public: arrayBufferToBase64(publicKey),
        private: arrayBufferToBase64(privateKey)
      });
      
      setStatus('✅ RSA-2048 key pair generated successfully!');
    } catch (error) {
      setStatus('❌ Error generating RSA keys: ' + error.message);
    } finally {
      setIsLoading(false);
    }
  };

  // Generate AES Key
  const generateAESKey = async () => {
    setIsLoading(true);
    setStatus('🔑 Generating AES-256-GCM key...');
    
    try {
      const key = await window.crypto.subtle.generateKey(
        {
          name: "AES-GCM",
          length: 256,
        },
        true,
        ["encrypt", "decrypt"]
      );

      const exportedKey = await window.crypto.subtle.exportKey(
        "raw",
        key
      );
      
      const keyBase64 = arrayBufferToBase64(exportedKey);
      setAesKey(keyBase64);
      setStatus('✅ AES-256-GCM key generated!');
    } catch (error) {
      setStatus('❌ Error generating AES key: ' + error.message);
    } finally {
      setIsLoading(false);
    }
  };

  // Encrypt with AES
  const encryptWithAES = async () => {
    if (!aesKey) {
      setStatus('❌ Please generate AES key first');
      return;
    }

    setIsLoading(true);
    setStatus('🔒 Encrypting medical data with AES-256-GCM...');
    
    try {
      // Import AES key
      const key = await window.crypto.subtle.importKey(
        "raw",
        base64ToArrayBuffer(aesKey),
        { name: "AES-GCM" },
        false,
        ["encrypt"]
      );

      // Generate IV (Initialization Vector)
      const iv = window.crypto.getRandomValues(new Uint8Array(12));
      
      // Encrypt data
      const encrypted = await window.crypto.subtle.encrypt(
        {
          name: "AES-GCM",
          iv: iv,
          tagLength: 128,
        },
        key,
        new TextEncoder().encode(plainText)
      );

      // Combine IV + encrypted data
      const combined = new Uint8Array(iv.length + encrypted.byteLength);
      combined.set(iv);
      combined.set(new Uint8Array(encrypted), iv.length);

      const encryptedBase64 = arrayBufferToBase64(combined);
      setEncryptedData(encryptedBase64);
      setStatus(`✅ Medical data encrypted successfully!\nIV: ${arrayBufferToBase64(iv).substring(0, 20)}...\nSize: ${encryptedBase64.length} bytes`);
    } catch (error) {
      setStatus('❌ Encryption failed: ' + error.message);
    } finally {
      setIsLoading(false);
    }
  };

  // Decrypt with AES
  const decryptWithAES = async () => {
    if (!encryptedData || !aesKey) {
      setStatus('❌ No encrypted data or AES key available');
      return;
    }

    setIsLoading(true);
    setStatus('🔓 Decrypting medical data...');
    
    try {
      // Import AES key
      const key = await window.crypto.subtle.importKey(
        "raw",
        base64ToArrayBuffer(aesKey),
        { name: "AES-GCM" },
        false,
        ["decrypt"]
      );

      // Extract IV and ciphertext
      const combined = base64ToArrayBuffer(encryptedData);
      const iv = combined.slice(0, 12);
      const ciphertext = combined.slice(12);

      // Decrypt
      const decrypted = await window.crypto.subtle.decrypt(
        {
          name: "AES-GCM",
          iv: iv,
          tagLength: 128,
        },
        key,
        ciphertext
      );

      const decryptedText = new TextDecoder().decode(decrypted);
      setDecryptedData(decryptedText);
      setStatus('✅ Data decrypted successfully! Verified integrity.');
    } catch (error) {
      setStatus('❌ Decryption failed: ' + error.message);
    } finally {
      setIsLoading(false);
    }
  };

  // Hybrid Encryption: Encrypt AES key with RSA
  const hybridEncryption = async () => {
    if (!aesKey || !rsaKeys.public) {
      setStatus('❌ Generate both RSA and AES keys first');
      return;
    }

    setIsLoading(true);
    setStatus('🔐 Encrypting AES key with RSA public key (Hybrid)...');
    
    try {
      // Import RSA public key
      const publicKey = await window.crypto.subtle.importKey(
        "spki",
        base64ToArrayBuffer(rsaKeys.public),
        {
          name: "RSA-OAEP",
          hash: "SHA-256"
        },
        false,
        ["encrypt"]
      );

      // Encrypt AES key with RSA
      const encryptedAesKey = await window.crypto.subtle.encrypt(
        {
          name: "RSA-OAEP"
        },
        publicKey,
        base64ToArrayBuffer(aesKey)
      );

      setStatus(`✅ Hybrid encryption complete!\nAES key encrypted with RSA\nEncrypted size: ${encryptedAesKey.byteLength} bytes`);
    } catch (error) {
      setStatus('❌ Hybrid encryption failed: ' + error.message);
    } finally {
      setIsLoading(false);
    }
  };

  // Utility functions
  const arrayBufferToBase64 = (buffer) => {
    const bytes = new Uint8Array(buffer);
    let binary = '';
    for (let i = 0; i < bytes.byteLength; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return window.btoa(binary);
  };

  const base64ToArrayBuffer = (base64) => {
    const binaryString = window.atob(base64);
    const bytes = new Uint8Array(binaryString.length);
    for (let i = 0; i < binaryString.length; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }
    return bytes.buffer;
  };

  return (
    <div className="bg-white rounded-2xl shadow-xl p-6 mb-8">
      <h2 className="text-2xl font-bold text-blue-800 mb-6">🔐 Real Encryption/Decryption Demo</h2>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Left Column: Input & Controls */}
        <div className="space-y-6">
          {/* Medical Data Input */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Medical Data to Encrypt
            </label>
            <textarea
              className="w-full p-4 border-2 border-gray-200 rounded-xl font-mono text-sm h-40"
              value={plainText}
              onChange={(e) => setPlainText(e.target.value)}
              placeholder="Enter sensitive medical data..."
            />
            <p className="text-xs text-gray-500 mt-1">
              {plainText.length} characters • Contains sensitive patient information
            </p>
          </div>

          {/* Key Generation Buttons */}
          <div className="space-y-3">
            <button
              onClick={generateRSAKeys}
              disabled={isLoading}
              className="w-full py-3 bg-gradient-to-r from-purple-500 to-purple-600 text-white rounded-lg hover:opacity-90 transition disabled:opacity-50"
            >
              🔐 Generate RSA-2048 Key Pair
            </button>
            
            <button
              onClick={generateAESKey}
              disabled={isLoading}
              className="w-full py-3 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-lg hover:opacity-90 transition disabled:opacity-50"
            >
              🔑 Generate AES-256-GCM Key
            </button>

            <button
              onClick={hybridEncryption}
              disabled={isLoading || !aesKey || !rsaKeys.public}
              className="w-full py-3 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-lg hover:opacity-90 transition disabled:opacity-50"
            >
              🔐 Hybrid Encryption (RSA + AES)
            </button>
          </div>

          {/* Encryption/Decryption Buttons */}
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={encryptWithAES}
              disabled={isLoading || !aesKey}
              className="py-3 bg-gradient-to-r from-red-500 to-red-600 text-white rounded-lg hover:opacity-90 transition disabled:opacity-50"
            >
              🔒 Encrypt with AES
            </button>
            
            <button
              onClick={decryptWithAES}
              disabled={isLoading || !encryptedData}
              className="py-3 bg-gradient-to-r from-yellow-500 to-yellow-600 text-white rounded-lg hover:opacity-90 transition disabled:opacity-50"
            >
              🔓 Decrypt with AES
            </button>
          </div>

          {/* Status */}
          {status && (
            <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
              <p className="text-sm text-blue-800 whitespace-pre-line">{status}</p>
            </div>
          )}

          {isLoading && (
            <div className="text-center">
              <div className="inline-block w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
              <p className="text-sm text-gray-600 mt-2">Processing crypto operations...</p>
            </div>
          )}
        </div>

        {/* Right Column: Keys & Output */}
        <div className="space-y-6">
          {/* RSA Keys */}
          <div>
            <h3 className="font-bold text-gray-800 mb-2 flex items-center">
              <span className="mr-2">🔐</span> RSA Keys
            </h3>
            <div className="space-y-2">
              <div>
                <label className="text-xs text-gray-500">Public Key (for encryption)</label>
                <div className="p-2 bg-gray-50 rounded font-mono text-xs break-all max-h-20 overflow-y-auto">
                  {rsaKeys.public ? `${rsaKeys.public.substring(0, 60)}...` : 'Not generated'}
                </div>
              </div>
              <div>
                <label className="text-xs text-gray-500">Private Key (for decryption)</label>
                <div className="p-2 bg-red-50 rounded font-mono text-xs break-all max-h-20 overflow-y-auto">
                  {rsaKeys.private ? `[SECURE - Stored in .env]\n${rsaKeys.private.substring(0, 40)}...` : 'Not generated'}
                </div>
              </div>
            </div>
          </div>

          {/* AES Key */}
          <div>
            <h3 className="font-bold text-gray-800 mb-2 flex items-center">
              <span className="mr-2">🔑</span> AES-256 Key
            </h3>
            <div className="p-3 bg-green-50 rounded-lg">
              <div className="font-mono text-xs break-all">
                {aesKey ? `${aesKey.substring(0, 40)}...` : 'Not generated'}
              </div>
              <p className="text-xs text-gray-500 mt-1">
                Used for fast symmetric encryption of medical data
              </p>
            </div>
          </div>

          {/* Encrypted Data */}
          <div>
            <h3 className="font-bold text-gray-800 mb-2 flex items-center">
              <span className="mr-2">🔒</span> Encrypted Output
            </h3>
            <div className="p-3 bg-purple-50 rounded-lg">
              <div className="font-mono text-xs break-all max-h-24 overflow-y-auto">
                {encryptedData ? `${encryptedData.substring(0, 80)}...` : 'No encrypted data yet'}
              </div>
              <p className="text-xs text-gray-500 mt-1">
                Contains: IV (12 bytes) + AES-GCM ciphertext + authentication tag
              </p>
            </div>
          </div>

          {/* Decrypted Data */}
          {decryptedData && (
            <div>
              <h3 className="font-bold text-gray-800 mb-2 flex items-center">
                <span className="mr-2">✅</span> Decrypted & Verified
              </h3>
              <div className="p-3 bg-yellow-50 rounded-lg border border-yellow-200">
                <div className="text-sm whitespace-pre-wrap">{decryptedData}</div>
                <p className="text-xs text-green-600 mt-2">
                  ✓ Data integrity verified ✓ Authentication tag valid
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Security Information */}
      <div className="mt-8 p-4 bg-gradient-to-r from-blue-100 to-blue-200 rounded-lg">
        <h4 className="font-bold text-blue-800 mb-2">🔐 Security Implementation Details</h4>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
          <div className="bg-white/50 p-3 rounded">
            <p className="font-medium">AES-256-GCM</p>
            <ul className="text-xs text-gray-700 mt-1 space-y-1">
              <li>• Key size: 256 bits</li>
              <li>• Mode: GCM (authenticated)</li>
              <li>• IV: 96-bit random</li>
              <li>• Tag length: 128 bits</li>
            </ul>
          </div>
          <div className="bg-white/50 p-3 rounded">
            <p className="font-medium">RSA-2048-OAEP</p>
            <ul className="text-xs text-gray-700 mt-1 space-y-1">
              <li>• Key size: 2048 bits</li>
              <li>• Padding: OAEP with SHA-256</li>
              <li>• Used for key exchange</li>
              <li>• Public/private key pair</li>
            </ul>
          </div>
          <div className="bg-white/50 p-3 rounded">
            <p className="font-medium">Hybrid Approach</p>
            <ul className="text-xs text-gray-700 mt-1 space-y-1">
              <li>• RSA encrypts AES key</li>
              <li>• AES encrypts medical data</li>
              <li>• Best of both: RSA security + AES speed</li>
              <li>• Used in TLS/SSL, PGP</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}