const User = require('../models/User');
const Booking = require('../models/Booking');
const PricingRule = require('../models/PricingRule');
const Notification = require('../models/Notification');
const reportService = require('../services/reportService');

// Dashboard statistics
const getDashboardStats = async (req, res) => {
  try {
    const stats = await reportService.getDashboardStats();
    res.json({ success: true, data: stats });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to get dashboard stats' });
  }
};

// User management
const createUser = async (req, res) => {
  try {
    const user = await User.create(req.body);
    res.status(201).json({ success: true, data: { user: user.toObject() } });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to create user' });
  }
};

const getAllUsers = async (req, res) => {
  try {
    const { page = 1, limit = 10, role, search } = req.query;
    const skip = (page - 1) * limit;
    
    const filter = {};
    if (role) filter.role = role;
    if (search) {
      filter.$or = [
        { first_name: { $regex: search, $options: 'i' } },
        { last_name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }

    const users = await User.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await User.countDocuments(filter);

    res.json({
      success: true,
      data: {
        users: users.map(user => user.toObject()),
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to get users' });
  }
};

const getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    res.json({ success: true, data: { user: user.toObject() } });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to get user' });
  }
};

const updateUser = async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    
    res.json({ success: true, data: { user: user.toObject() } });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update user' });
  }
};

const deleteUser = async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    
    res.json({ success: true, message: 'User deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to delete user' });
  }
};

// Driver management
const getDrivers = async (req, res) => {
  try {
    const drivers = await User.find({ role: 'driver' }).sort({ first_name: 1 });
    res.json({ success: true, data: { drivers: drivers.map(driver => driver.toObject()) } });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to get drivers' });
  }
};

const getDriverById = async (req, res) => {
  try {
    const driver = await User.findOne({ _id: req.params.id, role: 'driver' });
    if (!driver) return res.status(404).json({ success: false, message: 'Driver not found' });
    res.json({ success: true, data: { driver: driver.toObject() } });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to get driver' });
  }
};

const updateDriver = async (req, res) => {
  try {
    const driver = await User.findOneAndUpdate(
      { _id: req.params.id, role: 'driver' },
      req.body,
      { new: true }
    );
    if (!driver) return res.status(404).json({ success: false, message: 'Driver not found' });
    res.json({ success: true, data: { driver: driver.toObject() } });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update driver' });
  }
};

const verifyDriver = async (req, res) => {
  try {
    const driver = await User.findOneAndUpdate(
      { _id: req.params.id, role: 'driver' },
      { is_verified: true },
      { new: true }
    );
    if (!driver) return res.status(404).json({ success: false, message: 'Driver not found' });
    res.json({ success: true, data: { driver: driver.toObject() } });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to verify driver' });
  }
};

// Dispatcher management
const getAllDispatchers = async (req, res) => {
  try {
    const dispatchers = await User.find({ role: 'dispatcher' }).sort({ first_name: 1 });
    res.json({ success: true, data: { dispatchers: dispatchers.map(d => d.toObject()) } });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to get dispatchers' });
  }
};

const getDispatcherById = async (req, res) => {
  try {
    const dispatcher = await User.findOne({ _id: req.params.id, role: 'dispatcher' });
    if (!dispatcher) return res.status(404).json({ success: false, message: 'Dispatcher not found' });
    res.json({ success: true, data: { dispatcher: dispatcher.toObject() } });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to get dispatcher' });
  }
};

const updateDispatcher = async (req, res) => {
  try {
    const dispatcher = await User.findOneAndUpdate(
      { _id: req.params.id, role: 'dispatcher' },
      req.body,
      { new: true }
    );
    if (!dispatcher) return res.status(404).json({ success: false, message: 'Dispatcher not found' });
    res.json({ success: true, data: { dispatcher: dispatcher.toObject() } });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update dispatcher' });
  }
};

// Booking management
const getAllBookings = async (req, res) => {
  try {
    const { page = 1, limit = 10, status, driver_id } = req.query;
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

const getBookingById = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate('user', 'first_name last_name email phone')
      .populate('driver', 'first_name last_name phone')
      .populate('dispatcher', 'first_name last_name');
    
    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });
    res.json({ success: true, data: { booking: booking.toObject() } });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to get booking' });
  }
};

const updateBooking = async (req, res) => {
  try {
    const booking = await Booking.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });
    res.json({ success: true, data: { booking: booking.toObject() } });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update booking' });
  }
};

