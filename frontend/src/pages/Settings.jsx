
import { useEffect, useState } from 'react'
import {
  Bell,
  BellOff,
  Check,
  Monitor,
  Moon,
  Sun,
  User,
  ShieldCheck,
  Clock,
  Sparkles,
  AlertCircle,
} from 'lucide-react'

import {
  enableBrowserNotifications,
  disableBrowserNotifications,
  getNotificationPermission,
} from '../services/notificationService'

const preferenceOptions = [
  {
    id: 'tasks',
    title: 'Task reminders',
    description: 'Get notified about upcoming task deadlines.',
    icon: Clock,
  },
  {
    id: 'routines',
    title: 'Routine reminders',
    description: 'Stay consistent with your daily routines.',
    icon: Check,
  },
  {
    id: 'habits',
    title: 'Habit reminders',
    description: 'Get gentle reminders to maintain your habits.',
    icon: Sparkles,
  },
  {
    id: 'journal',
    title: 'Daily journal',
    description: 'Receive a reminder to complete your daily journal.',
    icon: Bell,
  },
]

const Settings = () => {
  const [permission, setPermission] = useState('default')
  const [isSubscribed, setIsSubscribed] = useState(false)
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const [preferences, setPreferences] = useState(() => {
    try {
      const saved = localStorage.getItem('pinglist-notification-preferences')
      return saved
        ? JSON.parse(saved)
        : {
            tasks: true,
            routines: true,
            habits: true,
            journal: true,
          }
    } catch {
      return {
        tasks: true,
        routines: true,
        habits: true,
        journal: true,
      }
    }
  })

  useEffect(() => {
    const checkNotificationStatus = async () => {
      setPermission(getNotificationPermission())

      if ('serviceWorker' in navigator) {
        try {
          const registration = await navigator.serviceWorker.getRegistration()
          const subscription = await registration?.pushManager.getSubscription()
          setIsSubscribed(Boolean(subscription))
        } catch (err) {
          console.error('Unable to check notification status:', err)
        }
      }
    }

    checkNotificationStatus()
  }, [])

  const handleEnableNotifications = async () => {
    setLoading(true)
    setMessage('')
    setError('')

    try {
      await enableBrowserNotifications()
      setPermission(getNotificationPermission())
      setIsSubscribed(true)
      setMessage('Desktop notifications are now enabled!')
    } catch (err) {
      setPermission(getNotificationPermission())
      setError(err.message || 'Unable to enable notifications.')
    } finally {
      setLoading(false)
    }
  }

  const handleDisableNotifications = async () => {
    setLoading(true)
    setMessage('')
    setError('')

    try {
      await disableBrowserNotifications()
      setIsSubscribed(false)
      setMessage('Desktop notifications have been disabled.')
    } catch (err) {
      setError(err.message || 'Unable to disable notifications.')
    } finally {
      setLoading(false)
    }
  }

  const handlePreferenceChange = (id) => {
    const updated = {
      ...preferences,
      [id]: !preferences[id],
    }

    setPreferences(updated)

    localStorage.setItem(
      'pinglist-notification-preferences',
      JSON.stringify(updated)
    )
  }

  const permissionLabel = {
    granted: 'Permission granted',
    denied: 'Permission denied',
    default: 'Permission not requested',
    unsupported: 'Not supported by this browser',
  }

  return (
    <div
      className="min-h-screen p-4 sm:p-6 lg:p-8"
      style={{
        background: 'var(--background)',
        color: 'var(--text)',
      }}
    >
      <div className="max-w-5xl mx-auto space-y-8">

        {/* Page heading */}
        <div>
          <p
            className="text-sm font-medium mb-2"
            style={{ color: 'var(--muted)' }}
          >
            PERSONALISE YOUR WORKSPACE
          </p>

          <h1 className="text-3xl font-semibold tracking-tight">
            Settings
          </h1>

          <p
            className="mt-2 text-sm"
            style={{ color: 'var(--muted)' }}
          >
            Make PingList work the way you like.
          </p>
        </div>

        {/* Notifications */}
        <section
          className="rounded-3xl border p-5 sm:p-7 space-y-6"
          style={{
            background: 'var(--surface)',
            borderColor: 'var(--border)',
          }}
        >
          <div className="flex items-start gap-4">
            <div
              className="h-12 w-12 rounded-2xl flex items-center justify-center shrink-0"
              style={{
                background: '#E5F0FA',
                color: '#527DA5',
              }}
            >
              <Bell size={23} />
            </div>

            <div className="flex-1">
              <h2 className="text-lg font-semibold">
                Desktop notifications
              </h2>

              <p
                className="text-sm mt-1"
                style={{ color: 'var(--muted)' }}
              >
                Receive notifications from PingList even when you're
                working in another tab.
              </p>
            </div>
          </div>

          <div
            className="rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            style={{
              background: 'var(--background)',
              border: '1px solid var(--border)',
            }}
          >
            <div className="flex items-center gap-3">
              <div
                className="h-10 w-10 rounded-xl flex items-center justify-center"
                style={{
                  background: isSubscribed ? '#E5F0FA' : 'var(--surface)',
                  color: '#527DA5',
                }}
              >
                {isSubscribed ? (
                  <ShieldCheck size={20} />
                ) : (
                  <BellOff size={20} />
                )}
              </div>

              <div>
                <p className="font-medium text-sm">
                  {isSubscribed
                    ? 'Notifications enabled'
                    : 'Notifications disabled'}
                </p>

                <p
                  className="text-xs mt-1"
                  style={{ color: 'var(--muted)' }}
                >
                  {permissionLabel[permission] || permission}
                </p>
              </div>
            </div>

            {isSubscribed ? (
              <button
                onClick={handleDisableNotifications}
                disabled={loading}
                className="rounded-xl px-5 py-2.5 text-sm font-medium border transition disabled:opacity-50"
                style={{
                  borderColor: 'var(--border)',
                  color: 'var(--text)',
                }}
              >
                {loading ? 'Please wait...' : 'Disable'}
              </button>
            ) : (
              <button
                onClick={handleEnableNotifications}
                disabled={loading || permission === 'unsupported'}
                className="rounded-xl px-5 py-2.5 text-sm font-medium transition disabled:opacity-50"
                style={{
                  background: '#527DA5',
                  color: '#FFFFFF',
                }}
              >
                {loading ? 'Enabling...' : 'Enable notifications'}
              </button>
            )}
          </div>

          {permission === 'denied' && (
            <div
              className="flex gap-3 rounded-xl p-4 text-sm"
              style={{
                background: '#FDF1EC',
                color: '#A65B45',
              }}
            >
              <AlertCircle size={19} className="shrink-0" />
              <p>
                Your browser has blocked notifications. Change the
                notification permission for PingList in your browser's
                site settings before trying again.
              </p>
            </div>
          )}

          {message && (
            <p className="text-sm" style={{ color: '#527DA5' }}>
              {message}
            </p>
          )}

          {error && (
            <p className="text-sm text-red-500">
              {error}
            </p>
          )}
        </section>

        {/* Notification preferences */}
        <section
          className="rounded-3xl border p-5 sm:p-7"
          style={{
            background: 'var(--surface)',
            borderColor: 'var(--border)',
          }}
        >
          <div className="mb-6">
            <h2 className="text-lg font-semibold">
              Notification preferences
            </h2>

            <p
              className="text-sm mt-1"
              style={{ color: 'var(--muted)' }}
            >
              Choose the reminders you want to receive.
            </p>
          </div>

          <div className="divide-y" style={{ borderColor: 'var(--border)' }}>
            {preferenceOptions.map((option) => {
              const Icon = option.icon

              return (
                <div
                  key={option.id}
                  className="py-5 first:pt-0 last:pb-0 flex items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className="h-10 w-10 rounded-xl flex items-center justify-center shrink-0"
                      style={{
                        background: '#EDF4FA',
                        color: '#527DA5',
                      }}
                    >
                      <Icon size={19} />
                    </div>

                    <div>
                      <p className="text-sm font-medium">
                        {option.title}
                      </p>

                      <p
                        className="text-xs mt-1"
                        style={{ color: 'var(--muted)' }}
                      >
                        {option.description}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    role="switch"
                    aria-checked={Boolean(preferences[option.id])}
                    onClick={() => handlePreferenceChange(option.id)}
                    className="h-6 w-11 rounded-full p-1 shrink-0 transition"
                    style={{
                      background: preferences[option.id]
                        ? '#7297B9'
                        : '#CBD5E1',
                    }}
                  >
                    <span
                      className="block h-4 w-4 rounded-full bg-white transition-transform"
                      style={{
                        transform: preferences[option.id]
                          ? 'translateX(20px)'
                          : 'translateX(0)',
                      }}
                    />
                  </button>
                </div>
              )
            })}
          </div>
        </section>

        {/* Appearance information */}
        <section
          className="rounded-3xl border p-5 sm:p-7"
          style={{
            background: 'var(--surface)',
            borderColor: 'var(--border)',
          }}
        >
          <div className="flex items-start gap-4">
            <div
              className="h-12 w-12 rounded-2xl flex items-center justify-center"
              style={{
                background: '#E5F0FA',
                color: '#527DA5',
              }}
            >
              <Monitor size={22} />
            </div>

            <div className="flex-1">
              <h2 className="text-lg font-semibold">
                Appearance
              </h2>

              <p
                className="text-sm mt-1"
                style={{ color: 'var(--muted)' }}
              >
                PingList supports both light and dark themes.
                Your existing appearance settings remain unchanged.
              </p>
            </div>
          </div>
        </section>

        {/* Account */}
        <section
          className="rounded-3xl border p-5 sm:p-7"
          style={{
            background: 'var(--surface)',
            borderColor: 'var(--border)',
          }}
        >
          <div className="flex items-start gap-4">
            <div
              className="h-12 w-12 rounded-2xl flex items-center justify-center"
              style={{
                background: '#E5F0FA',
                color: '#527DA5',
              }}
            >
              <User size={22} />
            </div>

            <div>
              <h2 className="text-lg font-semibold">
                Your account
              </h2>

              <p
                className="text-sm mt-1"
                style={{ color: 'var(--muted)' }}
              >
                Manage your PingList workspace and personal
                productivity experience.
              </p>
            </div>
          </div>
        </section>

        <p
          className="text-xs text-center pb-4"
          style={{ color: 'var(--muted)' }}
        >
          Made with care. Stay organised with PingList.
        </p>
      </div>
    </div>
  )
}

export default Settings
