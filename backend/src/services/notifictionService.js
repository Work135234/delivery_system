const Notification = require('../models/Notification');
const User = require('../models/User');
const emailService = require('./emailService');
const smsService = require('./smsService');

// Create notification
const createNotification = async (notificationData) => {
  try {
    const notification = new Notification(notificationData);
    await notification.save();
    return notification;
  } catch (error) {
    throw new Error('Failed to create notification');
  }
};

// Send booking confirmation
const sendBookingConfirmation = async (userId, bookingId) => {
  try {
    const user = await User.findById(userId);
    if (!user) {
      throw new Error('User not found');
    }

    // Create notification
    const notification = await createNotification({
      user: userId,
      title: 'Booking Confirmed',
      message: `Your booking #${bookingId} has been confirmed and is being processed.`,
      type: 'booking_update'
    });

    // Send email notification
    await emailService.sendBookingConfirmationEmail(user.email, bookingId);

    // Send SMS notification
    await smsService.sendBookingConfirmationSMS(user.phone, bookingId);

    return notification;
  } catch (error) {
    throw new Error('Failed to send booking confirmation');
  }
};

// Send status update notification
const sendStatusUpdate = async (userId, bookingId, status, message) => {
  try {
    const user = await User.findById(userId);
    if (!user) {
      throw new Error('User not found');
    }

    // Create notification
    const notification = await createNotification({
      user: userId,
      title: `Booking ${status.charAt(0).toUpperCase() + status.slice(1)}`,
      message: message || `Your booking #${bookingId} status has been updated to ${status}.`,
      type: 'booking_update'
    });

    // Send email notification
    await emailService.sendStatusUpdateEmail(user.email, bookingId, status);

    // Send SMS notification
    await smsService.sendStatusUpdateSMS(user.phone, bookingId, status);

    return notification;
  } catch (error) {
    throw new Error('Failed to send status update');
  }
};

// Send driver assignment notification
const sendDriverAssignment = async (userId, bookingId, driverName) => {
  try {
    const user = await User.findById(userId);
    if (!user) {
      throw new Error('User not found');
    }

    // Create notification
    const notification = await createNotification({
      user: userId,
      title: 'Driver Assigned',
      message: `Driver ${driverName} has been assigned to your booking #${bookingId}.`,
      type: 'booking_update'
    });

    // Send email notification
    await emailService.sendDriverAssignmentEmail(user.email, bookingId, driverName);

    // Send SMS notification
    await smsService.sendDriverAssignmentSMS(user.phone, bookingId, driverName);

    return notification;
  } catch (error) {
    throw new Error('Failed to send driver assignment notification');
  }
};

// Send delivery notification
const sendDeliveryNotification = async (userId, bookingId) => {
  try {
    const user = await User.findById(userId);
    if (!user) {
      throw new Error('User not found');
    }

    // Create notification
    const notification = await createNotification({
      user: userId,
      title: 'Delivery Completed',
      message: `Your booking #${bookingId} has been delivered successfully. Please rate your experience.`,
      type: 'delivery_complete'
    });

    // Send email notification
    await emailService.sendDeliveryCompleteEmail(user.email, bookingId);

    // Send SMS notification
    await smsService.sendDeliveryCompleteSMS(user.phone, bookingId);

    return notification;
  } catch (error) {
    throw new Error('Failed to send delivery notification');
  }
};

// Send payment notification
const sendPaymentNotification = async (userId, bookingId, paymentStatus) => {
  try {
    const user = await User.findById(userId);
    if (!user) {
      throw new Error('User not found');
    }

    const title = paymentStatus === 'paid' ? 'Payment Successful' : 'Payment Failed';
    const message = paymentStatus === 'paid' 
      ? `Payment for booking #${bookingId} has been processed successfully.`
      : `Payment for booking #${bookingId} failed. Please try again.`;

    // Create notification
    const notification = await createNotification({
      user: userId,
      title,
      message,
      type: 'payment'
    });

    // Send email notification
    await emailService.sendPaymentNotificationEmail(user.email, bookingId, paymentStatus);

    return notification;
  } catch (error) {
    throw new Error('Failed to send payment notification');
  }
};

// Send system notification
const sendSystemNotification = async (userId, title, message, type = 'system') => {
  try {
    const user = await User.findById(userId);
    if (!user) {
      throw new Error('User not found');
    }

    // Create notification
    const notification = await createNotification({
      user: userId,
      title,
      message,
      type
    });

    // Send email notification for important system messages
    if (type === 'system' || type === 'urgent') {
      await emailService.sendSystemNotificationEmail(user.email, title, message);
    }

    return notification;
  } catch (error) {
    throw new Error('Failed to send system notification');
  }
};

// Send bulk notification
const sendBulkNotification = async (userIds, title, message, type = 'system') => {
  try {
    const notifications = [];
    
    for (const userId of userIds) {
      const notification = await createNotification({
        user: userId,
        title,
        message,
        type
      });
      notifications.push(notification);
    }

    return notifications;
  } catch (error) {
    throw new Error('Failed to send bulk notification');
  }
};

// Get user notifications
const getUserNotifications = async (userId, options = {}) => {
  try {
    const { page = 1, limit = 20, type, is_read } = options;
    const skip = (page - 1) * limit;

    const filter = { user: userId };
    if (type) filter.type = type;
    if (is_read !== undefined) filter.is_read = is_read;

    const notifications = await Notification.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Notification.countDocuments(filter);

    return {
      notifications: notifications.map(notification => notification.toObject()),
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    };
  } catch (error) {
    throw new Error('Failed to get user notifications');
  }
};

// Mark notification as read
const markAsRead = async (notificationId, userId) => {
  try {
    const notification = await Notification.findOneAndUpdate(
      { _id: notificationId, user: userId },
      { is_read: true, read_at: new Date() },
      { new: true }
    );

    if (!notification) {
      throw new Error('Notification not found');
    }

    return notification;
  } catch (error) {
    throw new Error('Failed to mark notification as read');
  }
};

// Mark all notifications as read
const markAllAsRead = async (userId) => {
  try {
    await Notification.updateMany(
      { user: userId, is_read: false },
      { is_read: true, read_at: new Date() }
    );

    return { success: true };
  } catch (error) {
    throw new Error('Failed to mark all notifications as read');
  }
};

// Delete notification
const deleteNotification = async (notificationId, userId) => {
  try {
    const notification = await Notification.findOneAndDelete({
      _id: notificationId,
      user: userId
    });

    if (!notification) {
      throw new Error('Notification not found');
    }

    return notification;
  } catch (error) {
    throw new Error('Failed to delete notification');
  }
};

// Get unread count
const getUnreadCount = async (userId) => {
  try {
    const count = await Notification.countDocuments({
      user: userId,
      is_read: false
    });

    return count;
  } catch (error) {
    throw new Error('Failed to get unread count');
  }
};

module.exports = {
  createNotification,
  sendBookingConfirmation,
  sendStatusUpdate,
  sendDriverAssignment,
  sendDeliveryNotification,
  sendPaymentNotification,
  sendSystemNotification,
  sendBulkNotification,
  getUserNotifications,
  markAsRead,
  markAllAsRead,
  deleteNotification,
  getUnreadCount
};
