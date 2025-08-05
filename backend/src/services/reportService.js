const Booking = require('../models/Booking');
const User = require('../models/User');
const DeliveryStatus = require('../models/DeliveryStatus');

// Get dashboard statistics
const getDashboardStats = async () => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    // Total bookings
    const totalBookings = await Booking.countDocuments();
    
    // Today's bookings
    const todayBookings = await Booking.countDocuments({
      createdAt: { $gte: today, $lt: tomorrow }
    });

    // Pending bookings
    const pendingBookings = await Booking.countDocuments({ status: 'pending' });

    // Active bookings (assigned, picked up, in transit)
    const activeBookings = await Booking.countDocuments({
      status: { $in: ['assigned', 'picked_up', 'in_transit'] }
    });

    // Completed bookings
    const completedBookings = await Booking.countDocuments({ status: 'delivered' });

    // Total revenue
    const revenueResult = await Booking.aggregate([
      { $match: { status: 'delivered' } },
      { $group: { _id: null, total: { $sum: '$total_fare' } } }
    ]);
    const totalRevenue = revenueResult.length > 0 ? revenueResult[0].total : 0;

    // Today's revenue
    const todayRevenueResult = await Booking.aggregate([
      { 
        $match: { 
          status: 'delivered',
          createdAt: { $gte: today, $lt: tomorrow }
        } 
      },
      { $group: { _id: null, total: { $sum: '$total_fare' } } }
    ]);
    const todayRevenue = todayRevenueResult.length > 0 ? todayRevenueResult[0].total : 0;

    // Total users
    const totalUsers = await User.countDocuments({ role: 'user' });

    // Total drivers
    const totalDrivers = await User.countDocuments({ role: 'driver' });

    // Active drivers
    const activeDrivers = await User.countDocuments({ 
      role: 'driver', 
      is_active: true 
    });

    return {
      totalBookings,
      todayBookings,
      pendingBookings,
      activeBookings,
      completedBookings,
      totalRevenue,
      todayRevenue,
      totalUsers,
      totalDrivers,
      activeDrivers
    };
  } catch (error) {
    throw new Error('Failed to get dashboard stats');
  }
};

// Get dispatcher dashboard stats
const getDispatcherDashboardStats = async () => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    // Pending bookings
    const pendingBookings = await Booking.countDocuments({ status: 'pending' });

    // Assigned bookings
    const assignedBookings = await Booking.countDocuments({ status: 'assigned' });

    // In transit bookings
    const inTransitBookings = await Booking.countDocuments({ status: 'in_transit' });

    // Today's completed bookings
    const todayCompleted = await Booking.countDocuments({
      status: 'delivered',
      createdAt: { $gte: today, $lt: tomorrow }
    });

    // Available drivers
    const availableDrivers = await User.countDocuments({
      role: 'driver',
      is_active: true,
      is_verified: true
    });

    return {
      pendingBookings,
      assignedBookings,
      inTransitBookings,
      todayCompleted,
      availableDrivers
    };
  } catch (error) {
    throw new Error('Failed to get dispatcher dashboard stats');
  }
};

// Get booking reports
const getBookingReports = async (filters = {}) => {
  try {
    const { startDate, endDate, status, driver_id } = filters;
    
    const matchStage = {};
    
    if (startDate && endDate) {
      matchStage.createdAt = {
        $gte: new Date(startDate),
        $lte: new Date(endDate)
      };
    }
    
    if (status) {
      matchStage.status = status;
    }
    
    if (driver_id) {
      matchStage.driver = driver_id;
    }

    const bookings = await Booking.aggregate([
      { $match: matchStage },
      {
        $lookup: {
          from: 'users',
          localField: 'user',
          foreignField: '_id',
          as: 'user'
        }
      },
      {
        $lookup: {
          from: 'users',
          localField: 'driver',
          foreignField: '_id',
          as: 'driver'
        }
      },
      {
        $project: {
          booking_number: 1,
          status: 1,
          total_fare: 1,
          createdAt: 1,
          'user.first_name': 1,
          'user.last_name': 1,
          'user.email': 1,
          'driver.first_name': 1,
          'driver.last_name': 1
        }
      },
      { $sort: { createdAt: -1 } }
    ]);

    return bookings;
  } catch (error) {
    throw new Error('Failed to get booking reports');
  }
};

// Get revenue reports
const getRevenueReports = async (filters = {}) => {
  try {
    const { startDate, endDate, groupBy = 'day' } = filters;
    
    const matchStage = { status: 'delivered' };
    
    if (startDate && endDate) {
      matchStage.createdAt = {
        $gte: new Date(startDate),
        $lte: new Date(endDate)
      };
    }

    let groupStage = {};
    
    if (groupBy === 'day') {
      groupStage = {
        _id: {
          year: { $year: '$createdAt' },
          month: { $month: '$createdAt' },
          day: { $dayOfMonth: '$createdAt' }
        }
      };
    } else if (groupBy === 'month') {
      groupStage = {
        _id: {
          year: { $year: '$createdAt' },
          month: { $month: '$createdAt' }
        }
      };
    } else if (groupBy === 'year') {
      groupStage = {
        _id: { year: { $year: '$createdAt' } }
      };
    }

    const revenue = await Booking.aggregate([
      { $match: matchStage },
      {
        $group: {
          ...groupStage,
          totalRevenue: { $sum: '$total_fare' },
          count: { $sum: 1 },
          avgFare: { $avg: '$total_fare' }
        }
      },
      { $sort: { '_id.year': -1, '_id.month': -1, '_id.day': -1 } }
    ]);

    return revenue;
  } catch (error) {
    throw new Error('Failed to get revenue reports');
  }
};

