const mongoose = require('mongoose');

const deliveryStatusSchema = new mongoose.Schema({
  booking: { type: mongoose.Schema.Types.ObjectId, ref: 'Booking', required: true },
  status: { type: String, enum: ['pending', 'confirmed', 'assigned', 'picked_up', 'in_transit', 'delivered', 'cancelled'], required: true },
  location: { type: String },
  latitude: { type: Number },
  longitude: { type: Number },
  notes: { type: String },
  updated_by: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  estimated_time: { type: Date },
}, { timestamps: true });

module.exports = mongoose.model('DeliveryStatus', deliveryStatusSchema);
