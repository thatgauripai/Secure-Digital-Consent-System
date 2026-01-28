const express = require('express');
const router = express.Router();
const { 
  registerUser, 
  loginUser, 
  generateOTP, 
  verifyOTP 
} = require('../controllers/authController');

router.post('/register', registerUser);
router.post('/login', loginUser);
router.post('/mfa/generate', generateOTP);
router.post('/mfa/verify', verifyOTP);

module.exports = router;