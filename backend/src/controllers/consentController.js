const pool = require('../config/db');
const logAudit = require('../utils/auditLogger');
const cryptoUtils = require('../utils/crypto');

/**
 * GRANT CONSENT with REAL encryption
 */
const grantConsent = async (req, res) => {
  try {
    const ownerId = req.user.userId;
    const { requester_id, data_type } = req.body;

    console.log(`Granting consent: owner=${ownerId}, requester=${requester_id}, type=${data_type}`);

    // 1. Get owner's private key and requester's public key
    const [ownerKeys, requesterKeys] = await Promise.all([
      pool.query('SELECT private_key FROM user_keys WHERE user_id = $1', [ownerId]),
      pool.query('SELECT public_key FROM user_keys WHERE user_id = $1', [requester_id])
    ]);

    // If keys don't exist, create demo keys
    if (!ownerKeys.rows[0] || !requesterKeys.rows[0]) {
      console.log('Generating demo keys...');
      
      // Generate and save keys for owner
      if (!ownerKeys.rows[0]) {
        const { publicKey, privateKey } = cryptoUtils.generateKeyPair();
        await pool.query(
          'INSERT INTO user_keys (user_id, public_key, private_key) VALUES ($1, $2, $3)',
          [ownerId, publicKey, privateKey]
        );
        ownerKeys.rows[0] = { private_key: privateKey };
      }
      
      // Generate and save keys for requester  
      if (!requesterKeys.rows[0]) {
        const { publicKey, privateKey } = cryptoUtils.generateKeyPair();
        await pool.query(
          'INSERT INTO user_keys (user_id, public_key, private_key) VALUES ($1, $2, $3)',
          [requester_id, publicKey, privateKey]
        );
        requesterKeys.rows[0] = { public_key: publicKey };
      }
    }

    // 2. Create consent payload
    const consentPayload = {
      data_owner_id: ownerId,
      requester_id: requester_id,
      data_type: data_type,
      granted_at: new Date().toISOString(),
      expires_at: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString()
    };

    // 3. BASE64 ENCODING (Rubric requirement)
    const encodedPayload = cryptoUtils.base64Encode(JSON.stringify(consentPayload));
    console.log('✅ Base64 encoded payload generated');

    // 4. ENCRYPT with requester's public key
    const encrypted = cryptoUtils.encryptHybrid(
      encodedPayload,
      requesterKeys.rows[0].public_key
    );

    // 5. DIGITAL SIGNATURE with owner's private key
    const signature = cryptoUtils.signData(
      encrypted.encryptedData,
      ownerKeys.rows[0].private_key
    );

    // 6. Store in database
    const result = await pool.query(
      `INSERT INTO consent_records
       (data_owner_id, requester_id, data_type,
        consent_status, encrypted_consent, digital_signature,
        encrypted_key, iv)
       VALUES ($1, $2, $3, 'ACTIVE', $4, $5, $6, $7)
       RETURNING consent_id`,
      [
        ownerId,
        requester_id,
        data_type,
        encrypted.encryptedData,
        signature,
        encrypted.encryptedKey,
        encrypted.iv
      ]
    );

    // 7. Log audit
    await logAudit({
      userId: ownerId,
      action: 'GRANT_CONSENT',
      resource: 'CONSENT',
      status: 'SUCCESS',
      ip_address: req.ip
    });

    return res.status(201).json({
      message: 'Consent granted with encryption and digital signature',
      consentId: result.rows[0].consent_id,
      encryption: 'AES-256-CBC + RSA-2048',
      signature: 'SHA256 with RSA',
      encoding: 'Base64'
    });

  } catch (error) {
    console.error('Consent grant error:', error);
    return res.status(500).json({ 
      message: 'Server error',
      error: error.message 
    });
  }
};

/**
 * ACCESS DATA with verification
 */
