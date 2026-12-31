
const express = require('express')
const protect = require('../middleware/authMiddleware')

const {
  getNotifications,
  createNotification,
  markAsRead,
  markAllAsRead,
  deleteNotification,
  clearNotifications,
  getPublicKey,
  subscribeToPush,
  unsubscribeFromPush,
} = require('../controllers/notificationController')

const router = express.Router()

// All notification routes require login
router.use(protect)

// Browser push setup
router.get('/public-key', getPublicKey)
router.post('/subscribe', subscribeToPush)
router.post('/unsubscribe', unsubscribeFromPush)

// Notification management
router.get('/', getNotifications)
router.post('/', createNotification)

router.put('/read-all', markAllAsRead)
router.put('/:id/read', markAsRead)

router.delete('/clear', clearNotifications)
router.delete('/:id', deleteNotification)

module.exports = router
