const PricingRule = require('../../models/PricingRule');

const pricingRulesSeeder = async () => {
  try {
    // Check if pricing rules already exist
    const existingRules = await PricingRule.countDocuments();
    
    if (existingRules > 0) {
      console.log('Pricing rules already exist, skipping...');
      return;
    }

    // Create default pricing rules
    const defaultRules = [
      {
        name: 'Standard Delivery',
        description: 'Standard delivery pricing for regular packages',
        base_fare: 5.00,
        per_km_rate: 2.50,
        minimum_fare: 8.00,
        maximum_fare: 100.00,
        peak_hour_multiplier: 1.2,
        night_charge_multiplier: 1.3,
        weekend_multiplier: 1.1,
        holiday_multiplier: 1.5,
        is_active: true,
        effective_from: new Date(),
        created_by: null
      },
      {
        name: 'Express Delivery',
        description: 'Fast delivery service with premium pricing',
        base_fare: 8.00,
        per_km_rate: 3.50,
        minimum_fare: 12.00,
        maximum_fare: 150.00,
        peak_hour_multiplier: 1.3,
        night_charge_multiplier: 1.4,
        weekend_multiplier: 1.2,
        holiday_multiplier: 1.6,
        is_active: true,
        effective_from: new Date(),
        created_by: null
      },
      {
        name: 'Economy Delivery',
        description: 'Budget-friendly delivery option',
        base_fare: 3.00,
        per_km_rate: 1.80,
        minimum_fare: 6.00,
        maximum_fare: 80.00,
        peak_hour_multiplier: 1.1,
        night_charge_multiplier: 1.2,
        weekend_multiplier: 1.05,
        holiday_multiplier: 1.3,
        is_active: true,
        effective_from: new Date(),
        created_by: null
      }
    ];

    // Insert pricing rules
    for (const ruleData of defaultRules) {
      const rule = new PricingRule(ruleData);
      await rule.save();
    }

    console.log('Default pricing rules created successfully');
  } catch (error) {
    console.error('Error creating pricing rules:', error);
    throw error;
  }
};

module.exports = pricingRulesSeeder;
