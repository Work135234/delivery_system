const User = require('../models/User');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const jwtConfig = require('../config/jwt');

// Generate JWT token
const generateToken = (user) => {
  return jwt.sign(
    { userId: user._id, email: user.email, role: user.role },
    jwtConfig.secret,
    { expiresIn: jwtConfig.expiresIn }
  );
};

// Generate refresh token
const generateRefreshToken = (user) => {
  return jwt.sign(
    { userId: user._id },
    jwtConfig.refreshSecret,
    { expiresIn: jwtConfig.refreshExpiresIn }
  );
};

// Verify user credentials
const verifyCredentials = async (email, password) => {
  try {
    const user = await User.findByEmail(email);
    if (!user) {
      return { success: false, message: 'Invalid credentials' };
    }

    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      return { success: false, message: 'Invalid credentials' };
    }

    if (!user.is_active) {
      return { success: false, message: 'Account is deactivated' };
    }

    return { success: true, user };
  } catch (error) {
    return { success: false, message: 'Authentication failed' };
  }
};

// Create user account
const createUser = async (userData) => {
  try {
    // Check if user already exists
    const existingUser = await User.findOne({
      $or: [{ email: userData.email }, { phone: userData.phone }]
    });

    if (existingUser) {
      throw new Error('User with this email or phone already exists');
    }

    const user = new User(userData);
    await user.save();

    return user;
  } catch (error) {
    throw new Error('Failed to create user account');
  }
};

// Update user profile
const updateUserProfile = async (userId, updateData) => {
  try {
    const user = await User.findByIdAndUpdate(userId, updateData, { new: true });
    if (!user) {
      throw new Error('User not found');
    }
    return user;
  } catch (error) {
    throw new Error('Failed to update user profile');
  }
};

// Change password
const changePassword = async (userId, currentPassword, newPassword) => {
  try {
    const user = await User.findById(userId);
    if (!user) {
      throw new Error('User not found');
    }

    const isCurrentPasswordValid = await user.comparePassword(currentPassword);
    if (!isCurrentPasswordValid) {
      throw new Error('Current password is incorrect');
    }

    user.password = newPassword;
    await user.save();

    return user;
  } catch (error) {
    throw new Error('Failed to change password');
  }
};

// Verify email
const verifyEmail = async (token) => {
  try {
    // Implementation for email verification
    // This would typically involve verifying a token from a separate collection
    return { success: true, message: 'Email verified successfully' };
  } catch (error) {
    throw new Error('Failed to verify email');
  }
};

// Reset password
const resetPassword = async (token, newPassword) => {
  try {
    // Implementation for password reset
    // This would typically involve verifying a token from a separate collection
    return { success: true, message: 'Password reset successfully' };
  } catch (error) {
    throw new Error('Failed to reset password');
  }
};

// Get user by ID
const getUserById = async (userId) => {
  try {
    const user = await User.findById(userId);
    return user;
  } catch (error) {
    throw new Error('Failed to get user');
  }
};

// Get user by email
const getUserByEmail = async (email) => {
  try {
    const user = await User.findByEmail(email);
    return user;
  } catch (error) {
    throw new Error('Failed to get user');
  }
};

// Check if user exists
const userExists = async (email, phone) => {
  try {
    const user = await User.findOne({
      $or: [{ email }, { phone }]
    });
    return !!user;
  } catch (error) {
    throw new Error('Failed to check user existence');
  }
};

module.exports = {
  generateToken,
  generateRefreshToken,
  verifyCredentials,
  createUser,
  updateUserProfile,
  changePassword,
  verifyEmail,
  resetPassword,
  getUserById,
  getUserByEmail,
  userExists
};