// Get driver reports
const getDriverReports = async (filters = {}) => {
  try {
    const { startDate, endDate, driver_id } = filters;
    
    const matchStage = {};
    
    if (startDate && endDate) {
      matchStage.createdAt = {
        $gte: new Date(startDate),
        $lte: new Date(endDate)
      };
    }
    
    if (driver_id) {
      matchStage.driver = driver_id;
    }

    const driverStats = await Booking.aggregate([
      { $match: matchStage },
      {
        $lookup: {
          from: 'users',
          localField: 'driver',
          foreignField: '_id',
          as: 'driver'
        }
      },
      {
        $group: {
          _id: '$driver',
          totalBookings: { $sum: 1 },
          completedBookings: {
            $sum: { $cond: [{ $eq: ['$status', 'delivered'] }, 1, 0] }
          },
          totalRevenue: { $sum: '$total_fare' },
          avgRating: { $avg: '$rating' }
        }
      },
      {
        $project: {
          driver: { $arrayElemAt: ['$_id', 0] },
          totalBookings: 1,
          completedBookings: 1,
          totalRevenue: 1,
          avgRating: 1,
          completionRate: {
            $multiply: [
              { $divide: ['$completedBookings', '$totalBookings'] },
              100
            ]
          }
        }
      },
      { $sort: { totalBookings: -1 } }
    ]);

    return driverStats;
  } catch (error) {
    throw new Error('Failed to get driver reports');
  }
};

// Get user reports
const getUserReports = async (filters = {}) => {
  try {
    const { startDate, endDate, user_id } = filters;
    
    const matchStage = {};
    
    if (startDate && endDate) {
      matchStage.createdAt = {
        $gte: new Date(startDate),
        $lte: new Date(endDate)
      };
    }
    
    if (user_id) {
      matchStage.user = user_id;
    }

    const userStats = await Booking.aggregate([
      { $match: matchStage },
      {
        $lookup: {
          from: 'users',
          localField: 'user',
          foreignField: '_id',
          as: 'user'
        }
      },
      {
        $group: {
          _id: '$user',
          totalBookings: { $sum: 1 },
          completedBookings: {
            $sum: { $cond: [{ $eq: ['$status', 'delivered'] }, 1, 0] }
          },
          totalSpent: { $sum: '$total_fare' },
          avgRating: { $avg: '$rating' }
        }
      },
      {
        $project: {
          user: { $arrayElemAt: ['$_id', 0] },
          totalBookings: 1,
          completedBookings: 1,
          totalSpent: 1,
          avgRating: 1
        }
      },
      { $sort: { totalSpent: -1 } }
    ]);

    return userStats;
  } catch (error) {
    throw new Error('Failed to get user reports');
  }
};

// Get analytics overview
const getAnalyticsOverview = async () => {
  try {
    const now = new Date();
    const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const thisMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    // Monthly growth
    const lastMonthBookings = await Booking.countDocuments({
      createdAt: { $gte: lastMonth, $lt: thisMonth }
    });

    const thisMonthBookings = await Booking.countDocuments({
      createdAt: { $gte: thisMonth }
    });

    const bookingGrowth = lastMonthBookings > 0 
      ? ((thisMonthBookings - lastMonthBookings) / lastMonthBookings) * 100 
      : 0;

    // Revenue growth
    const lastMonthRevenue = await Booking.aggregate([
      {
        $match: {
          status: 'delivered',
          createdAt: { $gte: lastMonth, $lt: thisMonth }
        }
      },
      { $group: { _id: null, total: { $sum: '$total_fare' } } }
    ]);

    const thisMonthRevenue = await Booking.aggregate([
      {
        $match: {
          status: 'delivered',
          createdAt: { $gte: thisMonth }
        }
      },
      { $group: { _id: null, total: { $sum: '$total_fare' } } }
    ]);

    const lastMonthRev = lastMonthRevenue.length > 0 ? lastMonthRevenue[0].total : 0;
    const thisMonthRev = thisMonthRevenue.length > 0 ? thisMonthRevenue[0].total : 0;

    const revenueGrowth = lastMonthRev > 0 
      ? ((thisMonthRev - lastMonthRev) / lastMonthRev) * 100 
      : 0;

    return {
      bookingGrowth: Math.round(bookingGrowth * 100) / 100,
      revenueGrowth: Math.round(revenueGrowth * 100) / 100,
      lastMonthBookings,
      thisMonthBookings,
      lastMonthRevenue: lastMonthRev,
      thisMonthRevenue: thisMonthRev
    };
  } catch (error) {
    throw new Error('Failed to get analytics overview');
  }
};

