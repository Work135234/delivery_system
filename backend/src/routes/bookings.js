const express = require('express');
const router = express.Router();
const bookingController = require('../controllers/bookingController');
const { validate, bookingSchemas } = require('../middleware/validation');
const { auth, requireRole, requireVerified } = require('../middleware/auth');
const { bookingLimiter } = require('../middleware/rateLimiting');

// Create new booking
router.post('/',
  auth,
  requireVerified,
  bookingLimiter,
  validate(bookingSchemas.create),
  bookingController.createBooking
);

// Get user's bookings
router.get('/my-bookings',
  auth,
  requireVerified,
  bookingController.getMyBookings
);

// Get booking by ID
router.get('/:id',
  auth,
  requireVerified,
  bookingController.getBookingById
);

// Update booking
router.put('/:id',
  auth,
  requireVerified,
  validate(bookingSchemas.update),
  bookingController.updateBooking
);

// Cancel booking
router.post('/:id/cancel',
  auth,
  requireVerified,
  bookingController.cancelBooking
);

// Get booking status
router.get('/:id/status',
  auth,
  requireVerified,
  bookingController.getBookingStatus
);

// Rate booking
router.post('/:id/rate',
  auth,
  requireVerified,
  bookingController.rateBooking
);

// Admin/Dispatcher routes
router.get('/',
  auth,
  requireRole(['admin', 'dispatcher']),
  bookingController.getAllBookings
);

// Assign driver to booking
router.post('/:id/assign-driver',
  auth,
  requireRole(['admin', 'dispatcher']),
  bookingController.assignDriver
);

// Update booking status
router.put('/:id/status',
  auth,
  requireRole(['admin', 'dispatcher', 'driver']),
  bookingController.updateBookingStatus
);

// Get bookings by status
router.get('/status/:status',
  auth,
  requireRole(['admin', 'dispatcher']),
  bookingController.getBookingsByStatus
);

// Get bookings by driver
router.get('/driver/:driverId',
  auth,
  requireRole(['admin', 'dispatcher']),
  bookingController.getBookingsByDriver
);

// Calculate fare
router.post('/calculate-fare',
  auth,
  requireVerified,
  bookingController.calculateFare
);

module.exports = router;
