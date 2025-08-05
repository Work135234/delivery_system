const User = require('../models/User');
const Booking = require('../models/Booking');
const DeliveryStatus = require('../models/DeliveryStatus');
const reportService = require('../services/reportService');

// Dashboard
const getDashboard = async (req, res) => {
  try {
    const stats = await reportService.getDispatcherDashboardStats();
    res.json({ success: true, data: stats });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to get dashboard' });
  }
};

// Booking management
const getAllBookings = async (req, res) => {
  try {
    const { page = 1, limit = 10, status } = req.query;
    const skip = (page - 1) * limit;
    
    const filter = {};
    if (status) filter.status = status;

    const bookings = await Booking.find(filter)
      .populate('user', 'first_name last_name email phone')
      .populate('driver', 'first_name last_name phone')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Booking.countDocuments(filter);

    res.json({
      success: true,
      data: {
        bookings: bookings.map(booking => booking.toObject()),
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to get bookings' });
  }
};

const getPendingBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({ status: 'pending' })
      .populate('user', 'first_name last_name email phone')
      .sort({ createdAt: 1 });

    res.json({ success: true, data: { bookings: bookings.map(booking => booking.toObject()) } });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to get pending bookings' });
  }
};

const getBookingById = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate('user', 'first_name last_name email phone')
      .populate('driver', 'first_name last_name phone');
    
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    res.json({ success: true, data: { booking: booking.toObject() } });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to get booking' });
  }
};

const updateBooking = async (req, res) => {
  try {
    const booking = await Booking.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    res.json({ success: true, data: { booking: booking.toObject() } });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update booking' });
  }
};

const assignDriver = async (req, res) => {
  try {
    const { driver_id } = req.body;
    const booking = await Booking.findById(req.params.id);
    
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    // Verify driver exists and is available
    const driver = await User.findOne({ _id: driver_id, role: 'driver', is_active: true });
    if (!driver) {
      return res.status(400).json({ success: false, message: 'Driver not found or unavailable' });
    }

    booking.driver = driver_id;
    booking.status = 'assigned';
    await booking.save();

    res.json({ success: true, data: { booking: booking.toObject() } });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to assign driver' });
  }
};

const updateBookingStatus = async (req, res) => {
  try {
    const { status, notes, location } = req.body;
    const booking = await Booking.findById(req.params.id);
    
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    booking.status = status;
    await booking.save();

    // Create delivery status record
    await DeliveryStatus.create({
      booking: booking._id,
      status,
      location,
      notes,
      updated_by: req.user._id
    });

    res.json({ success: true, data: { booking: booking.toObject() } });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update booking status' });
  }
};

// Driver management
const getAvailableDrivers = async (req, res) => {
  try {
    const drivers = await User.find({
      role: 'driver',
      is_active: true,
      is_verified: true
    }).sort({ first_name: 1 });

    res.json({ success: true, data: { drivers: drivers.map(driver => driver.toObject()) } });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to get available drivers' });
  }
};

const getDriverById = async (req, res) => {
  try {
    const driver = await User.findOne({ _id: req.params.id, role: 'driver' });
    if (!driver) {
      return res.status(404).json({ success: false, message: 'Driver not found' });
    }

    res.json({ success: true, data: { driver: driver.toObject() } });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to get driver' });
  }
};

