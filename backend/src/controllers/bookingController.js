const Booking = require('../models/Booking');
const User = require('../models/User');
const DeliveryStatus = require('../models/DeliveryStatus');
const bookingService = require('../services/bookingService');
const fareCalculationService = require('../services/fareCalculationService');
const notificationService = require('../services/notifictionService');

// Create new booking
const createBooking = async (req, res) => {
  try {
    const bookingData = { ...req.body, user: req.user._id };
    
    // Calculate fare
    const fare = await fareCalculationService.calculateFare(bookingData);
    bookingData.base_fare = fare.base_fare;
    bookingData.distance_fare = fare.distance_fare;
    bookingData.total_fare = fare.total_fare;

    const booking = await bookingService.createBooking(bookingData);
    
    // Send notification
    await notificationService.sendBookingConfirmation(req.user._id, booking._id);

    res.status(201).json({
      success: true,
      message: 'Booking created successfully',
      data: { booking }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to create booking'
    });
  }
};

// Get user's bookings
const getMyBookings = async (req, res) => {
  try {
    const { page = 1, limit = 10, status } = req.query;
    const bookings = await bookingService.getUserBookings(req.user._id, { page, limit, status });

    res.json({
      success: true,
      data: bookings
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to get bookings'
    });
  }
};

// Get booking by ID
const getBookingById = async (req, res) => {
  try {
    const { id } = req.params;
    const booking = await bookingService.getBookingById(id, req.user._id);

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }

    res.json({
      success: true,
      data: { booking }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to get booking'
    });
  }
};

// Update booking
const updateBooking = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;
    
    const booking = await bookingService.updateBooking(id, req.user._id, updateData);

    res.json({
      success: true,
      message: 'Booking updated successfully',
      data: { booking }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to update booking'
    });
  }
};

// Cancel booking
const cancelBooking = async (req, res) => {
  try {
    const { id } = req.params;
    const { reason } = req.body;
    
    await bookingService.cancelBooking(id, req.user._id, reason);

    res.json({
      success: true,
      message: 'Booking cancelled successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to cancel booking'
    });
  }
};

// Get booking status
const getBookingStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const status = await bookingService.getBookingStatus(id, req.user._id);

    res.json({
      success: true,
      data: { status }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to get booking status'
    });
  }
};

// Rate booking
const rateBooking = async (req, res) => {
  try {
    const { id } = req.params;
    const { rating, comment } = req.body;
    
    await bookingService.rateBooking(id, req.user._id, { rating, comment });

    res.json({
      success: true,
      message: 'Rating submitted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to submit rating'
    });
  }
};

// Admin/Dispatcher routes
const getAllBookings = async (req, res) => {
  try {
    const { page = 1, limit = 10, status, driver_id } = req.query;
    const bookings = await bookingService.getAllBookings({ page, limit, status, driver_id });

    res.json({
      success: true,
      data: bookings
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to get bookings'
    });
  }
};

// Assign driver to booking
const assignDriver = async (req, res) => {
  try {
    const { id } = req.params;
    const { driver_id } = req.body;
    
    const booking = await bookingService.assignDriver(id, driver_id, req.user._id);

    res.json({
      success: true,
      message: 'Driver assigned successfully',
      data: { booking }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to assign driver'
    });
  }
};

// Update booking status
const updateBookingStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, notes, location } = req.body;
    
    const booking = await bookingService.updateBookingStatus(id, status, {
      notes,
      location,
      updatedBy: req.user._id
    });

    res.json({
      success: true,
      message: 'Booking status updated successfully',
      data: { booking }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to update booking status'
    });
  }
};

// Get bookings by status
const getBookingsByStatus = async (req, res) => {
  try {
    const { status } = req.params;
    const { page = 1, limit = 10 } = req.query;
    
    const bookings = await bookingService.getBookingsByStatus(status, { page, limit });

    res.json({
      success: true,
      data: bookings
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to get bookings'
    });
  }
};

// Get bookings by driver
const getBookingsByDriver = async (req, res) => {
  try {
    const { driverId } = req.params;
    const { page = 1, limit = 10, status } = req.query;
    
    const bookings = await bookingService.getBookingsByDriver(driverId, { page, limit, status });

    res.json({
      success: true,
      data: bookings
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to get driver bookings'
    });
  }
};

// Calculate fare
const calculateFare = async (req, res) => {
  try {
    const fareData = req.body;
    const fare = await fareCalculationService.calculateFare(fareData);

    res.json({
      success: true,
      data: { fare }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to calculate fare'
    });
  }
};

module.exports = {
  createBooking,
  getMyBookings,
  getBookingById,
  updateBooking,
  cancelBooking,
  getBookingStatus,
  rateBooking,
  getAllBookings,
  assignDriver,
  updateBookingStatus,
  getBookingsByStatus,
  getBookingsByDriver,
  calculateFare
};
