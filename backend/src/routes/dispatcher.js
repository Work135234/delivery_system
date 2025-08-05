const express = require('express');
const router = express.Router();
const dispatcherController = require('../controllers/dispatcherController');
const { auth, requireRole } = require('../middleware/auth');

// All routes require dispatcher role
router.use(auth, requireRole(['dispatcher', 'admin']));

// Dashboard
router.get('/dashboard', dispatcherController.getDashboard);

// Booking management
router.get('/bookings', dispatcherController.getAllBookings);
router.get('/bookings/pending', dispatcherController.getPendingBookings);
router.get('/bookings/:id', dispatcherController.getBookingById);
router.put('/bookings/:id', dispatcherController.updateBooking);
router.post('/bookings/:id/assign-driver', dispatcherController.assignDriver);
router.post('/bookings/:id/update-status', dispatcherController.updateBookingStatus);

// Driver management
router.get('/drivers', dispatcherController.getAvailableDrivers);
router.get('/drivers/:id', dispatcherController.getDriverById);
router.get('/drivers/:id/bookings', dispatcherController.getDriverBookings);
router.put('/drivers/:id/status', dispatcherController.updateDriverStatus);

// Real-time tracking
router.get('/tracking/:bookingId', dispatcherController.getBookingTracking);
router.post('/tracking/:bookingId/update', dispatcherController.updateTracking);

// Notifications
router.get('/notifications', dispatcherController.getNotifications);
router.post('/notifications/send', dispatcherController.sendNotification);

// Reports
router.get('/reports/daily', dispatcherController.getDailyReport);
router.get('/reports/weekly', dispatcherController.getWeeklyReport);
router.get('/reports/monthly', dispatcherController.getMonthlyReport);

// Driver assignment
router.post('/assign-driver', dispatcherController.assignDriverToBooking);
router.post('/reassign-driver', dispatcherController.reassignDriver);

// Emergency handling
router.post('/emergency/:bookingId', dispatcherController.handleEmergency);
router.get('/emergencies', dispatcherController.getEmergencies);

module.exports = router;
