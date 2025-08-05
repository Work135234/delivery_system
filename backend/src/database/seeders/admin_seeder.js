const User = require('../../models/User');
const bcrypt = require('bcryptjs');

const adminSeeder = async () => {
  try {
    // Check if admin already exists
    const existingAdmin = await User.findOne({ email: 'admin@deliveryapp.com' });
    
    if (existingAdmin) {
      console.log('Admin user already exists, skipping...');
      return;
    }

    // Create admin user
    const adminData = {
      email: 'admin@deliveryapp.com',
      phone: '+1234567890',
      password: 'admin123',
      first_name: 'Admin',
      last_name: 'User',
      role: 'admin',
      is_verified: true,
      is_active: true
    };

    const admin = new User(adminData);
    await admin.save();

    console.log('Admin user created successfully');
    console.log('Email: admin@deliveryapp.com');
    console.log('Password: admin123');
  } catch (error) {
    console.error('Error creating admin user:', error);
    throw error;
  }
};

module.exports = adminSeeder;
