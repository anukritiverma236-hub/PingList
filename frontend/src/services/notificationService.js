
import api from '../api/axios'

const convertToUint8Array = (base64String) => {
  const padding = '='.repeat((4 - base64String.length % 4) % 4)

  const base64 = (base64String + padding)
    .replace(/-/g, '+')
    .replace(/_/g, '/')

  const rawData = window.atob(base64)

  return Uint8Array.from(
    [...rawData].map((char) => char.charCodeAt(0))
  )
}

// REGISTER SERVICE WORKER
export const registerServiceWorker = async () => {
  if (!('serviceWorker' in navigator)) {
    throw new Error('Service workers are not supported.')
  }

  return navigator.serviceWorker.register('/sw.js')
}

// ENABLE BROWSER NOTIFICATIONS
export const enableBrowserNotifications = async () => {
  if (!('Notification' in window)) {
    throw new Error('Notifications are not supported.')
  }

  if (!('PushManager' in window)) {
    throw new Error('Push notifications are not supported.')
  }

  const permission = await Notification.requestPermission()

  if (permission !== 'granted') {
    throw new Error('Notification permission was not granted.')
  }

  const registration = await registerServiceWorker()

  const { data } = await api.get('/notifications/public-key')

  const subscription =
    await registration.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: convertToUint8Array(
        data.publicKey
      ),
    })

  await api.post(
    '/notifications/subscribe',
    subscription.toJSON()
  )

  return subscription
}

// DISABLE BROWSER NOTIFICATIONS
export const disableBrowserNotifications = async () => {
  const registration =
    await navigator.serviceWorker.getRegistration()

  if (!registration) return

  const subscription =
    await registration.pushManager.getSubscription()

  if (!subscription) return

  await api.post('/notifications/unsubscribe', {
    endpoint: subscription.endpoint,
  })

  await subscription.unsubscribe()
}

// CHECK NOTIFICATION PERMISSION
export const getNotificationPermission = () => {
  if (!('Notification' in window)) {
    return 'unsupported'
  }

  return Notification.permission
}
