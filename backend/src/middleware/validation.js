const Joi = require('joi');

const validate = (schema) => {
  return (req, res, next) => {
    const { error } = schema.validate(req.body);
    
    if (error) {
      const errorMessage = error.details.map(detail => detail.message).join(', ');
      return res.status(400).json({
        success: false,
        message: errorMessage
      });
    }
    
    next();
  };
};

// Validation schemas
const authSchemas = {
  register: Joi.object({
    email: Joi.string().email().required(),
    phone: Joi.string().pattern(/^\+?[1-9]\d{1,14}$/).required(),
    password: Joi.string().min(6).required(),
    first_name: Joi.string().min(2).max(50).required(),
    last_name: Joi.string().min(2).max(50).required(),
    address: Joi.string().optional(),
    latitude: Joi.number().min(-90).max(90).optional(),
    longitude: Joi.number().min(-180).max(180).optional()
  }),

  login: Joi.object({
    email: Joi.string().email().required(),
    password: Joi.string().required()
  }),

  forgotPassword: Joi.object({
    email: Joi.string().email().required()
  }),

  resetPassword: Joi.object({
    token: Joi.string().required(),
    password: Joi.string().min(6).required()
  })
};

const bookingSchemas = {
  create: Joi.object({
    pickup_address: Joi.string().required(),
    pickup_latitude: Joi.number().min(-90).max(90).required(),
    pickup_longitude: Joi.number().min(-180).max(180).required(),
    delivery_address: Joi.string().required(),
    delivery_latitude: Joi.number().min(-90).max(90).required(),
    delivery_longitude: Joi.number().min(-180).max(180).required(),
    package_description: Joi.string().optional(),
    package_weight: Joi.number().positive().optional(),
    package_dimensions: Joi.object({
      length: Joi.number().positive().optional(),
      width: Joi.number().positive().optional(),
      height: Joi.number().positive().optional()
    }).optional(),
    special_instructions: Joi.string().optional(),
    priority: Joi.string().valid('low', 'medium', 'high', 'urgent').optional(),
    estimated_pickup_time: Joi.date().greater('now').optional(),
    payment_method: Joi.string().valid('cash', 'card', 'mobile_money').optional()
  }),

  update: Joi.object({
    pickup_address: Joi.string().optional(),
    pickup_latitude: Joi.number().min(-90).max(90).optional(),
    pickup_longitude: Joi.number().min(-180).max(180).optional(),
    delivery_address: Joi.string().optional(),
    delivery_latitude: Joi.number().min(-90).max(90).optional(),
    delivery_longitude: Joi.number().min(-180).max(180).optional(),
    package_description: Joi.string().optional(),
    package_weight: Joi.number().positive().optional(),
    package_dimensions: Joi.object({
      length: Joi.number().positive().optional(),
      width: Joi.number().positive().optional(),
      height: Joi.number().positive().optional()
    }).optional(),
    special_instructions: Joi.string().optional(),
    priority: Joi.string().valid('low', 'medium', 'high', 'urgent').optional(),
    estimated_pickup_time: Joi.date().optional(),
    payment_method: Joi.string().valid('cash', 'card', 'mobile_money').optional()
  })
};

const userSchemas = {
  update: Joi.object({
    first_name: Joi.string().min(2).max(50).optional(),
    last_name: Joi.string().min(2).max(50).optional(),
    phone: Joi.string().pattern(/^\+?[1-9]\d{1,14}$/).optional(),
    address: Joi.string().optional(),
    latitude: Joi.number().min(-90).max(90).optional(),
    longitude: Joi.number().min(-180).max(180).optional(),
    profile_picture: Joi.string().uri().optional()
  }),

  changePassword: Joi.object({
    current_password: Joi.string().required(),
    new_password: Joi.string().min(6).required()
  })
};

const adminSchemas = {
  createUser: Joi.object({
    email: Joi.string().email().required(),
    phone: Joi.string().pattern(/^\+?[1-9]\d{1,14}$/).required(),
    password: Joi.string().min(6).required(),
    first_name: Joi.string().min(2).max(50).required(),
    last_name: Joi.string().min(2).max(50).required(),
    role: Joi.string().valid('user', 'admin', 'dispatcher', 'driver').required(),
    address: Joi.string().optional(),
    latitude: Joi.number().min(-90).max(90).optional(),
    longitude: Joi.number().min(-180).max(180).optional()
  }),

  updateUser: Joi.object({
    email: Joi.string().email().optional(),
    phone: Joi.string().pattern(/^\+?[1-9]\d{1,14}$/).optional(),
    first_name: Joi.string().min(2).max(50).optional(),
    last_name: Joi.string().min(2).max(50).optional(),
    role: Joi.string().valid('user', 'admin', 'dispatcher', 'driver').optional(),
    is_verified: Joi.boolean().optional(),
    is_active: Joi.boolean().optional(),
    address: Joi.string().optional(),
    latitude: Joi.number().min(-90).max(90).optional(),
    longitude: Joi.number().min(-180).max(180).optional()
  })
};

module.exports = {
  validate,
  authSchemas,
  bookingSchemas,
  userSchemas,
  adminSchemas
};
