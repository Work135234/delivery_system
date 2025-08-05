const PricingRule = require('../models/PricingRule');

// Calculate distance between two points using Haversine formula
const calculateDistance = (lat1, lon1, lat2, lon2) => {
  const R = 6371; // Radius of the Earth in kilometers
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = 
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
    Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  const distance = R * c; // Distance in kilometers
  return distance;
};

// Get active pricing rule
const getActivePricingRule = async () => {
  try {
    const now = new Date();
    const rule = await PricingRule.findOne({
      is_active: true,
      $or: [
        { effective_until: { $gt: now } },
        { effective_until: null }
      ]
    }).sort({ effective_from: -1 });

    return rule;
  } catch (error) {
    throw new Error('Failed to get pricing rule');
  }
};

// Calculate base fare
const calculateBaseFare = (pricingRule) => {
  return pricingRule.base_fare || 0;
};

// Calculate distance fare
const calculateDistanceFare = (distance, pricingRule) => {
  const perKmRate = pricingRule.per_km_rate || 0;
  return distance * perKmRate;
};

// Apply multipliers based on time and conditions
const applyMultipliers = (baseFare, pricingRule, bookingData) => {
  let multiplier = 1.0;
  const now = new Date();
  const hour = now.getHours();
  const dayOfWeek = now.getDay();

  // Peak hour multiplier (example: 7-9 AM and 5-7 PM)
  if ((hour >= 7 && hour <= 9) || (hour >= 17 && hour <= 19)) {
    multiplier *= pricingRule.peak_hour_multiplier || 1.0;
  }

  // Night charge multiplier (example: 10 PM to 6 AM)
  if (hour >= 22 || hour <= 6) {
    multiplier *= pricingRule.night_charge_multiplier || 1.0;
  }

  // Weekend multiplier
  if (dayOfWeek === 0 || dayOfWeek === 6) { // Sunday or Saturday
    multiplier *= pricingRule.weekend_multiplier || 1.0;
  }

  // Holiday multiplier (you might want to check against a holiday calendar)
  // multiplier *= pricingRule.holiday_multiplier || 1.0;

  return baseFare * multiplier;
};

// Calculate total fare
const calculateTotalFare = (baseFare, distanceFare, pricingRule, bookingData) => {
  let totalFare = baseFare + distanceFare;

  // Apply multipliers
  totalFare = applyMultipliers(totalFare, pricingRule, bookingData);

  // Apply minimum fare
  if (pricingRule.minimum_fare && totalFare < pricingRule.minimum_fare) {
    totalFare = pricingRule.minimum_fare;
  }

  // Apply maximum fare
  if (pricingRule.maximum_fare && totalFare > pricingRule.maximum_fare) {
    totalFare = pricingRule.maximum_fare;
  }

  return Math.round(totalFare * 100) / 100; // Round to 2 decimal places
};

// Main fare calculation function
const calculateFare = async (bookingData) => {
  try {
    const {
      pickup_latitude,
      pickup_longitude,
      delivery_latitude,
      delivery_longitude,
      package_weight,
      priority = 'medium'
    } = bookingData;

    // Calculate distance
    const distance = calculateDistance(
      pickup_latitude,
      pickup_longitude,
      delivery_latitude,
      delivery_longitude
    );

    // Get active pricing rule
    const pricingRule = await getActivePricingRule();
    if (!pricingRule) {
      throw new Error('No active pricing rule found');
    }

    // Calculate base fare
    const baseFare = calculateBaseFare(pricingRule);

    // Calculate distance fare
    const distanceFare = calculateDistanceFare(distance, pricingRule);

    // Calculate total fare
    const totalFare = calculateTotalFare(baseFare, distanceFare, pricingRule, bookingData);

    // Apply priority multiplier
    let priorityMultiplier = 1.0;
    switch (priority) {
      case 'low':
        priorityMultiplier = 0.9;
        break;
      case 'high':
        priorityMultiplier = 1.2;
        break;
      case 'urgent':
        priorityMultiplier = 1.5;
        break;
      default:
        priorityMultiplier = 1.0;
    }

    const finalFare = Math.round(totalFare * priorityMultiplier * 100) / 100;

    return {
      base_fare: baseFare,
      distance_fare: distanceFare,
      total_fare: finalFare,
      distance: Math.round(distance * 100) / 100,
      pricing_rule: pricingRule.name,
      breakdown: {
        base_fare: baseFare,
        distance_fare: distanceFare,
        priority_multiplier: priorityMultiplier,
        final_fare: finalFare
      }
    };
  } catch (error) {
    throw new Error(`Fare calculation failed: ${error.message}`);
  }
};

// Get pricing rules
const getPricingRules = async () => {
  try {
    const rules = await PricingRule.find().sort({ createdAt: -1 });
    return rules.map(rule => rule.toObject());
  } catch (error) {
    throw new Error('Failed to get pricing rules');
  }
};

// Create pricing rule
const createPricingRule = async (ruleData) => {
  try {
    const rule = new PricingRule(ruleData);
    await rule.save();
    return rule.toObject();
  } catch (error) {
    throw new Error('Failed to create pricing rule');
  }
};

// Update pricing rule
const updatePricingRule = async (ruleId, updateData) => {
  try {
    const rule = await PricingRule.findByIdAndUpdate(ruleId, updateData, { new: true });
    if (!rule) {
      throw new Error('Pricing rule not found');
    }
    return rule.toObject();
  } catch (error) {
    throw new Error('Failed to update pricing rule');
  }
};

// Delete pricing rule
const deletePricingRule = async (ruleId) => {
  try {
    const rule = await PricingRule.findByIdAndDelete(ruleId);
    if (!rule) {
      throw new Error('Pricing rule not found');
    }
    return rule.toObject();
  } catch (error) {
    throw new Error('Failed to delete pricing rule');
  }
};

module.exports = {
  calculateFare,
  calculateDistance,
  getActivePricingRule,
  getPricingRules,
  createPricingRule,
  updatePricingRule,
  deletePricingRule
};
