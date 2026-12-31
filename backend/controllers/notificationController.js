
const Notification = require('../models/Notification')
const PushSubscription = require('../models/PushSubscription')
const {
  createAndSendNotification,
} = require('../services/notificationService')

// GET ALL NOTIFICATIONS
const getNotifications = async (req, res) => {
  try {
    const notifications = await Notification.find({
      user: req.user._id,
    }).sort({ createdAt: -1 })

    const unreadCount = await Notification.countDocuments({
      user: req.user._id,
      read: false,
    })

    res.status(200).json({
      notifications,
      unreadCount,
    })
  } catch (error) {
    res.status(500).json({
      message: 'Unable to retrieve notifications.',
    })
  }
}

// CREATE A NOTIFICATION
const createNotification = async (req, res) => {
  try {
    const { title, message, type, link } = req.body

    if (!title || !message) {
      return res.status(400).json({
        message: 'Title and message are required.',
      })
    }

    const notification = await createAndSendNotification({
      userId: req.user._id,
      title,
      message,
      type: type || 'general',
      link: link || '',
    })

    res.status(201).json(notification)
  } catch (error) {
    res.status(500).json({
      message: 'Unable to create notification.',
    })
  }
}

// MARK ONE NOTIFICATION AS READ
const markAsRead = async (req, res) => {
  try {
    const notification = await Notification.findOne({
      _id: req.params.id,
      user: req.user._id,
    })

    if (!notification) {
      return res.status(404).json({
        message: 'Notification not found.',
      })
    }

    notification.read = true
    await notification.save()

    res.status(200).json(notification)
  } catch (error) {
    res.status(500).json({
      message: 'Unable to update notification.',
    })
  }
}

// MARK ALL AS READ
const markAllAsRead = async (req, res) => {
  try {
    await Notification.updateMany(
      {
        user: req.user._id,
        read: false,
      },
      {
        $set: { read: true },
      }
    )

    res.status(200).json({
      message: 'All notifications marked as read.',
    })
  } catch (error) {
    res.status(500).json({
      message: 'Unable to update notifications.',
    })
  }
}

// DELETE ONE NOTIFICATION
const deleteNotification = async (req, res) => {
  try {
    const notification = await Notification.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id,
    })

    if (!notification) {
      return res.status(404).json({
        message: 'Notification not found.',
      })
    }

    res.status(200).json({
      message: 'Notification deleted successfully.',
    })
  } catch (error) {
    res.status(500).json({
      message: 'Unable to delete notification.',
    })
  }
}

// CLEAR ALL NOTIFICATIONS
const clearNotifications = async (req, res) => {
  try {
    await Notification.deleteMany({
      user: req.user._id,
    })

    res.status(200).json({
      message: 'All notifications cleared.',
    })
  } catch (error) {
    res.status(500).json({
      message: 'Unable to clear notifications.',
    })
  }
}

// GET PUBLIC VAPID KEY
const getPublicKey = (req, res) => {
  const publicKey = process.env.VAPID_PUBLIC_KEY

  if (!publicKey) {
    return res.status(500).json({
      message: 'Push notifications are not configured.',
    })
  }

  res.status(200).json({ publicKey })
}

// SAVE BROWSER SUBSCRIPTION
const subscribeToPush = async (req, res) => {
  try {
    const subscription = req.body

    if (
      !subscription?.endpoint ||
      !subscription?.keys?.p256dh ||
      !subscription?.keys?.auth
    ) {
      return res.status(400).json({
        message: 'Invalid browser subscription.',
      })
    }

    const savedSubscription = await PushSubscription.findOneAndUpdate(
      { endpoint: subscription.endpoint },
      {
        user: req.user._id,
        endpoint: subscription.endpoint,
        keys: {
          p256dh: subscription.keys.p256dh,
          auth: subscription.keys.auth,
        },
      },
      {
        new: true,
        upsert: true,
        runValidators: true,
      }
    )

    res.status(201).json({
      message: 'Browser notifications enabled.',
      subscription: savedSubscription,
    })
  } catch (error) {
    res.status(500).json({
      message: 'Unable to save browser subscription.',
    })
  }
}

// REMOVE BROWSER SUBSCRIPTION
const unsubscribeFromPush = async (req, res) => {
  try {
    const { endpoint } = req.body

    if (!endpoint) {
      return res.status(400).json({
        message: 'Subscription endpoint is required.',
      })
    }

    await PushSubscription.findOneAndDelete({
      endpoint,
      user: req.user._id,
    })

    res.status(200).json({
      message: 'Browser notifications disabled.',
    })
  } catch (error) {
    res.status(500).json({
      message: 'Unable to remove browser subscription.',
    })
  }
}

module.exports = {
  getNotifications,
  createNotification,
  markAsRead,
  markAllAsRead,
  deleteNotification,
  clearNotifications,
  getPublicKey,
  subscribeToPush,
  unsubscribeFromPush,
}
