const express = require("express");

const {
    getMyNotifications,
    getUnreadNotificationCount,
    markNotificationAsRead,
    markAllNotificationsAsRead
} = require("../controllers/notificationController");

const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();


// Get all my notifications
router.get(
    "/",
    authMiddleware,
    getMyNotifications
);


// Get unread count
router.get(
    "/unread-count",
    authMiddleware,
    getUnreadNotificationCount
);


// Mark one notification as read
router.patch(
    "/:notificationId/read",
    authMiddleware,
    markNotificationAsRead
);


// Mark all notifications as read
router.patch(
    "/read-all",
    authMiddleware,
    markAllNotificationsAsRead
);


module.exports = router;