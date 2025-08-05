const mongoose = require('mongoose');
const connectDB = require('../config/db');

// Connect to MongoDB
const initializeDatabase = async () => {
  try {
    await connectDB();
    console.log('Database connected successfully');
  } catch (error) {
    console.error('Database connection failed:', error);
    process.exit(1);
  }
};

module.exports = initializeDatabase;
