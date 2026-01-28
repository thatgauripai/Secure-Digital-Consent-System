const pool = require('../config/db');

const logAudit = async ({ userId, action, resource, status, ip_address, reason = null }) => {
  try {
    await pool.query(
      `INSERT INTO audit_logs (user_id, action, resource, status, ip_address, reason)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [userId, action, resource, status, ip_address, reason]
    );
    console.log(`📝 Audit logged: ${action} - ${status}`);
  } catch (error) {
    console.error('Failed to log audit:', error);
  }
};

module.exports = logAudit;