const deleteBooking = async (req, res) => {
  try {
    const booking = await Booking.findByIdAndDelete(req.params.id);
    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });
    res.json({ success: true, message: 'Booking deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to delete booking' });
  }
};

// Pricing rules management
const getPricingRules = async (req, res) => {
  try {
    const rules = await PricingRule.find().sort({ createdAt: -1 });
    res.json({ success: true, data: { rules: rules.map(rule => rule.toObject()) } });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to get pricing rules' });
  }
};

const createPricingRule = async (req, res) => {
  try {
    const rule = await PricingRule.create(req.body);
    res.status(201).json({ success: true, data: { rule: rule.toObject() } });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to create pricing rule' });
  }
};

const getPricingRuleById = async (req, res) => {
  try {
    const rule = await PricingRule.findById(req.params.id);
    if (!rule) return res.status(404).json({ success: false, message: 'Pricing rule not found' });
    res.json({ success: true, data: { rule: rule.toObject() } });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to get pricing rule' });
  }
};

const updatePricingRule = async (req, res) => {
  try {
    const rule = await PricingRule.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!rule) return res.status(404).json({ success: false, message: 'Pricing rule not found' });
    res.json({ success: true, data: { rule: rule.toObject() } });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update pricing rule' });
  }
};

const deletePricingRule = async (req, res) => {
  try {
    const rule = await PricingRule.findByIdAndDelete(req.params.id);
    if (!rule) return res.status(404).json({ success: false, message: 'Pricing rule not found' });
    res.json({ success: true, message: 'Pricing rule deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to delete pricing rule' });
  }
};

// Reports
const getBookingReports = async (req, res) => {
  try {
    const reports = await reportService.getBookingReports(req.query);
    res.json({ success: true, data: reports });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to get booking reports' });
  }
};

const getRevenueReports = async (req, res) => {
  try {
    const reports = await reportService.getRevenueReports(req.query);
    res.json({ success: true, data: reports });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to get revenue reports' });
  }
};

const getDriverReports = async (req, res) => {
  try {
    const reports = await reportService.getDriverReports(req.query);
    res.json({ success: true, data: reports });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to get driver reports' });
  }
};

const getUserReports = async (req, res) => {
  try {
    const reports = await reportService.getUserReports(req.query);
    res.json({ success: true, data: reports });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to get user reports' });
  }
};

// System settings
const getSystemSettings = async (req, res) => {
  try {
    // Implementation for system settings
    res.json({ success: true, data: {} });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to get system settings' });
  }
};

const updateSystemSettings = async (req, res) => {
  try {
    // Implementation for updating system settings
    res.json({ success: true, message: 'System settings updated successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update system settings' });
  }
};

// Notifications
const getAllNotifications = async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const skip = (page - 1) * limit;

    const notifications = await Notification.find()
      .populate('user', 'first_name last_name email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Notification.countDocuments();

    res.json({
      success: true,
      data: {
        notifications: notifications.map(notification => notification.toObject()),
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });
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

// Analytics
const getAnalyticsOverview = async (req, res) => {
  try {
    const analytics = await reportService.getAnalyticsOverview();
    res.json({ success: true, data: analytics });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to get analytics overview' });
  }
};

const getBookingAnalytics = async (req, res) => {
  try {
    const analytics = await reportService.getBookingAnalytics(req.query);
    res.json({ success: true, data: analytics });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to get booking analytics' });
  }
};

const getRevenueAnalytics = async (req, res) => {
  try {
    const analytics = await reportService.getRevenueAnalytics(req.query);
    res.json({ success: true, data: analytics });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to get revenue analytics' });
  }
};

module.exports = {
  getDashboardStats,
  createUser,
  getAllUsers,
  getUserById,
  updateUser,
  deleteUser,
  getDrivers,
  getDriverById,
  updateDriver,
  verifyDriver,
  getAllDispatchers,
  getDispatcherById,
  updateDispatcher,
  getAllBookings,
  getBookingById,
  updateBooking,
  deleteBooking,
  getPricingRules,
  createPricingRule,
  getPricingRuleById,
  updatePricingRule,
  deletePricingRule,
  getBookingReports,
  getRevenueReports,
  getDriverReports,
  getUserReports,
  getSystemSettings,
  updateSystemSettings,
  getAllNotifications,
  sendNotification,
  getAnalyticsOverview,
  getBookingAnalytics,
  getRevenueAnalytics
};
