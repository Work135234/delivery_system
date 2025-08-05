const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { validate, authSchemas } = require('../middleware/validation');
const { authLimiter, smsEmailLimiter } = require('../middleware/rateLimiting');
const { auth } = require('../middleware/auth');

// Register new user
router.post('/register', 
  authLimiter,
  validate(authSchemas.register),
  authController.register
);

// Login user
router.post('/login', 
  authLimiter,
  validate(authSchemas.login),
  authController.login
);

// Logout user
router.post('/logout', auth, authController.logout);

// Refresh token
router.post('/refresh-token', authController.refreshToken);

// Forgot password
router.post('/forgot-password',
  smsEmailLimiter,
  validate(authSchemas.forgotPassword),
  authController.forgotPassword
);

// Reset password
router.post('/reset-password',
  validate(authSchemas.resetPassword),
  authController.resetPassword
);

// Verify email
router.post('/verify-email/:token', authController.verifyEmail);

// Resend verification email
router.post('/resend-verification',
  smsEmailLimiter,
  authController.resendVerification
);

// Get current user
router.get('/me', auth, authController.getCurrentUser);

// Update password
router.put('/change-password',
  auth,
  validate(authSchemas.resetPassword),
  authController.changePassword
);

module.exports = router;
