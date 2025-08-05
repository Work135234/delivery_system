const mongoose = require('mongoose');
const adminSeeder = require('./admin_seeder');
const pricingRulesSeeder = require('./pricing_rules_seeder');

// Connect to MongoDB
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/delivery_app', {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('MongoDB Connected for seeding');
  } catch (err) {
    console.error('MongoDB connection error:', err);
    process.exit(1);
  }
};

// Run all seeders
const runSeeders = async () => {
  try {
    await connectDB();
    
    console.log('Starting database seeding...');
    
    // Run seeders
    await adminSeeder();
    await pricingRulesSeeder();
    
    console.log('Database seeding completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Seeding failed:', error);
    process.exit(1);
  }
};

// Run seeders if this file is executed directly
if (require.main === module) {
  runSeeders();
}

module.exports = { runSeeders };
