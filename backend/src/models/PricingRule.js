const mongoose = require('mongoose');

const pricingRuleSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: { type: String },
  base_fare: { type: Number, default: 0 },
  per_km_rate: { type: Number, default: 0 },
  minimum_fare: { type: Number, default: 0 },
  maximum_fare: { type: Number },
  peak_hour_multiplier: { type: Number, default: 1.0 },
  night_charge_multiplier: { type: Number, default: 1.0 },
  weekend_multiplier: { type: Number, default: 1.0 },
  holiday_multiplier: { type: Number, default: 1.0 },
  is_active: { type: Boolean, default: true },
  effective_from: { type: Date, default: Date.now },
  effective_until: { type: Date },
  created_by: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true });

module.exports = mongoose.model('PricingRule', pricingRuleSchema);
