
import { useEffect, useState } from 'react'
import {
  Bell,
  CheckCheck,
  X,
  Trash2,
  Sparkles,
  Clock3,
  Inbox,
} from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import api from '../api/axios'

function NotificationBell() {
  const [notifications, setNotifications] = useState([])
  const [unreadCount, setUnreadCount] = useState(0)
  const [isOpen, setIsOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [actionLoading, setActionLoading] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')

  const navigate = useNavigate()

  const fetchNotifications = async () => {
    try {
      setLoading(true)
      setErrorMessage('')

      const response = await api.get('/notifications')

      setNotifications(response.data.notifications || [])
      setUnreadCount(response.data.unreadCount || 0)
    } catch (error) {
      console.error('Notification error:', error)

      setErrorMessage(
        error.response?.data?.message ||
        'Unable to load notifications. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchNotifications()

    const interval = setInterval(fetchNotifications, 30000)

    return () => clearInterval(interval)
  }, [])

  const togglePanel = () => {
    setIsOpen(previous => {
      const next = !previous

      if (next) {
        fetchNotifications()
      }

      return next
    })
  }

  const markAsRead = async id => {
    try {
      await api.put(`/notifications/${id}/read`)
      await fetchNotifications()
    } catch (error) {
      console.error(error)
      setErrorMessage('Unable to mark notification as read.')
    }
  }

  const markAllAsRead = async () => {
    if (!unreadCount || actionLoading) return

    try {
      setActionLoading(true)
      await api.put('/notifications/read-all')
      await fetchNotifications()
    } catch (error) {
      console.error(error)
      setErrorMessage('Unable to update notifications.')
    } finally {
      setActionLoading(false)
    }
  }

  const clearAll = async () => {
    if (!notifications.length || actionLoading) return

    if (!window.confirm('Clear all notifications?')) return

    try {
      setActionLoading(true)
      await api.delete('/notifications/clear')
      setNotifications([])
      setUnreadCount(0)
    } catch (error) {
      console.error(error)
      setErrorMessage('Unable to clear notifications.')
    } finally {
      setActionLoading(false)
    }
  }

  const handleNotificationClick = async notification => {
    if (!notification.read) {
      await markAsRead(notification._id)
    }

    setIsOpen(false)

    if (notification.link) {
      navigate(notification.link)
    }
  }

  const formatDate = value => {
    if (!value) return ''

    const date = new Date(value)

    if (Number.isNaN(date.getTime())) return ''

    const difference = Date.now() - date.getTime()

    if (difference < 60000) return 'Just now'
    if (difference < 3600000) {
      return `${Math.floor(difference / 60000)}m ago`
    }
    if (difference < 86400000) {
      return `${Math.floor(difference / 3600000)}h ago`
    }
    if (difference < 172800000) return 'Yesterday'

    return date.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
    })
  }

  return (
    <div className="relative z-[60]">

      <button
        type="button"
        onClick={togglePanel}
        aria-label="Notifications"
        aria-expanded={isOpen}
        className="relative z-[61] h-10 w-10 flex items-center justify-center rounded-full border transition-all hover:scale-105"
        style={{
          background: isOpen ? 'var(--blue-light)' : 'var(--surface)',
          borderColor: 'var(--border)',
          color: 'var(--primary)',
          cursor: 'pointer',
        }}
      >
        <Bell size={19} strokeWidth={1.8} />

        {unreadCount > 0 && (
          <span
            className="absolute -right-1 -top-1 min-w-5 h-5 rounded-full px-1 flex items-center justify-center text-[10px] font-semibold border-2"
            style={{
              background: '#7297B9',
              color: '#FFFFFF',
              borderColor: 'var(--surface)',
            }}
          >
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <>
          <button
            type="button"
            aria-label="Close notification panel"
            onClick={() => setIsOpen(false)}
            className="fixed inset-0 z-[58] cursor-default"
            style={{ background: 'transparent' }}
          />

          <div
            className="absolute right-0 top-14 z-[62] w-[min(360px,calc(100vw-32px))] sm:w-[390px] rounded-3xl border overflow-hidden"
            style={{
              background: 'var(--surface)',
              borderColor: 'var(--border)',
              boxShadow: '0 18px 55px rgba(50,70,90,0.20)',
            }}
          >
            <div
              className="px-5 pt-5 pb-4"
              style={{
                background: 'linear-gradient(135deg,#EAF2FA 0%,#F7F5EF 100%)',
              }}
            >
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-lg font-semibold text-slate-800">
                      Notifications
                    </h3>
                    <Sparkles size={15} style={{ color: '#7297B9' }} />
                  </div>

                  <p className="text-xs text-slate-500 mt-1">
                    A little update from your workspace.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  aria-label="Close"
                  className="h-8 w-8 rounded-full flex items-center justify-center hover:bg-white/70"
                >
                  <X size={17} />
                </button>
              </div>

              <div className="flex items-center justify-between mt-5">
                <span className="text-xs font-medium text-slate-600">
                  {unreadCount === 0
                    ? 'All caught up'
                    : `${unreadCount} unread ${unreadCount === 1 ? 'update' : 'updates'}`}
                </span>

                <span className="text-[10px] font-semibold uppercase tracking-wider rounded-full px-3 py-1 bg-white text-[#6686A5]">
                  PingList
                </span>
              </div>
            </div>

            <div
              className="px-5 py-3 flex items-center justify-between border-b"
              style={{ borderColor: 'var(--border)' }}
            >
              <button
                type="button"
                onClick={markAllAsRead}
                disabled={!unreadCount || actionLoading}
                className="flex items-center gap-1.5 text-xs font-medium disabled:opacity-35"
                style={{ color: '#6686A5' }}
              >
                <CheckCheck size={15} />
                Mark all as read
              </button>

              <button
                type="button"
                onClick={clearAll}
                disabled={!notifications.length || actionLoading}
                className="flex items-center gap-1.5 text-xs font-medium disabled:opacity-35"
                style={{ color: 'var(--muted)' }}
              >
                <Trash2 size={14} />
                Clear all
              </button>
            </div>

            <div className="max-h-[390px] overflow-y-auto p-3">

              {errorMessage && (
                <div className="rounded-xl p-3 mb-3 text-xs"
                  style={{
                    background: '#FCEAE7',
                    color: '#A8432F',
                  }}
                >
                  {errorMessage}

                  <button
                    type="button"
                    onClick={fetchNotifications}
                    className="block mt-2 font-semibold underline"
                  >
                    Try again
                  </button>
                </div>
              )}

              {loading ? (
                <div className="py-12 text-center">
                  <div
                    className="h-7 w-7 rounded-full border-2 border-t-transparent animate-spin mx-auto"
                    style={{
                      borderColor: '#7297B9',
                      borderTopColor: 'transparent',
                    }}
                  />
                  <p className="text-xs mt-3" style={{ color: 'var(--muted)' }}>
                    Getting your updates...
                  </p>
                </div>
              ) : notifications.length === 0 ? (
                <div className="py-12 px-5 text-center">
                  <div
                    className="h-16 w-16 rounded-3xl mx-auto flex items-center justify-center mb-4"
                    style={{
                      background: '#EAF2FA',
                      color: '#7297B9',
                    }}
                  >
                    <Inbox size={29} />
                  </div>

                  <h4 className="font-semibold text-sm">
                    You're all caught up!
                  </h4>

                  <p className="text-xs mt-2" style={{ color: 'var(--muted)' }}>
                    Nothing new for now. Your updates will find their way here.
                  </p>
                </div>
              ) : (
                <div className="space-y-2">
                  {notifications.map(notification => (
                    <button
                      type="button"
                      key={notification._id}
                      onClick={() => handleNotificationClick(notification)}
                      className="w-full text-left rounded-2xl p-4 transition hover:scale-[0.99]"
                      style={{
                        background: notification.read
                          ? 'var(--background)'
                          : 'var(--blue-light)',
                        border: '1px solid var(--border)',
                      }}
                    >
                      <div className="flex gap-3">
                        <div className="pt-1.5 shrink-0">
                          <span
                            className="block h-2 w-2 rounded-full"
                            style={{
                              background: notification.read
                                ? 'transparent'
                                : '#7297B9',
                            }}
                          />
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="flex items-start justify-between gap-2">
                            <p className="text-sm font-semibold leading-snug"
                              style={{ color: 'var(--text)' }}
                            >
                              {notification.title}
                            </p>

                            {!notification.read && (
                              <span className="text-[9px] uppercase tracking-wider font-semibold rounded-full px-2 py-1 bg-[#DCEAF6] text-[#527DA5]">
                                New
                              </span>
                            )}
                          </div>

                          <p className="text-xs leading-relaxed mt-1.5"
                            style={{ color: 'var(--muted)' }}
                          >
                            {notification.message}
                          </p>

                          <div className="flex items-center gap-1.5 mt-3"
                            style={{ color: 'var(--muted)' }}
                          >
                            <Clock3 size={11} />
                            <span className="text-[10px]">
                              {formatDate(notification.createdAt)}
                            </span>
                          </div>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div
              className="px-5 py-3 text-center border-t"
              style={{
                borderColor: 'var(--border)',
                background: 'var(--background)',
              }}
            >
              <p className="text-[10px] tracking-wide" style={{ color: 'var(--muted)' }}>
                A little more organised, one update at a time.
              </p>
            </div>
          </div>
        </>
      )}
    </div>
  )
}

export default NotificationBell
