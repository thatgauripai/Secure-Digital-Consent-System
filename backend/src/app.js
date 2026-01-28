const express = require('express');
const app = express();
const consentRoutes = require('./routes/consentRoutes');
const auditRoutes = require('./routes/auditRoutes');
const cors = require('cors');

// Middleware
app.use(express.json());

app.use(cors({
  origin: 'http://localhost:5173',
  credentials: true
}));


// Routes
const authRoutes = require('./routes/authRoutes');
app.use('/api/auth', authRoutes);

app.use('/api/consent', consentRoutes);

app.use('/api/audit', auditRoutes);

// Health check
app.get('/', (req, res) => {
  res.send('Secure Consent Backend is running');
});

module.exports = app;
