const express = require('express');
const router = express.Router();
const notificationController = require('../controllers/notificationController');
const { auth, requireRole } = require('../middleware/auth');

// Get user's notifications
router.get('/',
  auth,
  notificationController.getUserNotifications
);

// Mark notification as read
router.put('/:id/read',
  auth,
  notificationController.markAsRead
);

// Mark all notifications as read
router.put('/read-all',
  auth,
  notificationController.markAllAsRead
);

// Delete notification
router.delete('/:id',
  auth,
  notificationController.deleteNotification
);

// Get unread count
router.get('/unread/count',
  auth,
  notificationController.getUnreadCount
);

// Admin routes
router.get('/all',
  auth,
  requireRole(['admin']),
  notificationController.getAllNotifications
);

router.post('/send',
  auth,
  requireRole(['admin']),
  notificationController.sendNotification
);

router.delete('/all/:id',
  auth,
  requireRole(['admin']),
  notificationController.deleteNotification
);

module.exports = router;
