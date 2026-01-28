// authController.js - COMPLETE FIXED VERSION
const bcrypt = require('bcrypt');
const pool = require('../config/db');
const jwt = require('jsonwebtoken');
const speakeasy = require('speakeasy');

// User Registration
exports.registerUser = async (req, res) => {
  try {
    let { username, email, password, role } = req.body;
    
    console.log('Registration attempt:', { username, email, role });

    if (!email || !password || !role) {
      return res.status(400).json({ 
        message: 'Email, password and role are required',
        received: req.body 
      });
    }

    if (!username) username = email;

    const userCheck = await pool.query(
      'SELECT user_id FROM users WHERE email = $1',
      [email]
    );

    if (userCheck.rows.length > 0) {
      return res.status(409).json({ 
        message: 'User already exists with this email',
        email: email 
      });
    }

    const saltRounds = 10;
    const passwordHash = await bcrypt.hash(password, saltRounds);

    const roleResult = await pool.query(
      'SELECT role_id FROM roles WHERE UPPER(role_name) = UPPER($1)',
      [role]
    );

    if (roleResult.rows.length === 0) {
      return res.status(400).json({ 
        message: 'Invalid role. Must be: data_owner, data_requester, or admin',
        validRoles: ['data_owner', 'data_requester', 'admin']
      });
    }

    const roleId = roleResult.rows[0].role_id;

    const newUser = await pool.query(
      `INSERT INTO users (username, email, password_hash, role_id, is_mfa_enabled)
       VALUES ($1, $2, $3, $4, $5) RETURNING user_id`,
      [username, email, passwordHash, roleId, true] // Enable MFA by default
    );

    console.log('User registered successfully:', newUser.rows[0]);

    return res.status(201).json({
      message: 'User registered successfully',
      userId: newUser.rows[0].user_id,
      username: username,
      role: role
    });

  } catch (error) {
    console.error('Registration error details:', error);
    return res.status(500).json({ 
      message: 'Server error',
      error: error.message 
    });
  }
};

// User Login - UPDATED TO GENERATE OTP
exports.loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password required' });
    }

    const userResult = await pool.query(
      `SELECT u.user_id, u.username, u.email, u.password_hash, 
              u.is_mfa_enabled, r.role_name
       FROM users u
       JOIN roles r ON u.role_id = r.role_id
       WHERE u.email = $1`,
      [email]
    );

    if (userResult.rows.length === 0) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const user = userResult.rows[0];
    const passwordMatch = await bcrypt.compare(password, user.password_hash);

    if (!passwordMatch) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    // Check if MFA is enabled
    if (user.is_mfa_enabled) {
      //  GENERATE OTP HERE (don't just return mfaRequired)
      const secret = speakeasy.generateSecret({ length: 20 });
      const otp = speakeasy.totp({
        secret: secret.base32,
        encoding: 'base32',
        step: 300 // 5 minutes
      });

      const expiresAt = new Date(Date.now() + 5 * 60 * 1000);

      // Store OTP in DB
      await pool.query(
        `INSERT INTO otp_records (user_id, otp_code, expires_at)
         VALUES ($1, $2, $3)`,
        [user.user_id, otp, expiresAt]
      );

      //  LOG OTP TO CONSOLE FOR DEMO
      console.log('══════════════════════════════════════════════════');
      console.log(`🔐 MFA OTP GENERATED FOR USER:`);
      console.log(`📧 Email: ${user.email}`);
      console.log(`🆔 User ID: ${user.user_id}`);
      console.log(`🔢 OTP CODE: ${otp}`);
      console.log(`⏰ Expires at: ${expiresAt.toLocaleTimeString()}`);
      console.log('══════════════════════════════════════════════════');

      return res.status(200).json({
        message: 'MFA required',
        mfaRequired: true,
        userId: user.user_id,
        otp: otp // For demo only - remove in production
      });
    }

    // If MFA is disabled (shouldn't happen), generate token directly
    const token = jwt.sign(
      { userId: user.user_id, role: user.role_name },
      process.env.JWT_SECRET || 'default_secret',
      { expiresIn: process.env.JWT_EXPIRES_IN || '15m' }
    );

    return res.status(200).json({
      message: 'Login successful',
      token,
      role: user.role_name,
      userId: user.user_id
    });

  } catch (error) {
    console.error('Login error:', error);
    return res.status(500).json({ message: 'Server error' });
  }
};

// Generate OTP (separate endpoint if needed)
exports.generateOTP = async (req, res) => {
  try {
    const { userId } = req.body;

    if (!userId) {
      return res.status(400).json({ message: 'User ID required' });
    }

    const secret = speakeasy.generateSecret({ length: 20 });
    const otp = speakeasy.totp({
      secret: secret.base32,
      encoding: 'base32',
      step: 300 // 5 minutes
    });

    const expiresAt = new Date(Date.now() + 5 * 60 * 1000);

    await pool.query(
      `INSERT INTO otp_records (user_id, otp_code, expires_at)
       VALUES ($1, $2, $3)`,
      [userId, otp, expiresAt]
    );

    console.log(`📱 OTP generated for user ${userId}: ${otp}`);

    return res.status(200).json({
      message: 'OTP generated',
      otp: otp // For demo only
    });

  } catch (error) {
    console.error('OTP generation error:', error);
    return res.status(500).json({ message: 'Server error' });
  }
};

// Verify OTP
exports.verifyOTP = async (req, res) => {
  try {
    const { userId, otp } = req.body;

    if (!userId || !otp) {
      return res.status(400).json({ message: 'User ID and OTP required' });
    }

    const otpResult = await pool.query(
      `SELECT * FROM otp_records
       WHERE user_id = $1 AND is_used = false
       ORDER BY otp_id DESC
       LIMIT 1`,
      [userId]
    );

    if (otpResult.rows.length === 0) {
      return res.status(401).json({ message: 'OTP not found' });
    }

    const otpRecord = otpResult.rows[0];

    if (new Date() > otpRecord.expires_at) {
      return res.status(401).json({ message: 'OTP expired' });
    }

    if (otp !== otpRecord.otp_code) {
      return res.status(401).json({ message: 'Invalid OTP' });
    }

    // Mark OTP as used
    await pool.query(
      `UPDATE otp_records SET is_used = true WHERE otp_id = $1`,
      [otpRecord.otp_id]
    );

    // Get user role
    const userResult = await pool.query(
      `SELECT u.user_id, r.role_name
       FROM users u
       JOIN roles r ON u.role_id = r.role_id
       WHERE u.user_id = $1`,
      [userId]
    );

    const user = userResult.rows[0];

    // Generate JWT token
    const token = jwt.sign(
      { userId: user.user_id, role: user.role_name },
      process.env.JWT_SECRET || 'default_secret',
      { expiresIn: process.env.JWT_EXPIRES_IN || '15m' }
    );

    console.log(`✅ OTP verified for user ${userId}`);

    return res.status(200).json({
      message: 'MFA successful',
      token,
      role: user.role_name,
      userId: user.user_id
    });

  } catch (error) {
    console.error('OTP verification error:', error);
    return res.status(500).json({ message: 'Server error' });
  }
};