
const webpush = require('web-push')
const PushSubscription = require('../models/PushSubscription')
const Notification = require('../models/Notification')

// Configure browser push notifications
webpush.setVapidDetails(
  'mailto:admin@pinglist.app',
  process.env.VAPID_PUBLIC_KEY,
  process.env.VAPID_PRIVATE_KEY
)

// Send a browser notification to all subscribed devices
const sendPushNotification = async (userId, notification) => {
  try {
    const subscriptions = await PushSubscription.find({
      user: userId,
    })

    const payload = JSON.stringify({
      title: notification.title,
      body: notification.message,
      type: notification.type,
      link: notification.link,
      notificationId: notification._id,
    })

    const results = await Promise.allSettled(
      subscriptions.map(async (subscription) => {
        try {
          await webpush.sendNotification(
            {
              endpoint: subscription.endpoint,
              keys: subscription.keys,
            },
            payload
          )
        } catch (error) {
          // Remove expired or invalid subscriptions
          if (error.statusCode === 404 || error.statusCode === 410) {
            await PushSubscription.deleteOne({
              _id: subscription._id,
            })
          }

          throw error
        }
      })
    )

    return results
  } catch (error) {
    console.error('Push notification error:', error.message)
    return []
  }
}

// Create and save an in-app notification, then send browser push
const createAndSendNotification = async ({
  userId,
  title,
  message,
  type = 'general',
  link = '',
}) => {
  const notification = await Notification.create({
    user: userId,
    title,
    message,
    type,
    link,
  })

  await sendPushNotification(userId, notification)

  return notification
}

module.exports = {
  sendPushNotification,
  createAndSendNotification,
}
