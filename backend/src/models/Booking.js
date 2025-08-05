const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  booking_number: { type: String, required: true, unique: true },
  pickup_address: { type: String, required: true },
  pickup_latitude: { type: Number, required: true },
  pickup_longitude: { type: Number, required: true },
  delivery_address: { type: String, required: true },
  delivery_latitude: { type: Number, required: true },
  delivery_longitude: { type: Number, required: true },
  package_description: { type: String },
  package_weight: { type: Number },
  package_dimensions: {
    length: Number,
    width: Number,
    height: Number
  },
  special_instructions: { type: String },
  status: { type: String, enum: ['pending', 'confirmed', 'assigned', 'picked_up', 'in_transit', 'delivered', 'cancelled'], default: 'pending' },
  priority: { type: String, enum: ['low', 'medium', 'high', 'urgent'], default: 'medium' },
  estimated_pickup_time: { type: Date },
  estimated_delivery_time: { type: Date },
  actual_pickup_time: { type: Date },
  actual_delivery_time: { type: Date },
  base_fare: { type: Number, default: 0 },
  distance_fare: { type: Number, default: 0 },
  total_fare: { type: Number, default: 0 },
  payment_status: { type: String, enum: ['pending', 'paid', 'failed', 'refunded'], default: 'pending' },
  payment_method: { type: String, enum: ['cash', 'card', 'mobile_money'] },
  driver: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  dispatcher: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true });

module.exports = mongoose.model('Booking', bookingSchema);