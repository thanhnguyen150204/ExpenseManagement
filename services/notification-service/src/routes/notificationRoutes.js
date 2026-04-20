const express = require('express');
const router = express.Router();

const {
    sendNotification,
    getNotifications,
    getUnreadCount,
    markAsRead,
    markAllAsRead,
    deleteNotification
} = require('../controllers/notificationController');

const authMiddleware = require('../middleware/auth');

router.post('/send', sendNotification); // called by other services (Budget, AI)
router.get('/', authMiddleware, getNotifications);
router.get('/unread-count', authMiddleware, getUnreadCount);
router.put('/read-all', authMiddleware, markAllAsRead);
router.put('/read/:id', authMiddleware, markAsRead);
router.delete('/:id', authMiddleware, deleteNotification);
module.exports = router;