const express = require('express');
const router = express.Router();
const authenticate = require('../middleware/authenticate');
const { viewAuditLogs } = require('../controllers/auditController');

router.get('/', authenticate, viewAuditLogs);

module.exports = router;