const accessData = async (req, res) => {
  try {
    const requesterId = req.user.userId;
    const { owner_id, data_type } = req.body;

    console.log(`Access data request: requester=${requesterId}, owner=${owner_id}, type=${data_type}`);

    // 1. Find consent record
    const result = await pool.query(
      `SELECT * FROM consent_records
       WHERE data_owner_id = $1
         AND requester_id = $2
         AND data_type = $3
         AND consent_status = 'ACTIVE'
         AND revoked_at IS NULL`,
      [owner_id, requesterId, data_type]
    );

    if (result.rows.length === 0) {
      await logAudit({
        userId: requesterId,
        action: 'ACCESS_DATA',
        resource: 'DATA',
        status: 'DENIED',
        ip_address: req.ip,
        reason: 'No valid consent found'
      });
      return res.status(403).json({ message: 'No valid consent found' });
    }

    const consent = result.rows[0];

    // 2. Get requester's private key
    const requesterKeys = await pool.query(
      'SELECT private_key FROM user_keys WHERE user_id = $1',
      [requesterId]
    );

    if (!requesterKeys.rows[0]) {
      return res.status(400).json({ message: 'Decryption key not found for requester' });
    }

    // 3. Get owner's public key
    const ownerKeys = await pool.query(
      'SELECT public_key FROM user_keys WHERE user_id = $1',
      [owner_id]
    );

    if (!ownerKeys.rows[0]) {
      return res.status(400).json({ message: 'Public key not found for owner' });
    }

    // 4. VERIFY DIGITAL SIGNATURE
    const isValidSignature = cryptoUtils.verifySignature(
      consent.encrypted_consent,
      consent.digital_signature,
      ownerKeys.rows[0].public_key
    );

    if (!isValidSignature) {
      await logAudit({
        userId: requesterId,
        action: 'ACCESS_DATA',
        resource: 'DATA',
        status: 'FAILED',
        ip_address: req.ip,
        reason: 'Invalid digital signature'
      });
      return res.status(403).json({ message: 'Consent tampered - invalid signature' });
    }

    // 5. DECRYPT the consent data
    const decryptedBase64 = cryptoUtils.decryptHybrid(
      consent.encrypted_consent,
      consent.encrypted_key,
      consent.iv,
      requesterKeys.rows[0].private_key
    );

    // 6. BASE64 DECODE
    const decodedJson = cryptoUtils.base64Decode(decryptedBase64);
    const consentData = JSON.parse(decodedJson);

    console.log('✅ Successfully decrypted and verified consent');

    // 7. Log successful access
    await logAudit({
      userId: requesterId,
      action: 'ACCESS_DATA',
      resource: 'DATA',
      status: 'SUCCESS',
      ip_address: req.ip
    });

    return res.status(200).json({
      message: 'Access granted - Consent verified and decrypted',
      data: consentData,
      security: {
        encryption: 'AES-256-CBC',
        keyExchange: 'RSA-2048',
        signature: 'SHA256 with RSA - VERIFIED',
        encoding: 'Base64 - DECODED'
      }
    });

  } catch (error) {
    console.error('Access data error:', error);
    await logAudit({
      userId: req.user.userId,
      action: 'ACCESS_DATA',
      resource: 'DATA',
      status: 'FAILED',
      ip_address: req.ip,
      reason: error.message
    });
    return res.status(500).json({ 
      message: 'Server error',
      error: error.message 
    });
  }
};

/**
 * REVOKE CONSENT
 */
const revokeConsent = async (req, res) => {
  try {
    const ownerId = req.user.userId;
    const { consent_id } = req.body;

    console.log(`Revoking consent: owner=${ownerId}, consent=${consent_id}`);

    if (!consent_id) {
      return res.status(400).json({ message: 'Consent ID required' });
    }

    // Verify ownership and update
    const result = await pool.query(
      `UPDATE consent_records 
       SET consent_status = 'REVOKED', 
           revoked_at = NOW()
       WHERE consent_id = $1 AND data_owner_id = $2
       RETURNING consent_id`,
      [consent_id, ownerId]
    );

    if (result.rows.length === 0) {
      await logAudit({
        userId: ownerId,
        action: 'REVOKE_CONSENT',
        resource: 'CONSENT',
        status: 'FAILED',
        ip_address: req.ip,
        reason: 'Not found or unauthorized'
      });
      return res.status(403).json({ 
        message: 'Consent not found or unauthorized' 
      });
    }

    // Log audit
    await logAudit({
      userId: ownerId,
      action: 'REVOKE_CONSENT',
      resource: 'CONSENT',
      status: 'SUCCESS',
      ip_address: req.ip
    });

    return res.status(200).json({
      message: 'Consent revoked successfully',
      consentId: consent_id
    });

  } catch (error) {
    console.error('Revoke consent error:', error);
    return res.status(500).json({ 
      message: 'Server error',
      error: error.message 
    });
  }
};

/**
 * DEMO FUNCTION - For testing crypto
 */
const demoCrypto = async (req, res) => {
  try {
    const { data } = req.body;
    
    if (!data) {
      return res.status(400).json({ message: 'Data required' });
    }

    // Generate key pair
    const { publicKey, privateKey } = cryptoUtils.generateKeyPair();
    
    // Base64 encode
    const base64Encoded = cryptoUtils.base64Encode(data);
    
    // Encrypt
    const encrypted = cryptoUtils.encryptHybrid(base64Encoded, publicKey);
    
    // Sign
    const signature = cryptoUtils.signData(encrypted.encryptedData, privateKey);
    
    // Verify signature
    const isValid = cryptoUtils.verifySignature(
      encrypted.encryptedData, 
      signature, 
      publicKey
    );

    // Decrypt
    const decryptedBase64 = cryptoUtils.decryptHybrid(
      encrypted.encryptedData,
      encrypted.encryptedKey,
      encrypted.iv,
      privateKey
    );
    
    const decrypted = cryptoUtils.base64Decode(decryptedBase64);

    return res.status(200).json({
      message: 'Crypto demo completed',
      input: data,
      base64: base64Encoded,
      encrypted: encrypted.encryptedData.substring(0, 50) + '...',
      signature: signature.substring(0, 50) + '...',
      signatureValid: isValid,
      decrypted: decrypted,
      security: {
        encryption: 'AES-256-CBC + RSA-2048 Hybrid',
        signature: 'SHA256 with RSA',
        encoding: 'Base64'
      }
    });

  } catch (error) {
    console.error('Crypto demo error:', error);
    return res.status(500).json({ 
      message: 'Crypto demo failed',
      error: error.message 
    });
  }
};

// EXPORT ALL FUNCTIONS
module.exports = {
  grantConsent,
  accessData,
  revokeConsent,
  demoCrypto
};