// Get booking analytics
const getBookingAnalytics = async (filters = {}) => {
  try {
    const { period = '7d' } = filters;
    
    const now = new Date();
    let startDate;
    
    switch (period) {
      case '7d':
        startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        break;
      case '30d':
        startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        break;
      case '90d':
        startDate = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
        break;
      default:
        startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    }

    const bookings = await Booking.aggregate([
      {
        $match: {
          createdAt: { $gte: startDate }
        }
      },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' },
            day: { $dayOfMonth: '$createdAt' }
          },
          count: { $sum: 1 },
          revenue: { $sum: '$total_fare' }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1, '_id.day': 1 } }
    ]);

    return bookings;
  } catch (error) {
    throw new Error('Failed to get booking analytics');
  }
};

// Get revenue analytics
const getRevenueAnalytics = async (filters = {}) => {
  try {
    const { period = '7d' } = filters;
    
    const now = new Date();
    let startDate;
    
    switch (period) {
      case '7d':
        startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        break;
      case '30d':
        startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        break;
      case '90d':
        startDate = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
        break;
      default:
        startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    }

    const revenue = await Booking.aggregate([
      {
        $match: {
          status: 'delivered',
          createdAt: { $gte: startDate }
        }
      },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' },
            day: { $dayOfMonth: '$createdAt' }
          },
          revenue: { $sum: '$total_fare' },
          count: { $sum: 1 }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1, '_id.day': 1 } }
    ]);

    return revenue;
  } catch (error) {
    throw new Error('Failed to get revenue analytics');
  }
};

// Get daily report
const getDailyReport = async () => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const bookings = await Booking.find({
      createdAt: { $gte: today, $lt: tomorrow }
    }).populate('user', 'first_name last_name email')
      .populate('driver', 'first_name last_name');

    const revenue = await Booking.aggregate([
      {
        $match: {
          status: 'delivered',
          createdAt: { $gte: today, $lt: tomorrow }
        }
      },
      { $group: { _id: null, total: { $sum: '$total_fare' } } }
    ]);

    return {
      date: today,
      bookings: bookings.map(booking => booking.toObject()),
      totalRevenue: revenue.length > 0 ? revenue[0].total : 0,
      totalBookings: bookings.length
    };
  } catch (error) {
    throw new Error('Failed to get daily report');
  }
};

// Get weekly report
const getWeeklyReport = async () => {
  try {
    const now = new Date();
    const startOfWeek = new Date(now);
    startOfWeek.setDate(now.getDate() - now.getDay());
    startOfWeek.setHours(0, 0, 0, 0);

    const endOfWeek = new Date(startOfWeek);
    endOfWeek.setDate(startOfWeek.getDate() + 7);

    const bookings = await Booking.find({
      createdAt: { $gte: startOfWeek, $lt: endOfWeek }
    }).populate('user', 'first_name last_name email')
      .populate('driver', 'first_name last_name');

    const revenue = await Booking.aggregate([
      {
        $match: {
          status: 'delivered',
          createdAt: { $gte: startOfWeek, $lt: endOfWeek }
        }
      },
      { $group: { _id: null, total: { $sum: '$total_fare' } } }
    ]);

    return {
      startDate: startOfWeek,
      endDate: endOfWeek,
      bookings: bookings.map(booking => booking.toObject()),
      totalRevenue: revenue.length > 0 ? revenue[0].total : 0,
      totalBookings: bookings.length
    };
  } catch (error) {
    throw new Error('Failed to get weekly report');
  }
};

// Get monthly report
const getMonthlyReport = async () => {
  try {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);

    const bookings = await Booking.find({
      createdAt: { $gte: startOfMonth, $lt: endOfMonth }
    }).populate('user', 'first_name last_name email')
      .populate('driver', 'first_name last_name');

    const revenue = await Booking.aggregate([
      {
        $match: {
          status: 'delivered',
          createdAt: { $gte: startOfMonth, $lt: endOfMonth }
        }
      },
      { $group: { _id: null, total: { $sum: '$total_fare' } } }
    ]);

    return {
      startDate: startOfMonth,
      endDate: endOfMonth,
      bookings: bookings.map(booking => booking.toObject()),
      totalRevenue: revenue.length > 0 ? revenue[0].total : 0,
      totalBookings: bookings.length
    };
  } catch (error) {
    throw new Error('Failed to get monthly report');
  }
};

module.exports = {
  getDashboardStats,
  getDispatcherDashboardStats,
  getBookingReports,
  getRevenueReports,
  getDriverReports,
  getUserReports,
  getAnalyticsOverview,
  getBookingAnalytics,
  getRevenueAnalytics,
  getDailyReport,
  getWeeklyReport,
  getMonthlyReport
};
