const Booking = require('../models/Booking');
const User = require('../models/User');
const DeliveryStatus = require('../models/DeliveryStatus');
const crypto = require('crypto');

// Generate unique booking number
const generateBookingNumber = () => {
  const timestamp = Date.now().toString(36);
  const random = crypto.randomBytes(4).toString('hex');
  return `BK${timestamp.toUpperCase()}${random.toUpperCase()}`;
};

// Create new booking
const createBooking = async (bookingData) => {
  try {
    const bookingNumber = generateBookingNumber();
    const booking = new Booking({
      ...bookingData,
      booking_number: bookingNumber
    });
    
    await booking.save();
    return booking;
  } catch (error) {
    throw new Error('Failed to create booking');
  }
};

// Get user's bookings
const getUserBookings = async (userId, options = {}) => {
  try {
    const { page = 1, limit = 10, status } = options;
    const skip = (page - 1) * limit;
    
    const filter = { user: userId };
    if (status) filter.status = status;

    const bookings = await Booking.find(filter)
      .populate('driver', 'first_name last_name phone')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Booking.countDocuments(filter);

    return {
      bookings: bookings.map(booking => booking.toObject()),
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    };
  } catch (error) {
    throw new Error('Failed to get user bookings');
  }
};

// Get booking by ID
const getBookingById = async (bookingId, userId) => {
  try {
    const booking = await Booking.findOne({ _id: bookingId, user: userId })
      .populate('user', 'first_name last_name email phone')
      .populate('driver', 'first_name last_name phone')
      .populate('dispatcher', 'first_name last_name');
    
    return booking ? booking.toObject() : null;
  } catch (error) {
    throw new Error('Failed to get booking');
  }
};

// Update booking
const updateBooking = async (bookingId, userId, updateData) => {
  try {
    const booking = await Booking.findOneAndUpdate(
      { _id: bookingId, user: userId },
      updateData,
      { new: true }
    ).populate('user', 'first_name last_name email phone')
     .populate('driver', 'first_name last_name phone');
    
    return booking ? booking.toObject() : null;
  } catch (error) {
    throw new Error('Failed to update booking');
  }
};

// Cancel booking
const cancelBooking = async (bookingId, userId, reason) => {
  try {
    const booking = await Booking.findOne({ _id: bookingId, user: userId });
    if (!booking) {
      throw new Error('Booking not found');
    }

    if (booking.status === 'cancelled') {
      throw new Error('Booking is already cancelled');
    }

    booking.status = 'cancelled';
    await booking.save();

    // Create status update
    await DeliveryStatus.create({
      booking: bookingId,
      status: 'cancelled',
      notes: `Cancelled by user. Reason: ${reason}`,
      updated_by: userId
    });

    return booking.toObject();
  } catch (error) {
    throw new Error('Failed to cancel booking');
  }
};

// Get booking status
const getBookingStatus = async (bookingId, userId) => {
  try {
    const booking = await Booking.findOne({ _id: bookingId, user: userId })
      .select('status booking_number');
    
    if (!booking) {
      throw new Error('Booking not found');
    }

    const statusUpdates = await DeliveryStatus.find({ booking: bookingId })
      .populate('updated_by', 'first_name last_name')
      .sort({ createdAt: -1 });

    return {
      booking: booking.toObject(),
      statusUpdates: statusUpdates.map(status => status.toObject())
    };
  } catch (error) {
    throw new Error('Failed to get booking status');
  }
};

// Rate booking
const rateBooking = async (bookingId, userId, ratingData) => {
  try {
    const booking = await Booking.findOne({ _id: bookingId, user: userId });
    if (!booking) {
      throw new Error('Booking not found');
    }

    if (booking.status !== 'delivered') {
      throw new Error('Can only rate delivered bookings');
    }

    // Add rating to booking (you might want to create a separate Rating model)
    booking.rating = ratingData.rating;
    booking.rating_comment = ratingData.comment;
    booking.rated_at = new Date();
    await booking.save();

    return booking.toObject();
  } catch (error) {
    throw new Error('Failed to rate booking');
  }
};

// Get all bookings (admin/dispatcher)
const getAllBookings = async (options = {}) => {
  try {
    const { page = 1, limit = 10, status, driver_id } = options;
    const skip = (page - 1) * limit;
    
    const filter = {};
    if (status) filter.status = status;
    if (driver_id) filter.driver = driver_id;

    const bookings = await Booking.find(filter)
      .populate('user', 'first_name last_name email phone')
      .populate('driver', 'first_name last_name phone')
      .populate('dispatcher', 'first_name last_name')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Booking.countDocuments(filter);

    return {
      bookings: bookings.map(booking => booking.toObject()),
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    };
  } catch (error) {
    throw new Error('Failed to get all bookings');
  }
};

// Assign driver to booking
const assignDriver = async (bookingId, driverId, dispatcherId) => {
  try {
    const booking = await Booking.findById(bookingId);
    if (!booking) {
      throw new Error('Booking not found');
    }

    const driver = await User.findOne({ _id: driverId, role: 'driver', is_active: true });
    if (!driver) {
      throw new Error('Driver not found or unavailable');
    }

    booking.driver = driverId;
    booking.dispatcher = dispatcherId;
    booking.status = 'assigned';
    await booking.save();

    // Create status update
    await DeliveryStatus.create({
      booking: bookingId,
      status: 'assigned',
      notes: `Assigned to driver ${driver.first_name} ${driver.last_name}`,
      updated_by: dispatcherId
    });

    return booking.toObject();
  } catch (error) {
    throw new Error('Failed to assign driver');
  }
};

// Update booking status
const updateBookingStatus = async (bookingId, status, updateData) => {
  try {
    const booking = await Booking.findById(bookingId);
    if (!booking) {
      throw new Error('Booking not found');
    }

    booking.status = status;
    await booking.save();

    // Create status update
    await DeliveryStatus.create({
      booking: bookingId,
      status,
      location: updateData.location,
      notes: updateData.notes,
      updated_by: updateData.updatedBy
    });

    return booking.toObject();
  } catch (error) {
    throw new Error('Failed to update booking status');
  }
};

// Get bookings by status
const getBookingsByStatus = async (status, options = {}) => {
  try {
    const { page = 1, limit = 10 } = options;
    const skip = (page - 1) * limit;

    const bookings = await Booking.find({ status })
      .populate('user', 'first_name last_name email phone')
      .populate('driver', 'first_name last_name phone')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Booking.countDocuments({ status });

    return {
      bookings: bookings.map(booking => booking.toObject()),
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    };
  } catch (error) {
    throw new Error('Failed to get bookings by status');
  }
};

// Get bookings by driver
const getBookingsByDriver = async (driverId, options = {}) => {
  try {
    const { page = 1, limit = 10, status } = options;
    const skip = (page - 1) * limit;

    const filter = { driver: driverId };
    if (status) filter.status = status;

    const bookings = await Booking.find(filter)
      .populate('user', 'first_name last_name email phone')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Booking.countDocuments(filter);

    return {
      bookings: bookings.map(booking => booking.toObject()),
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    };
  } catch (error) {
    throw new Error('Failed to get driver bookings');
  }
};

module.exports = {
  createBooking,
  getUserBookings,
  getBookingById,
  updateBooking,
  cancelBooking,
  getBookingStatus,
  rateBooking,
  getAllBookings,
  assignDriver,
  updateBookingStatus,
  getBookingsByStatus,
  getBookingsByDriver
};
