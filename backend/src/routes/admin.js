const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { validate, adminSchemas } = require('../middleware/validation');
const { auth, requireRole } = require('../middleware/auth');

// All routes require admin role
router.use(auth, requireRole(['admin']));

// Dashboard statistics
router.get('/dashboard', adminController.getDashboardStats);

// User management
router.post('/users',
  validate(adminSchemas.createUser),
  adminController.createUser
);

router.get('/users', adminController.getAllUsers);
router.get('/users/:id', adminController.getUserById);
router.put('/users/:id',
  validate(adminSchemas.updateUser),
  adminController.updateUser
);
router.delete('/users/:id', adminController.deleteUser);

// Booking management
router.get('/bookings', adminController.getAllBookings);
router.get('/bookings/:id', adminController.getBookingById);
router.put('/bookings/:id', adminController.updateBooking);
router.delete('/bookings/:id', adminController.deleteBooking);

// Driver management
router.get('/drivers', adminController.getAllDrivers);
router.get('/drivers/:id', adminController.getDriverById);
router.put('/drivers/:id', adminController.updateDriver);
router.post('/drivers/:id/verify', adminController.verifyDriver);

// Dispatcher management
router.get('/dispatchers', adminController.getAllDispatchers);
router.get('/dispatchers/:id', adminController.getDispatcherById);
router.put('/dispatchers/:id', adminController.updateDispatcher);

// Pricing rules management
router.get('/pricing-rules', adminController.getPricingRules);
router.post('/pricing-rules', adminController.createPricingRule);
router.get('/pricing-rules/:id', adminController.getPricingRuleById);
router.put('/pricing-rules/:id', adminController.updatePricingRule);
router.delete('/pricing-rules/:id', adminController.deletePricingRule);

// Reports
router.get('/reports/bookings', adminController.getBookingReports);
router.get('/reports/revenue', adminController.getRevenueReports);
router.get('/reports/drivers', adminController.getDriverReports);
router.get('/reports/users', adminController.getUserReports);

// System settings
router.get('/settings', adminController.getSystemSettings);
router.put('/settings', adminController.updateSystemSettings);

// Notifications
router.get('/notifications', adminController.getAllNotifications);
router.post('/notifications/send', adminController.sendNotification);

// Analytics
router.get('/analytics/overview', adminController.getAnalyticsOverview);
router.get('/analytics/bookings', adminController.getBookingAnalytics);
router.get('/analytics/revenue', adminController.getRevenueAnalytics);

module.exports = router;
