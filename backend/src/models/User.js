const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  phone: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  first_name: { type: String, required: true },
  last_name: { type: String, required: true },
  role: { type: String, enum: ['user', 'admin', 'dispatcher', 'driver'], default: 'user' },
  is_verified: { type: Boolean, default: false },
  is_active: { type: Boolean, default: true },
  profile_picture: { type: String },
  address: { type: String },
  latitude: { type: Number },
  longitude: { type: Number },
  last_login: { type: Date },
}, { timestamps: true });

userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

userSchema.methods.comparePassword = function(candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

userSchema.methods.getFullName = function() {
  return `${this.first_name} ${this.last_name}`;
};

userSchema.statics.findByEmail = function(email) {
  return this.findOne({ email });
};

userSchema.statics.findByPhone = function(phone) {
  return this.findOne({ phone });
};

userSchema.statics.findActiveDrivers = function() {
  return this.find({ role: 'driver', is_active: true, is_verified: true });
};

module.exports = mongoose.model('User', userSchema);
