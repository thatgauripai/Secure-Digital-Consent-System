const { Pool } = require('pg');
require('dotenv').config();

const poolConfig = {
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  
  // Add these to fix timeout
  connectionTimeoutMillis: 0, // No connection timeout
  idleTimeoutMillis: 0, // Keep connections forever
  max: 10,
};

const pool = new Pool(poolConfig);

// Handle connection errors gracefully
pool.on('error', (err) => {
  console.error('Unexpected database error:', err.message);
  // Don't crash - let queries handle reconnection
});

// Verify connection on startup
(async () => {
  try {
    const client = await pool.connect();
    console.log('✅ PostgreSQL connected successfully');
    client.release();
  } catch (err) {
    console.error('❌ Failed to connect to PostgreSQL:', err.message);
    console.log('Check if PostgreSQL is running:');
    console.log('  sudo service postgresql status');
    console.log('  sudo service postgresql start');
  }
})();

module.exports = pool;