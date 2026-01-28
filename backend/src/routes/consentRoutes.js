// consentRoutes.js - UPDATED
const express = require('express');
const router = express.Router();
const authenticate = require('../middleware/authenticate');
const authorize = require('../middleware/authorize'); // Fixed version
const { 
  grantConsent, 
  accessData, 
  revokeConsent,
  demoCrypto 
} = require('../controllers/consentController');

// Apply proper authorization
router.post('/grant', authenticate, authorize('GRANT_CONSENT'), grantConsent);
router.post('/access', authenticate, authorize('REQUEST_DATA'), accessData);
router.post('/revoke', authenticate, authorize('REVOKE_CONSENT'), revokeConsent);
router.post('/demo', demoCrypto);

module.exports = router;