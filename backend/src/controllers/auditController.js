const pool = require('../config/db');

exports.viewAuditLogs = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT * FROM audit_logs
       ORDER BY timestamp DESC`
    );

    return res.status(200).json(result.rows);
  } catch (error) {
    return res.status(500).json({ message: 'Server error' });
  }
};