const getDriverBookings = async (req, res) => {
  try {
    const { driverId } = req.params;
    const { page = 1, limit = 10, status } = req.query;
    const skip = (page - 1) * limit;

    const filter = { driver: driverId };
    if (status) filter.status = status;

    const bookings = await Booking.find(filter)
      .populate('user', 'first_name last_name email phone')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Booking.countDocuments(filter);

    res.json({
      success: true,
      data: {
        bookings: bookings.map(booking => booking.toObject()),
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to get driver bookings' });
  }
};

const updateDriverStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const driver = await User.findOneAndUpdate(
      { _id: req.params.id, role: 'driver' },
      { is_active: status === 'active' },
      { new: true }
    );

    if (!driver) {
      return res.status(404).json({ success: false, message: 'Driver not found' });
    }

    res.json({ success: true, data: { driver: driver.toObject() } });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update driver status' });
  }
};

// Real-time tracking
const getBookingTracking = async (req, res) => {
  try {
    const { bookingId } = req.params;
    const statusUpdates = await DeliveryStatus.find({ booking: bookingId })
      .populate('updated_by', 'first_name last_name')
      .sort({ createdAt: -1 });

    res.json({ success: true, data: { statusUpdates: statusUpdates.map(status => status.toObject()) } });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to get tracking info' });
  }
};

const updateTracking = async (req, res) => {
  try {
    const { bookingId } = req.params;
    const { latitude, longitude, status, notes } = req.body;

    const booking = await Booking.findById(bookingId);
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    // Update booking status if provided
    if (status) {
      booking.status = status;
      await booking.save();
    }

    // Create tracking update
    await DeliveryStatus.create({
      booking: bookingId,
      status: status || booking.status,
      latitude,
      longitude,
      notes,
      updated_by: req.user._id
    });

    res.json({ success: true, message: 'Tracking updated successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update tracking' });
  }
};

// Notifications
const getNotifications = async (req, res) => {
  try {
    const notifications = await Notification.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .limit(50);

    res.json({ success: true, data: { notifications: notifications.map(n => n.toObject()) } });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to get notifications' });
  }
};

const sendNotification = async (req, res) => {
  try {
    const { user_id, title, message, type } = req.body;
    const notification = await Notification.create({
      user: user_id,
      title,
      message,
      type
    });

    res.json({ success: true, data: { notification: notification.toObject() } });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to send notification' });
  }
};

// Reports
const getDailyReport = async (req, res) => {
  try {
    const report = await reportService.getDailyReport();
    res.json({ success: true, data: report });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to get daily report' });
  }
};

const getWeeklyReport = async (req, res) => {
  try {
    const report = await reportService.getWeeklyReport();
    res.json({ success: true, data: report });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to get weekly report' });
  }
};

const getMonthlyReport = async (req, res) => {
  try {
    const report = await reportService.getMonthlyReport();
    res.json({ success: true, data: report });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to get monthly report' });
  }
};

// Advanced booking management
const assignDriverToBooking = async (req, res) => {
  try {
    const { bookingId } = req.params;
    const { driverId, notes } = req.body;

    const booking = await Booking.findById(bookingId);
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    const driver = await User.findOne({ _id: driverId, role: 'driver', is_active: true });
    if (!driver) {
      return res.status(400).json({ success: false, message: 'Driver not available' });
    }

    booking.driver = driverId;
    booking.status = 'assigned';
    booking.dispatcher = req.user._id;
    await booking.save();

    // Create status update
    await DeliveryStatus.create({
      booking: bookingId,
      status: 'assigned',
      notes: `Assigned to ${driver.first_name} ${driver.last_name}. ${notes || ''}`,
      updated_by: req.user._id
    });

    res.json({ success: true, data: { booking: booking.toObject() } });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to assign driver' });
  }
};

const reassignDriver = async (req, res) => {
  try {
    const { bookingId } = req.params;
    const { newDriverId, reason } = req.body;

    const booking = await Booking.findById(bookingId);
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    const newDriver = await User.findOne({ _id: newDriverId, role: 'driver', is_active: true });
    if (!newDriver) {
      return res.status(400).json({ success: false, message: 'New driver not available' });
    }

    const oldDriverId = booking.driver;
    booking.driver = newDriverId;
    await booking.save();

    // Create status update
    await DeliveryStatus.create({
      booking: bookingId,
      status: 'assigned',
      notes: `Reassigned from driver ${oldDriverId} to ${newDriver.first_name} ${newDriver.last_name}. Reason: ${reason}`,
      updated_by: req.user._id
    });

    res.json({ success: true, data: { booking: booking.toObject() } });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to reassign driver' });
  }
};

// Emergency handling
const handleEmergency = async (req, res) => {
  try {
    const { bookingId } = req.params;
    const { emergency_type, description, action_taken } = req.body;

    const booking = await Booking.findById(bookingId);
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    // Create emergency record
    await DeliveryStatus.create({
      booking: bookingId,
      status: 'emergency',
      notes: `EMERGENCY: ${emergency_type}. ${description}. Action taken: ${action_taken}`,
      updated_by: req.user._id
    });

    res.json({ success: true, message: 'Emergency handled successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to handle emergency' });
  }
};

const getEmergencies = async (req, res) => {
  try {
    const emergencies = await DeliveryStatus.find({ status: 'emergency' })
      .populate('booking', 'booking_number pickup_address delivery_address')
      .populate('updated_by', 'first_name last_name')
      .sort({ createdAt: -1 });

    res.json({ success: true, data: { emergencies: emergencies.map(e => e.toObject()) } });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to get emergencies' });
  }
};

module.exports = {
  getDashboard,
  getAllBookings,
  getPendingBookings,
  getBookingById,
  updateBooking,
  assignDriver,
  updateBookingStatus,
  getAvailableDrivers,
  getDriverById,
  getDriverBookings,
  updateDriverStatus,
  getBookingTracking,
  updateTracking,
  getNotifications,
  sendNotification,
  getDailyReport,
  getWeeklyReport,
  getMonthlyReport,
  assignDriverToBooking,
  reassignDriver,
  handleEmergency,
  getEmergencies
};
