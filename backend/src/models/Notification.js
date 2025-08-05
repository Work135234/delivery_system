const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true },
  message: { type: String, required: true },
  type: { type: String, enum: ['info', 'success', 'warning', 'error', 'booking_update', 'payment', 'system'], default: 'info' },
  is_read: { type: Boolean, default: false },
  is_sent: { type: Boolean, default: false },
  sent_at: { type: Date },
  read_at: { type: Date },
  metadata: { type: Object },
}, { timestamps: true });

module.exports = mongoose.model('Notification', notificationSchema);
