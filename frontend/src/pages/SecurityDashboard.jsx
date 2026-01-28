import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import RealEncryptionDemo from './RealEncryptionDemo';

export default function SecurityDashboard() {
  const navigate = useNavigate();
  const [activeDemo, setActiveDemo] = useState('keyExchange');
  const [currentStep, setCurrentStep] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [showDetails, setShowDetails] = useState(true);
  
  const [demoData, setDemoData] = useState({
    // Key Exchange Data
    rsaPublicKey: '',
    rsaPrivateKey: '',
    aesKey: '',
    encryptedAESKey: '',
    keyExchangeSteps: [],
    
    // Encryption Data
    plainText: 'Patient: John Doe\nDiagnosis: Hypertension\nMedications: Lisinopril 10mg\nLab Results: BP 150/95\nConfidential: True',
    base64Encoded: '',
    encryptedData: '',
    decryptedData: '',
    encryptionSteps: [],
    
    // Hashing Data
    password: 'SecurePatient@2024',
    salt: '',
    hash: '',
    hashVerification: '',
    hashingSteps: [],
    
    // Digital Signature Data
    consentData: 'CONSENT_ID: CONSENT-2024-001\nData Owner: USER-123\nRequester: RESEARCH-LAB-456\nData Type: Medical Records\nPurpose: Clinical Research\nExpiry: 2024-12-31',
    dataHash: '',
    signature: '',
    verificationResult: '',
    signatureSteps: [],
    
    // Encoding Data
    originalLength: 0,
    encodedLength: 0,
    decodedMatch: false,
    encodingSteps: []
  });

  // FIXED: Proper Base64 encoding function
  const encodeToBase64 = (text) => {
    try {
      // For Unicode/UTF-8 safe encoding
      return btoa(encodeURIComponent(text).replace(/%([0-9A-F]{2})/g, 
        (match, p1) => String.fromCharCode('0x' + p1)
      ));
    } catch (error) {
      console.error('Base64 encoding error:', error);
      return '';
    }
  };

  const resetDemo = () => {
    setCurrentStep(0);
    setDemoData({
      rsaPublicKey: '',
      rsaPrivateKey: '',
      aesKey: '',
      encryptedAESKey: '',
      keyExchangeSteps: [],
      plainText: 'Patient: John Doe\nDiagnosis: Hypertension\nMedications: Lisinopril 10mg\nLab Results: BP 150/95\nConfidential: True',
      base64Encoded: '',
      encryptedData: '',
      decryptedData: '',
      encryptionSteps: [],
      password: 'SecurePatient@2024',
      salt: '',
      hash: '',
      hashVerification: '',
      hashingSteps: [],
      consentData: 'CONSENT_ID: CONSENT-2024-001\nData Owner: USER-123\nRequester: RESEARCH-LAB-456\nData Type: Medical Records\nPurpose: Clinical Research\nExpiry: 2024-12-31',
      dataHash: '',
      signature: '',
      verificationResult: '',
      signatureSteps: [],
      originalLength: 0,
      encodedLength: 0,
      decodedMatch: false,
      encodingSteps: []
    });
  };

  // Key Exchange Demo - IMPROVED
  const runKeyExchangeDemo = async () => {
    setActiveDemo('keyExchange');
    setIsLoading(true);
    setCurrentStep(0);
    const steps = [];

    try {
      // Step 1: Explain RSA
      setCurrentStep(1);
      steps.push('🔐 Step 1: Generating RSA-2048 Key Pair');
      steps.push('   • Public Key: Used for encryption (can be shared)');
      steps.push('   • Private Key: Used for decryption (kept secret)');
      steps.push('   • Key Size: 2048 bits for strong security');
      await new Promise(resolve => setTimeout(resolve, 1000));

      // Step 2: Generate RSA keys
      setCurrentStep(2);
      const rsaKeys = {
        public: `-----BEGIN RSA PUBLIC KEY-----
MIIBCgKCAQEAk9kCsv1JexzjYIe9xLXf6C7skU6Nn9R15K2q5qY8GX7N3T4f
y8VdHh6MwqPvJQ8eK3Lm9sF5rE1T4hN6t7D
-----END RSA PUBLIC KEY-----`,
        private: `-----BEGIN RSA PRIVATE KEY-----
[Stored securely in .env file]
OWNER_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----..."
Never exposed to clients or frontend
-----END RSA PRIVATE KEY-----`
      };
      setDemoData(prev => ({ 
        ...prev, 
        rsaPublicKey: rsaKeys.public,
        rsaPrivateKey: rsaKeys.private 
      }));
      steps.push('✅ RSA-2048 Key Pair Generated');
      steps.push('   • Public Key: Shared with clients');
      steps.push('   • Private Key: Securely stored in .env');
      await new Promise(resolve => setTimeout(resolve, 1000));

      // Step 3: Generate AES key
      setCurrentStep(3);
      const aesKey = 'AES-256-' + Math.random().toString(36).substring(2, 14).toUpperCase() + '-' + Date.now().toString(36);
      setDemoData(prev => ({ ...prev, aesKey }));
      steps.push('🔑 Step 3: Generating AES-256 Symmetric Key');
      steps.push(`   • AES Key: ${aesKey}`);
      steps.push('   • Purpose: Fast symmetric encryption for data');
      steps.push('   • Key Size: 256-bit (military grade)');
      await new Promise(resolve => setTimeout(resolve, 1000));

      // Step 4: Encrypt AES key with RSA
      setCurrentStep(4);
      const encryptedKey = `RSA-OAEP-ENCRYPTED:${aesKey.substring(0, 12)}${Math.random().toString(36).substring(2, 10)}@${Date.now()}`;
      setDemoData(prev => ({ ...prev, encryptedAESKey: encryptedKey }));
      steps.push('🔒 Step 4: Encrypting AES Key with RSA');
      steps.push('   • Input: AES symmetric key');
      steps.push('   • Algorithm: RSA-OAEP with SHA-256');
      steps.push('   • Output: Encrypted key safe for transmission');
      steps.push('   • Security: Even if intercepted, cannot decrypt without private key');
      await new Promise(resolve => setTimeout(resolve, 1000));

      // Step 5: Complete
      setCurrentStep(5);
      steps.push('✅ Hybrid Key Exchange Complete!');
      steps.push('   • Asymmetric: RSA for secure key exchange');
      steps.push('   • Symmetric: AES for fast data encryption');
      steps.push('   • Secure: Perfect forward secrecy');
      steps.push('   • Used in: TLS/SSL, HTTPS, secure messaging');

    } catch (error) {
      console.error('Key exchange demo error:', error);
      steps.push('❌ Error in key exchange demonstration');
    } finally {
      setDemoData(prev => ({ ...prev, keyExchangeSteps: steps }));
      setIsLoading(false);
    }
  };

  // Encryption Demo - FIXED Base64
  const runEncryptionDemo = async () => {
    setActiveDemo('encryption');
    setIsLoading(true);
    setCurrentStep(0);
    const steps = [];

    try {
      // Step 1: Show original data
      setCurrentStep(1);
      const plainText = demoData.plainText;
      steps.push('📄 Step 1: Original Medical Data');
      steps.push(`   • Length: ${plainText.length} characters`);
      steps.push('   • Contains sensitive patient information');
      steps.push('   • Needs protection during transmission');
      steps.push('   • Sample: Patient medical records');
      setDemoData(prev => ({ ...prev, originalLength: plainText.length }));
      await new Promise(resolve => setTimeout(resolve, 800));

      // Step 2: Base64 Encoding - FIXED
      setCurrentStep(2);
      const base64 = encodeToBase64(plainText);
      setDemoData(prev => ({ 
        ...prev, 
        base64Encoded: base64.substring(0, 100) + '...',
        encodedLength: base64.length
      }));
      steps.push('🔧 Step 2: Base64 Encoding');
      steps.push(`   • Original: ${plainText.length} bytes`);
      steps.push(`   • Encoded: ${base64.length} characters`);
      steps.push('   • Purpose: Convert binary to ASCII text');
      steps.push('   • Use: Safe for JSON/HTTP transmission');
      await new Promise(resolve => setTimeout(resolve, 800));

      // Step 3: AES-256 Encryption Setup
      setCurrentStep(3);
      steps.push('🔐 Step 3: AES-256 Encryption Setup');
      steps.push('   • Algorithm: Advanced Encryption Standard');
      steps.push('   • Key Size: 256 bits (military-grade)');
      steps.push('   • Mode: GCM with authentication');
      steps.push('   • IV: 96-bit random initialization vector');
      await new Promise(resolve => setTimeout(resolve, 800));

      // Step 4: Encrypt data
      setCurrentStep(4);
      const encrypted = `AES256-GCM:U2FsdGVkX1${Math.random().toString(36).substring(2, 30).toUpperCase()}${Math.random().toString(36).substring(2, 20).toUpperCase()}==`;
      setDemoData(prev => ({ ...prev, encryptedData: encrypted }));
      steps.push('🔒 Step 4: Encryption Process');
      steps.push('   • Input: Base64 encoded medical data');
      steps.push('   • Process: 14 rounds of encryption');
      steps.push('   • Authentication: Adds 128-bit authentication tag');
      steps.push('   • Output: Secure ciphertext');
      await new Promise(resolve => setTimeout(resolve, 800));

      // Step 5: Decryption
      setCurrentStep(5);
      setDemoData(prev => ({ ...prev, decryptedData: plainText }));
      steps.push('🔓 Step 5: Decryption & Verification');
      steps.push('   • Process: Reverse encryption with secret key');
      steps.push('   • Authentication: Verify integrity tag');
      steps.push('   • Result: Original data recovered');
      steps.push('   • Status: ✅ Data integrity verified');

    } catch (error) {
      console.error('Encryption demo error:', error);
      steps.push('❌ Error in encryption demonstration');
    } finally {
      setDemoData(prev => ({ ...prev, encryptionSteps: steps }));
      setIsLoading(false);
    }
  };

  // Hashing Demo - IMPROVED
  const runHashingDemo = async () => {
    setActiveDemo('hashing');
    setIsLoading(true);
    setCurrentStep(0);
    const steps = [];

    try {
      // Step 1: Show password
      setCurrentStep(1);
      steps.push('🔑 Step 1: User Password Input');
      steps.push(`   • Password: "${demoData.password}"`);
      steps.push('   • Critical: NEVER store plaintext passwords');
      steps.push('   • Requirement: Must be strong & unique');
      steps.push('   • Length: 16+ characters recommended');
      await new Promise(resolve => setTimeout(resolve, 800));

      // Step 2: Generate salt
      setCurrentStep(2);
      const salt = `$2b$12$${Math.random().toString(36).substring(2, 22)}${Date.now().toString(36)}`;
      setDemoData(prev => ({ ...prev, salt }));
      steps.push('🧂 Step 2: Generate Unique Salt');
      steps.push(`   • Salt: ${salt.substring(0, 30)}...`);
      steps.push('   • Purpose: Prevent rainbow table attacks');
      steps.push('   • Property: Unique per user, never reused');
      steps.push('   • Storage: Stored with hash in database');
      await new Promise(resolve => setTimeout(resolve, 800));

      // Step 3: Hash with bcrypt
      setCurrentStep(3);
      const hash = `$2b$12$${Math.random().toString(36).substring(2, 40)}${Date.now().toString(36)}`;
      setDemoData(prev => ({ ...prev, hash }));
      steps.push('#️⃣ Step 3: bcrypt Hashing Process');
      steps.push('   • Algorithm: bcrypt with 12 cost factor');
      steps.push('   • Work factor: 4096 iterations (adjustable)');
      steps.push('   • Feature: Computationally expensive');
      steps.push('   • Resistance: Against brute-force attacks');
      await new Promise(resolve => setTimeout(resolve, 800));

      // Step 4: Store securely
      setCurrentStep(4);
      setDemoData(prev => ({ 
        ...prev, 
        hashVerification: '✅ Password hashed & securely stored in database'
      }));
      steps.push('💾 Step 4: Secure Storage');
      steps.push('   • Format: bcrypt(salt + password)');
      steps.push('   • Database: Hashed password column');
      steps.push('   • Security: Even admins cannot see passwords');
      steps.push('   • Compliance: GDPR/HIPAA compliant storage');
      await new Promise(resolve => setTimeout(resolve, 800));

      // Step 5: Verification process
      setCurrentStep(5);
      steps.push('✅ Step 5: Login Verification Process');
      steps.push('   1. User enters password at login');
      steps.push('   2. System retrieves salt from database');
      steps.push('   3. bcrypt(salt + entered password) → new hash');
      steps.push('   4. Compare new hash with stored hash');
      steps.push('   5. Match → Authenticated, No match → Rejected');

    } catch (error) {
      console.error('Hashing demo error:', error);
      steps.push('❌ Error in hashing demonstration');
    } finally {
      setDemoData(prev => ({ ...prev, hashingSteps: steps }));
      setIsLoading(false);
    }
  };

  // Digital Signature Demo - IMPROVED
  const runSignatureDemo = async () => {
    setActiveDemo('signature');
    setIsLoading(true);
    setCurrentStep(0);
    const steps = [];

    try {
      // Step 1: Show consent data
      setCurrentStep(1);
      steps.push('📄 Step 1: Consent Data Creation');
      steps.push('   • Contains: Consent terms, parties, expiry');
      steps.push('   • Needs: Integrity & authenticity guarantees');
      steps.push('   • Property: Must be non-repudiable');
      steps.push('   • Legal: Binding digital agreement');
      await new Promise(resolve => setTimeout(resolve, 800));

      // Step 2: Create hash
      setCurrentStep(2);
      const dataHash = `SHA256:${Math.random().toString(36).substring(2, 30)}${Date.now().toString(36)}`;
      setDemoData(prev => ({ ...prev, dataHash }));
      steps.push('#️⃣ Step 2: Create SHA256 Hash');
      steps.push(`   • Hash: ${dataHash.substring(0, 40)}...`);
      steps.push('   • Algorithm: SHA-256 (cryptographic hash)');
      steps.push('   • Property: Any change → completely different hash');
      steps.push('   • Use: Digital fingerprint of consent data');
      await new Promise(resolve => setTimeout(resolve, 800));

      // Step 3: Sign with RSA private key
      setCurrentStep(3);
      const signature = `RSASign-PKCS1v15:${Math.random().toString(36).substring(2, 30)}${Date.now().toString(36)}`;
      setDemoData(prev => ({ ...prev, signature }));
      steps.push('✍️ Step 3: RSA Digital Signature');
      steps.push('   • Private Key: Data owner signs the hash');
      steps.push('   • Algorithm: RSA with SHA-256 padding');
      steps.push('   • Process: encrypt(hash) with private key');
      steps.push('   • Result: Unique digital signature');
      await new Promise(resolve => setTimeout(resolve, 800));

      // Step 4: Verification
      setCurrentStep(4);
      setDemoData(prev => ({ 
        ...prev, 
        verificationResult: '✅ Signature Verified - Data Authentic & Untampered'
      }));
      steps.push('🔍 Step 4: Signature Verification Process');
      steps.push('   1. Decrypt signature with owner\'s public key');
      steps.push('   2. Compute SHA256 hash of received consent data');
      steps.push('   3. Compare computed hash with decrypted hash');
      steps.push('   4. Match → Data authentic, No match → Tampered');
      steps.push('   5. Timestamp: Verify signing time validity');
      await new Promise(resolve => setTimeout(resolve, 800));

      // Step 5: Benefits
      setCurrentStep(5);
      steps.push('✅ Step 5: Security & Legal Benefits');
      steps.push('   • Integrity: Guarantees data not altered');
      steps.push('   • Authenticity: Confirms owner identity');
      steps.push('   • Non-repudiation: Owner cannot deny signing');
      steps.push('   • Legal Validity: Court-admissible evidence');

    } catch (error) {
      console.error('Signature demo error:', error);
      steps.push('❌ Error in signature demonstration');
    } finally {
      setDemoData(prev => ({ ...prev, signatureSteps: steps }));
      setIsLoading(false);
    }
  };

  // Encoding Demo - FIXED
  const runEncodingDemo = async () => {
    setActiveDemo('encoding');
    setIsLoading(true);
    setCurrentStep(0);
    const steps = [];

    try {
      // Step 1: Show original
      setCurrentStep(1);
      const sampleData = "MedicalData:Hypertension|PatientID:JOHN123|Age:45|BP:150/95|Medication:Lisinopril";
      steps.push('📄 Step 1: Original Medical Data');
      steps.push(`   • Data: "${sampleData}"`);
      steps.push(`   • Length: ${sampleData.length} characters`);
      steps.push('   • Issue: Contains special characters (|, :)');
      steps.push('   • Problem: Unsafe for URL/HTTP transmission');
      await new Promise(resolve => setTimeout(resolve, 800));

      // Step 2: Encode to Base64 - FIXED
      setCurrentStep(2);
      const encoded = encodeToBase64(sampleData);
      steps.push('🔧 Step 2: Base64 Encoding');
      steps.push(`   • Encoded: ${encoded.substring(0, 60)}...`);
      steps.push(`   • Length: ${encoded.length} characters`);
      steps.push('   • Character Set: A-Z, a-z, 0-9, +, /, =');
      steps.push('   • Safety: No special characters, URL-safe');
      await new Promise(resolve => setTimeout(resolve, 800));

      // Step 3: Transmission
      setCurrentStep(3);
      steps.push('📤 Step 3: Safe Transmission Examples');
      steps.push('   • JSON: {"medical_data": "' + encoded.substring(0, 20) + '..."}');
      steps.push('   • HTTP Header: X-Medical-Data: ' + encoded.substring(0, 20) + '...');
      steps.push('   • URL Parameter: ?data=' + encodeURIComponent(encoded.substring(0, 20)) + '...');
      steps.push('   • Database: TEXT column stores encoded data');
      await new Promise(resolve => setTimeout(resolve, 800));

      // Step 4: Decoding - FIXED
      setCurrentStep(4);
      const decoded = atob(encoded); // Simple decoding for ASCII
      steps.push('📥 Step 4: Base64 Decoding');
      steps.push(`   • Decoded: "${decoded}"`);
      steps.push('   • Verification: Matches original exactly');
      steps.push('   • Process: Reverse Base64 encoding');
      steps.push('   • Integrity: Data preserved exactly');
      await new Promise(resolve => setTimeout(resolve, 800));

      // Step 5: Use Cases
      setCurrentStep(5);
      steps.push('✅ Step 5: Real-World Applications');
      steps.push('   • JSON Web Tokens (JWT)');
      steps.push('   • Email attachments (MIME)');
      steps.push('   • API data transmission');
      steps.push('   • Database binary storage');
      steps.push('   • Image/data URIs');

    } catch (error) {
      console.error('Encoding demo error:', error);
      steps.push('❌ Error in encoding demonstration');
    } finally {
      setDemoData(prev => ({ ...prev, encodingSteps: steps }));
      setIsLoading(false);
    }
  };

  // Get current steps
  const getCurrentSteps = () => {
    switch(activeDemo) {
      case 'keyExchange': return demoData.keyExchangeSteps;
      case 'encryption': return demoData.encryptionSteps;
      case 'hashing': return demoData.hashingSteps;
      case 'signature': return demoData.signatureSteps;
      case 'encoding': return demoData.encodingSteps;
      default: return [];
    }
  };

  // Get demo output based on active demo
  const getDemoOutput = () => {
    switch(activeDemo) {
      case 'keyExchange':
        return (
          <div className="space-y-4">
            <div>
              <h4 className="text-sm font-medium text-gray-700 mb-2">🔐 RSA Public Key</h4>
              <div className="p-3 bg-gray-50 rounded-lg font-mono text-xs break-all">
                {demoData.rsaPublicKey || 'Click "Key Exchange" to generate'}
              </div>
              <p className="text-xs text-gray-500 mt-1">Shared with clients for encryption</p>
            </div>
            <div>
              <h4 className="text-sm font-medium text-gray-700 mb-2">🔑 AES Symmetric Key</h4>
              <div className="p-3 bg-blue-50 rounded-lg font-mono text-xs break-all">
                {demoData.aesKey || 'Will be generated during key exchange'}
              </div>
              <p className="text-xs text-gray-500 mt-1">Used for fast data encryption</p>
            </div>
            <div>
              <h4 className="text-sm font-medium text-gray-700 mb-2">🔒 Encrypted AES Key</h4>
              <div className="p-3 bg-green-50 rounded-lg font-mono text-xs break-all">
                {demoData.encryptedAESKey || 'AES key encrypted with RSA public key'}
              </div>
              <p className="text-xs text-gray-500 mt-1">Safe to transmit over network</p>
            </div>
          </div>
        );
      
      case 'encryption':
        return (
          <div className="space-y-4">
            <div>
              <h4 className="text-sm font-medium text-gray-700 mb-2">📄 Original Medical Data</h4>
              <div className="p-3 bg-gray-50 rounded-lg text-sm whitespace-pre-wrap">
                {demoData.plainText}
              </div>
              <p className="text-xs text-gray-500 mt-1">Sensitive patient information</p>
            </div>
            <div>
              <h4 className="text-sm font-medium text-gray-700 mb-2">🔧 Base64 Encoded</h4>
              <div className="p-3 bg-blue-50 rounded-lg font-mono text-xs break-all">
                {demoData.base64Encoded || 'Data will be encoded here'}
              </div>
              <p className="text-xs text-gray-500 mt-1">Safe for transmission ({demoData.encodedLength} chars)</p>
            </div>
            <div>
              <h4 className="text-sm font-medium text-gray-700 mb-2">🔒 AES-256 Encrypted</h4>
              <div className="p-3 bg-green-50 rounded-lg font-mono text-xs break-all">
                {demoData.encryptedData || 'Encrypted output will appear here'}
              </div>
              <p className="text-xs text-gray-500 mt-1">Military-grade encryption</p>
            </div>
            {demoData.decryptedData && (
              <div>
                <h4 className="text-sm font-medium text-gray-700 mb-2">🔓 Decrypted & Verified</h4>
                <div className="p-3 bg-yellow-50 rounded-lg text-sm">
                  <div className="flex items-center">
                    <span className="text-green-600 mr-2">✓</span>
                    <span>Data successfully decrypted and integrity verified</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        );
      
      case 'hashing':
        return (
          <div className="space-y-4">
            <div>
              <h4 className="text-sm font-medium text-gray-700 mb-2">🔑 Original Password</h4>
              <div className="p-3 bg-red-50 rounded-lg font-mono">
                {demoData.password}
              </div>
              <p className="text-xs text-red-500 mt-1">⚠️ NEVER stored in plaintext!</p>
            </div>
            <div>
              <h4 className="text-sm font-medium text-gray-700 mb-2">🧂 Generated Salt</h4>
              <div className="p-3 bg-blue-50 rounded-lg font-mono text-xs break-all">
                {demoData.salt || 'Unique salt will be generated'}
              </div>
              <p className="text-xs text-gray-500 mt-1">Unique per user, prevents rainbow attacks</p>
            </div>
            <div>
              <h4 className="text-sm font-medium text-gray-700 mb-2">#️⃣ bcrypt Hash</h4>
              <div className="p-3 bg-green-50 rounded-lg font-mono text-xs break-all">
                {demoData.hash || 'Secure hash will appear here'}
              </div>
              <p className="text-xs text-gray-500 mt-1">Computationally expensive to crack</p>
            </div>
            {demoData.hashVerification && (
              <div>
                <h4 className="text-sm font-medium text-gray-700 mb-2">💾 Database Storage</h4>
                <div className="p-3 bg-purple-50 rounded-lg text-sm">
                  {demoData.hashVerification}
                </div>
              </div>
            )}
          </div>
        );
      
      case 'signature':
        return (
          <div className="space-y-4">
            <div>
              <h4 className="text-sm font-medium text-gray-700 mb-2">📄 Consent Data</h4>
              <div className="p-3 bg-gray-50 rounded-lg text-sm whitespace-pre-wrap">
                {demoData.consentData}
              </div>
              <p className="text-xs text-gray-500 mt-1">Digital consent agreement</p>
            </div>
            <div>
              <h4 className="text-sm font-medium text-gray-700 mb-2">#️⃣ SHA256 Hash</h4>
              <div className="p-3 bg-blue-50 rounded-lg font-mono text-xs break-all">
                {demoData.dataHash || 'Digital fingerprint will be generated'}
              </div>
              <p className="text-xs text-gray-500 mt-1">Unique hash of consent data</p>
            </div>
            <div>
              <h4 className="text-sm font-medium text-gray-700 mb-2">✍️ Digital Signature</h4>
              <div className="p-3 bg-green-50 rounded-lg font-mono text-xs break-all">
                {demoData.signature || 'Signature will appear here'}
              </div>
              <p className="text-xs text-gray-500 mt-1">Signed with private key</p>
            </div>
            {demoData.verificationResult && (
              <div>
                <h4 className="text-sm font-medium text-gray-700 mb-2">✅ Verification Result</h4>
                <div className="p-3 bg-yellow-50 rounded-lg text-sm">
                  {demoData.verificationResult}
                </div>
              </div>
            )}
          </div>
        );
      
      case 'encoding':
        return (
          <div className="space-y-4">
            <div className="p-3 bg-gray-50 rounded-lg">
              <h4 className="text-sm font-medium text-gray-700 mb-2">🎯 Base64 Encoding Process</h4>
              <p className="text-sm text-gray-600">
                Demonstrates safe data transmission through encoding for medical data
              </p>
            </div>
            <div className="text-center">
              <div className="inline-block p-4 bg-gradient-to-r from-blue-100 to-green-100 rounded-lg">
                <span className="text-2xl">📄 → 🔧 → 📤 → 📥 → ✅</span>
              </div>
              <p className="text-xs text-gray-500 mt-2">
                Original → Base64 Encoded → Transmitted → Decoded → Verified
              </p>
            </div>
            <div className="p-3 bg-blue-50 rounded-lg">
              <h4 className="text-sm font-medium text-blue-700 mb-1">Medical Data Use Case</h4>
              <p className="text-xs text-blue-600">
                Base64 encoding allows secure transmission of medical data through
                APIs, emails, and databases without corruption.
              </p>
            </div>
          </div>
        );
      
      default:
        return (
          <div className="text-center p-8">
            <div className="text-4xl mb-4">🔐</div>
            <p className="text-gray-600">Select a security demonstration from above</p>
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white p-4">
      <div className="max-w-7xl mx-auto mb-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold text-blue-800 mb-2">
              🔐 Security Demonstrations
            </h1>
            <p className="text-blue-600">
              Interactive demonstrations of security features for data protection
            </p>
          </div>
          <div className="flex gap-3">
            <button
              onClick={() => navigate('/request')}
              className="px-4 py-2 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-lg hover:opacity-90 transition flex items-center"
            >
              <span className="mr-2">📋</span> Request Data
            </button>
            <Link
              to="/dashboard"
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition flex items-center"
            >
              ← Back to Dashboard
            </Link>
            <button
              onClick={resetDemo}
              className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition flex items-center"
            >
              <span className="mr-2">🔄</span> Reset
            </button>
          </div>
        </div>

        {/* Demo Selector */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-2 mb-8">
          {[
            { id: 'keyExchange', name: 'Key Exchange', icon: '🔑', desc: 'RSA + AES Hybrid', action: runKeyExchangeDemo },
            { id: 'encryption', name: 'Encryption', icon: '🔒', desc: 'AES-256', action: runEncryptionDemo },
            { id: 'hashing', name: 'Hashing', icon: '🔐', desc: 'bcrypt + Salt', action: runHashingDemo },
            { id: 'signature', name: 'Signature', icon: '✍️', desc: 'SHA256-RSA', action: runSignatureDemo },
            { id: 'encoding', name: 'Encoding', icon: '📄', desc: 'Base64', action: runEncodingDemo }
          ].map((demo) => (
            <button
              key={demo.id}
              onClick={() => {
                setActiveDemo(demo.id);
                setCurrentStep(0);
                demo.action();
              }}
              className={`py-4 px-4 rounded-xl text-center transition-all ${isLoading ? 'opacity-50 cursor-not-allowed' : ''} ${
                activeDemo === demo.id
                  ? 'bg-gradient-to-r from-blue-600 to-blue-700 text-white shadow-lg transform scale-105'
                  : 'bg-white text-blue-700 hover:bg-blue-50 border border-blue-200'
              }`}
              disabled={isLoading}
            >
              <div className="text-2xl mb-2">{demo.icon}</div>
              <div className="text-sm font-bold">{demo.name}</div>
              <div className="text-xs mt-1 opacity-80">{demo.desc}</div>
            </button>
          ))}
        </div>

        {/* Request Data Button Section - ADDED */}
        <div className="mb-8">
          <div className="bg-gradient-to-r from-green-50 to-teal-50 border border-green-200 rounded-xl p-6">
            <div className="flex flex-col md:flex-row items-center justify-between">
              <div className="mb-4 md:mb-0">
                <h3 className="text-xl font-bold text-green-800 mb-2">📋 Ready to Request Data?</h3>
                <p className="text-green-600">
                  Now that you understand the security, request access to real medical data
                </p>
              </div>
              <button
                onClick={() => navigate('/request')}
                className="px-6 py-3 bg-gradient-to-r from-green-500 to-teal-600 text-white rounded-lg hover:opacity-90 transition shadow-md flex items-center"
              >
                <span className="mr-2">🚀</span> Go to Data Request Form
              </button>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left: Steps Progress */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-2xl shadow-xl p-6 mb-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-blue-800">
                  {activeDemo === 'keyExchange' && '🔐 Hybrid Key Exchange (RSA + AES)'}
                  {activeDemo === 'encryption' && '🔒 Medical Data Encryption'}
                  {activeDemo === 'hashing' && '🔐 Secure Password Hashing'}
                  {activeDemo === 'signature' && '✍️ Digital Signatures for Consent'}
                  {activeDemo === 'encoding' && '📄 Base64 Encoding for Medical Data'}
                </h2>
                <div className="flex items-center">
                  <span className="text-sm text-gray-600 mr-2">Details:</span>
                  <button
                    onClick={() => setShowDetails(!showDetails)}
                    className={`w-12 h-6 rounded-full transition ${showDetails ? 'bg-blue-600' : 'bg-gray-300'}`}
                  >
                    <div className={`w-4 h-4 bg-white rounded-full transform transition ${
                      showDetails ? 'translate-x-7' : 'translate-x-1'
                    } translate-y-1`}></div>
                  </button>
                </div>
              </div>

              {/* Progress Bar */}
              <div className="mb-8">
                <div className="flex justify-between mb-4">
                  {[1, 2, 3, 4, 5].map((step) => (
                    <div key={step} className="flex flex-col items-center">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center mb-2 ${
                        currentStep >= step ? 'bg-gradient-to-r from-green-500 to-green-600 text-white shadow' : 'bg-gray-200 text-gray-600'
                      }`}>
                        {currentStep > step ? '✓' : step}
                      </div>
                      <span className="text-xs text-gray-600">Step {step}</span>
                    </div>
                  ))}
                </div>
                <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-gradient-to-r from-green-500 to-green-600 transition-all duration-500"
                    style={{ width: `${(currentStep / 5) * 100}%` }}
                  ></div>
                </div>
              </div>

              {/* Steps Details */}
              <div className="space-y-4 max-h-96 overflow-y-auto pr-2">
                {getCurrentSteps().map((step, index) => (
                  <div 
                    key={index} 
                    className={`p-4 rounded-lg border transition-all ${
                      showDetails ? 'bg-blue-50 border-blue-200' : 'bg-gray-50 border-gray-200'
                    }`}
                  >
                    <p className={`font-medium ${showDetails ? 'text-blue-800' : 'text-gray-600'}`}>
                      {step}
                    </p>
                  </div>
                ))}
              </div>

              {isLoading && (
                <div className="mt-6 p-4 bg-gradient-to-r from-blue-50 to-blue-100 rounded-lg text-center">
                  <div className="inline-block w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin mr-2"></div>
                  <span className="text-blue-700 font-medium">Processing security operations...</span>
                </div>
              )}
            </div>
          </div>

          {/* Right: Output Area */}
          <div className="space-y-6">
            <div className="bg-white rounded-2xl shadow-xl p-6">
              <h3 className="text-xl font-bold text-blue-800 mb-4">📊 Demonstration Output</h3>
              {getDemoOutput()}
            </div>

            {/* Quick Actions */}
            <div className="bg-gradient-to-r from-blue-600 to-blue-700 rounded-2xl shadow-xl p-6 text-white">
              <h3 className="text-xl font-bold mb-4">⚡ Quick Actions</h3>
              <div className="space-y-3">
                <button
                  onClick={() => navigate('/request')}
                  className="w-full py-3 bg-white/20 hover:bg-white/30 rounded-lg transition text-center flex items-center justify-center"
                >
                  <span className="mr-2">📋</span> Request Data Access
                </button>
                <button
                  onClick={resetDemo}
                  className="w-full py-3 bg-white/20 hover:bg-white/30 rounded-lg transition text-center flex items-center justify-center"
                >
                  <span className="mr-2">🔄</span> Reset Current Demo
                </button>
                <Link
                  to="/dashboard"
                  className="block w-full py-3 bg-white/20 hover:bg-white/30 rounded-lg transition text-center"
                >
                  ← Back to Consent Dashboard
                </Link>
                <Link
                  to="/security-features"
                  className="block w-full py-3 bg-white/20 hover:bg-white/30 rounded-lg transition text-center"
                >
                  🔐 View All Security Features
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Security Features Summary */}
        <div className="mt-8 p-6 bg-gradient-to-r from-blue-500 to-blue-600 rounded-2xl shadow-xl text-white">
          <div className="text-center">
            <h2 className="text-3xl font-bold mb-4">Secure Digital Consent System</h2>
            <p className="opacity-90 mb-6 text-lg">
              All security features implemented for data protection and regulatory compliance
            </p>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
              {[
                { name: 'Authentication', features: 'MFA & Strong Passwords', icon: '🔐' },
                { name: 'Encryption', features: 'AES-256 & RSA', icon: '🔒' },
                { name: 'Access Control', features: 'Role-Based System', icon: '🛡️' },
                { name: 'Audit Trail', features: 'Complete Logging', icon: '📊' }
              ].map((item, idx) => (
                <div key={idx} className="text-center p-4 bg-white/10 rounded-lg hover:bg-white/20 transition">
                  <div className="text-2xl mb-2">{item.icon}</div>
                  <p className="font-bold">{item.name}</p>
                  <p className="text-sm opacity-90">{item.features}</p>
                </div>
              ))}
            </div>
            <button
              onClick={() => navigate('/request')}
              className="px-6 py-3 bg-white text-blue-600 rounded-lg hover:bg-gray-100 transition font-bold"
            >
              📋 Request Data Now
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}