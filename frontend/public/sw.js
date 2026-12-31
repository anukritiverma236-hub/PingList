
self.addEventListener('push', (event) => {
  if (!event.data) return

  let data = {}

  try {
    data = event.data.json()
  } catch {
    data = {
      title: 'PingList',
      body: event.data.text(),
    }
  }

  const options = {
    body: data.body || 'You have a new notification.',
    icon: '/favicon.ico',
    badge: '/favicon.ico',
    data: {
      link: data.link || '/',
    },
    tag: data.notificationId || 'pinglist-notification',
  }

  event.waitUntil(
    self.registration.showNotification(
      data.title || 'PingList',
      options
    )
  )
})

self.addEventListener('notificationclick', (event) => {
  event.notification.close()

  const link = event.notification.data?.link || '/'

  event.waitUntil(
    clients.matchAll({
      type: 'window',
      includeUncontrolled: true,
    }).then((clientList) => {
      for (const client of clientList) {
        if ('focus' in client) {
          client.navigate(link)
          return client.focus()
        }
      }

      return clients.openWindow(link)
    })
  )
})
