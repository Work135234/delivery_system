const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { validate, userSchemas } = require('../middleware/validation');
const { auth, requireRole } = require('../middleware/auth');

// Get user profile
router.get('/profile', auth, userController.getProfile);

// Update user profile
router.put('/profile',
  auth,
  validate(userSchemas.update),
  userController.updateProfile
);

// Change password
router.put('/change-password',
  auth,
  validate(userSchemas.changePassword),
  userController.changePassword
);

// Upload profile picture
router.post('/profile-picture',
  auth,
  userController.uploadProfilePicture
);

// Get user by ID (admin only)
router.get('/:id',
  auth,
  requireRole(['admin', 'dispatcher']),
  userController.getUserById
);

// Get all users (admin only)
router.get('/',
  auth,
  requireRole(['admin']),
  userController.getAllUsers
);

// Update user (admin only)
router.put('/:id',
  auth,
  requireRole(['admin']),
  validate(userSchemas.update),
  userController.updateUser
);

// Delete user (admin only)
router.delete('/:id',
  auth,
  requireRole(['admin']),
  userController.deleteUser
);

// Get drivers (dispatcher/admin only)
router.get('/drivers/list',
  auth,
  requireRole(['admin', 'dispatcher']),
  userController.getDrivers
);

// Get driver by ID (dispatcher/admin only)
router.get('/drivers/:id',
  auth,
  requireRole(['admin', 'dispatcher']),
  userController.getDriverById
);

module.exports = router;
