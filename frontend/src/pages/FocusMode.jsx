
import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  Play,
  Pause,
  RotateCcw,
  Coffee,
  Brain,
  Clock3,
  Target,
  CheckCircle2,
  Trash2,
  Loader2,
  Sparkles,
  X,
} from 'lucide-react'
import api from '../api/axios'

const MODES = {
  focus: { label: 'Focus', duration: 25, icon: Brain },
  'short-break': { label: 'Short break', duration: 5, icon: Coffee },
  'long-break': { label: 'Long break', duration: 15, icon: Coffee },
}

function FocusMode() {
  const navigate = useNavigate()

  const intervalRef = useRef(null)
  const startedAtRef = useRef(null)
  const remainingRef = useRef(25 * 60)

  const [mode, setMode] = useState('focus')
  const [remaining, setRemaining] = useState(25 * 60)
  const [isRunning, setIsRunning] = useState(false)

  const [sessions, setSessions] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const [durationSettings, setDurationSettings] = useState({
    focus: 25,
    'short-break': 5,
    'long-break': 15,
  })

  const [showSettings, setShowSettings] = useState(false)

  const duration = durationSettings[mode] * 60

  const progress = duration > 0
    ? ((duration - remaining) / duration) * 100
    : 0

  const today = new Date().toLocaleDateString('en-CA')

  const circumference = 2 * Math.PI * 110

  const formatTime = (seconds) => {
    const minutes = Math.floor(seconds / 60)
    const secs = seconds % 60

    return `${String(minutes).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
  }

  // LOAD FOCUS SESSION HISTORY
  const fetchData = async () => {
    try {
      setLoading(true)
      setError('')

      const response = await api.get('/focus')

      setSessions(
        Array.isArray(response.data)
          ? response.data
          : []
      )
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Could not load your focus history.'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()

    return () => {
      clearInterval(intervalRef.current)
    }
  }, [])

  // KEEP TIMER REF IN SYNC
  useEffect(() => {
    remainingRef.current = remaining
  }, [remaining])

  // SAVE A FOCUS SESSION
  const saveSession = async (completedDuration, completed) => {
    const start = startedAtRef.current

    if (!start) return

    try {
      setSaving(true)

      const response = await api.post('/focus', {
        duration: durationSettings[mode],
        completedDuration,
        type: mode,
        completed,
        startedAt: start.toISOString(),
        endedAt: new Date().toISOString(),
      })

      setSessions((previous) => [
        response.data,
        ...previous,
      ])

      startedAtRef.current = null
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Could not save your focus session.'
      )
    } finally {
      setSaving(false)
    }
  }

  // TIMER COUNTDOWN
  useEffect(() => {
    if (!isRunning) return

    intervalRef.current = setInterval(() => {
      setRemaining((previous) => {
        if (previous <= 1) {
          clearInterval(intervalRef.current)
          intervalRef.current = null
          setIsRunning(false)

          const start = startedAtRef.current

          if (start) {
            const payload = {
              duration: durationSettings[mode],
              completedDuration: durationSettings[mode],
              type: mode,
              completed: true,
              startedAt: start.toISOString(),
              endedAt: new Date().toISOString(),
            }

            setSaving(true)

            api.post('/focus', payload)
              .then((response) => {
                setSessions((old) => [
                  response.data,
                  ...old,
                ])

                startedAtRef.current = null
              })
              .catch((err) => {
                setError(
                  err.response?.data?.message ||
                  'Could not save your completed session.'
                )
              })
              .finally(() => {
                setSaving(false)
              })
          }

          remainingRef.current = 0
          return 0
        }

        remainingRef.current = previous - 1
        return previous - 1
      })
    }, 1000)

    return () => {
      clearInterval(intervalRef.current)
    }
  }, [isRunning, mode, durationSettings])

  // START TIMER
  const startTimer = () => {
    if (remainingRef.current <= 0) {
      remainingRef.current = duration
      setRemaining(duration)
    }

    if (!startedAtRef.current) {
      startedAtRef.current = new Date()
    }

    setIsRunning(true)
  }

  // PAUSE TIMER
  const pauseTimer = () => {
    clearInterval(intervalRef.current)
    intervalRef.current = null
    setIsRunning(false)
  }

  // RESET TIMER
  const resetTimer = () => {
    clearInterval(intervalRef.current)
    intervalRef.current = null

    setIsRunning(false)
    startedAtRef.current = null

    remainingRef.current = duration
    setRemaining(duration)
  }

  // CHANGE TIMER MODE
  const changeMode = (newMode) => {
    clearInterval(intervalRef.current)
    intervalRef.current = null

    setIsRunning(false)
    startedAtRef.current = null

    const newDuration = durationSettings[newMode] * 60

    remainingRef.current = newDuration
    setMode(newMode)
    setRemaining(newDuration)
  }

  // UPDATE TIMER SETTINGS
  const updateDuration = (key, value) => {
    const number = Math.max(
      1,
      Math.min(180, Number(value) || 1)
    )

    setDurationSettings((previous) => ({
      ...previous,
      [key]: number,
    }))

    if (mode === key && !isRunning) {
      remainingRef.current = number * 60
      setRemaining(number * 60)
    }
  }

  // DELETE SESSION
  const deleteSession = async (id) => {
    try {
      await api.delete(`/focus/${id}`)

      setSessions((previous) =>
        previous.filter((session) => session._id !== id)
      )
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Could not delete this session.'
      )
    }
  }

  // FOCUS STATISTICS
  const todaySessions = sessions.filter((session) => {
    const date = new Date(session.createdAt)
      .toLocaleDateString('en-CA')

    return date === today && session.type === 'focus'
  })

  const todayMinutes = todaySessions.reduce(
    (total, session) =>
      total + (session.completedDuration || 0),
    0
  )

  const totalFocusMinutes = sessions
    .filter((session) => session.type === 'focus')
    .reduce(
      (total, session) =>
        total + (session.completedDuration || 0),
      0
    )

  const completedSessions = todaySessions.filter(
    (session) => session.completed
  ).length

  const stats = [
    {
      label: 'Focus today',
      value: `${Math.floor(todayMinutes / 60)}h ${todayMinutes % 60}m`,
      icon: Clock3,
    },
    {
      label: 'Sessions today',
      value: completedSessions,
      icon: CheckCircle2,
    },
    {
      label: 'Total focus time',
      value: `${Math.floor(totalFocusMinutes / 60)}h ${totalFocusMinutes % 60}m`,
      icon: Target,
    },
    {
      label: 'Total sessions',
      value: sessions.filter(
        (session) => session.type === 'focus'
      ).length,
      icon: Brain,
    },
  ]

  return (
    <div
      className="min-h-screen px-4 py-6 sm:px-6 lg:px-10"
      style={{
        background: 'var(--background)',
        color: 'var(--text)',
      }}
    >
      <div className="mx-auto max-w-6xl">

        {/* HEADER */}
        <div className="mb-8">
          <button
            onClick={() => navigate('/dashboard')}
            className="mb-6 flex items-center gap-2 text-sm transition hover:opacity-70"
            style={{ color: 'var(--muted)' }}
          >
            <ArrowLeft size={16} />
            Back to dashboard
          </button>

          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <div
                className="mb-3 flex items-center gap-2 text-sm font-medium"
                style={{ color: 'var(--primary)' }}
              >
                <Sparkles size={16} />
                YOUR PERSONAL FOCUS SPACE
              </div>

              <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
                Focus Mode
              </h1>

              <p
                className="mt-2 text-sm sm:text-base"
                style={{ color: 'var(--muted)' }}
              >
                One thing at a time. Give it your full attention.
              </p>
            </div>

            <button
              onClick={() => setShowSettings(true)}
              className="flex items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-medium transition hover:bg-black/[0.03]"
              style={{
                borderColor: 'var(--border)',
                color: 'var(--text)',
              }}
            >
              <Clock3 size={16} />
              Timer settings
            </button>
          </div>
        </div>

        {/* ERROR MESSAGE */}
        {error && (
          <div
            className="mb-5 flex items-center justify-between rounded-xl border px-4 py-3 text-sm"
            style={{
              background: 'var(--surface)',
              borderColor: 'var(--border)',
            }}
          >
            {error}

            <button onClick={() => setError('')}>
              <X size={17} />
            </button>
          </div>
        )}

        {/* STATISTICS */}
        <div className="mb-7 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {stats.map((stat) => {
            const Icon = stat.icon

            return (
              <div
                key={stat.label}
                className="rounded-2xl border p-4 sm:p-5"
                style={{
                  background: 'var(--surface)',
                  borderColor: 'var(--border)',
                }}
              >
                <div className="mb-4 flex items-center justify-between">
                  <span
                    className="text-xs font-medium sm:text-sm"
                    style={{ color: 'var(--muted)' }}
                  >
                    {stat.label}
                  </span>

                  <Icon
                    size={18}
                    style={{ color: 'var(--primary)' }}
                  />
                </div>

                <div className="text-2xl font-semibold sm:text-3xl">
                  {stat.value}
                </div>
              </div>
            )
          })}
        </div>

        {/* TIMER */}
        <section
          className="rounded-2xl border p-5 sm:p-8"
          style={{
            background: 'var(--surface)',
            borderColor: 'var(--border)',
          }}
        >
          {/* TIMER MODES */}
          <div className="mb-7 flex flex-wrap justify-center gap-2">
            {Object.entries(MODES).map(([key, item]) => {
              const Icon = item.icon

              return (
                <button
                  key={key}
                  onClick={() => changeMode(key)}
                  className="flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium transition"
                  style={{
                    background: mode === key
                      ? 'var(--blue-light)'
                      : 'transparent',
                    color: mode === key
                      ? 'var(--primary)'
                      : 'var(--muted)',
                  }}
                >
                  <Icon size={16} />
                  {item.label}
                </button>
              )
            })}
          </div>

          {/* TIMER CIRCLE */}
          <div className="relative mx-auto flex aspect-square w-full max-w-[300px] items-center justify-center">
            <svg
              viewBox="0 0 250 250"
              className="h-full w-full -rotate-90"
            >
              <circle
                cx="125"
                cy="125"
                r="110"
                fill="none"
                stroke="var(--border)"
                strokeWidth="7"
              />

              <circle
                cx="125"
                cy="125"
                r="110"
                fill="none"
                stroke="var(--primary)"
                strokeWidth="7"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={
                  circumference * (1 - progress / 100)
                }
                style={{
                  transition: 'stroke-dashoffset 0.5s linear',
                }}
              />
            </svg>

            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span
                className="mb-2 text-xs font-semibold uppercase tracking-[0.2em]"
                style={{ color: 'var(--muted)' }}
              >
                {MODES[mode].label}
              </span>

              <span className="text-5xl font-semibold tracking-tight tabular-nums sm:text-6xl">
                {formatTime(remaining)}
              </span>

              <span
                className="mt-3 text-xs"
                style={{ color: 'var(--muted)' }}
              >
                {isRunning
                  ? 'Stay in the zone'
                  : 'Ready when you are'}
              </span>
            </div>
          </div>

          {/* TIMER CONTROLS */}
          <div className="mt-7 flex justify-center gap-3">
            <button
              onClick={resetTimer}
              className="flex h-12 w-12 items-center justify-center rounded-xl border transition hover:bg-black/[0.03]"
              style={{
                borderColor: 'var(--border)',
                color: 'var(--muted)',
              }}
              aria-label="Reset timer"
            >
              <RotateCcw size={19} />
            </button>

            <button
              onClick={isRunning ? pauseTimer : startTimer}
              disabled={saving}
              className="flex min-w-40 items-center justify-center gap-2 rounded-xl px-7 py-3 text-sm font-semibold shadow-sm transition hover:-translate-y-0.5 disabled:opacity-60"
              style={{
                background: 'var(--primary)',
                color: '#FFFFFF',
              }}
            >
              {saving ? (
                <Loader2 size={18} className="animate-spin" />
              ) : isRunning ? (
                <Pause size={18} />
              ) : (
                <Play size={18} />
              )}

              {saving
                ? 'Saving...'
                : isRunning
                  ? 'Pause'
                  : 'Start focus'}
            </button>
          </div>

          <p
            className="mt-5 text-center text-xs"
            style={{ color: 'var(--muted)' }}
          >
            {mode === 'focus'
              ? 'Give yourself time to concentrate and do your best.'
              : 'Take a moment to recharge before your next session.'}
          </p>
        </section>

        {/* SESSION HISTORY */}
        <section
          className="mt-7 rounded-2xl border p-5 sm:p-6"
          style={{
            background: 'var(--surface)',
            borderColor: 'var(--border)',
          }}
        >
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold">
                Recent sessions
              </h2>

              <p
                className="mt-1 text-xs"
                style={{ color: 'var(--muted)' }}
              >
                Your recorded focus history.
              </p>
            </div>

            <Clock3
              size={20}
              style={{ color: 'var(--primary)' }}
            />
          </div>

          {loading ? (
            <div className="flex justify-center py-10">
              <Loader2
                className="animate-spin"
                size={22}
                style={{ color: 'var(--primary)' }}
              />
            </div>
          ) : sessions.length === 0 ? (
            <div className="py-10 text-center">
              <Brain
                size={27}
                className="mx-auto mb-3"
                style={{ color: 'var(--muted)' }}
              />

              <p className="text-sm font-medium">
                Your focus journey starts here.
              </p>

              <p
                className="mt-1 text-xs"
                style={{ color: 'var(--muted)' }}
              >
                Your completed sessions will appear here.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {sessions.slice(0, 10).map((session) => (
                <div
                  key={session._id}
                  className="flex items-center gap-3 rounded-xl border p-3 sm:p-4"
                  style={{ borderColor: 'var(--border)' }}
                >
                  <div
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
                    style={{ background: 'var(--blue-light)' }}
                  >
                    {session.type === 'focus' ? (
                      <Brain
                        size={18}
                        style={{ color: 'var(--primary)' }}
                      />
                    ) : (
                      <Coffee
                        size={18}
                        style={{ color: 'var(--primary)' }}
                      />
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold">
                      {MODES[session.type]?.label || 'Focus session'}
                    </p>

                    <p
                      className="mt-1 text-xs"
                      style={{ color: 'var(--muted)' }}
                    >
                      {new Date(session.createdAt).toLocaleString()}
                      {' · '}
                      {session.completedDuration} min
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    {session.completed ? (
                      <span
                        className="hidden items-center gap-1 text-xs sm:flex"
                        style={{ color: '#76977B' }}
                      >
                        <CheckCircle2 size={15} />
                        Completed
                      </span>
                    ) : (
                      <span
                        className="hidden text-xs sm:block"
                        style={{ color: 'var(--muted)' }}
                      >
                        Interrupted
                      </span>
                    )}

                    <button
                      onClick={() => deleteSession(session._id)}
                      aria-label="Delete session"
                      className="rounded-lg p-2 transition hover:bg-red-50"
                      style={{ color: 'var(--muted)' }}
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* FOOTER MESSAGE */}
        <div
          className="mt-7 flex items-center justify-between rounded-2xl p-5"
          style={{ background: 'var(--blue-light)' }}
        >
          <div>
            <p className="text-sm font-semibold">
              Make time for what matters.
            </p>

            <p
              className="mt-1 text-xs"
              style={{ color: 'var(--muted)' }}
            >
              Every focused minute is a step forward.
            </p>
          </div>

          <Sparkles
            size={23}
            style={{ color: 'var(--primary)' }}
          />
        </div>
      </div>

      {/* TIMER SETTINGS MODAL */}
      {showSettings && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto p-4"
          style={{ background: 'rgba(35, 30, 25, 0.48)' }}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setShowSettings(false)
            }
          }}
        >
          <div
            className="my-auto w-full max-w-md rounded-2xl border p-6 shadow-2xl"
            style={{
              background: 'var(--surface)',
              borderColor: 'var(--border)',
            }}
          >
            <div className="mb-6 flex items-start justify-between">
              <div>
                <h2 className="text-xl font-semibold">
                  Timer settings
                </h2>

                <p
                  className="mt-1 text-sm"
                  style={{ color: 'var(--muted)' }}
                >
                  Set your preferred session durations.
                </p>
              </div>

              <button
                onClick={() => setShowSettings(false)}
                className="rounded-lg p-2 hover:bg-black/5"
                style={{ color: 'var(--muted)' }}
              >
                <X size={19} />
              </button>
            </div>

            <div className="space-y-5">
              {[
                { key: 'focus', label: 'Focus session' },
                { key: 'short-break', label: 'Short break' },
                { key: 'long-break', label: 'Long break' },
              ].map((item) => (
                <div key={item.key}>
                  <label className="mb-2 block text-sm font-medium">
                    {item.label}
                  </label>

                  <div className="flex items-center gap-3">
                    <input
                      type="number"
                      min="1"
                      max="180"
                      value={durationSettings[item.key]}
                      disabled={isRunning}
                      onChange={(event) =>
                        updateDuration(item.key, event.target.value)
                      }
                      className="w-full rounded-xl border px-4 py-3 text-sm outline-none disabled:opacity-50"
                      style={{
                        background: 'var(--background)',
                        borderColor: 'var(--border)',
                        color: 'var(--text)',
                      }}
                    />

                    <span
                      className="text-sm"
                      style={{ color: 'var(--muted)' }}
                    >
                      minutes
                    </span>
                  </div>
                </div>
              ))}
            </div>

            <button
              onClick={() => setShowSettings(false)}
              className="mt-7 w-full rounded-xl px-4 py-3 text-sm font-semibold"
              style={{
                background: 'var(--primary)',
                color: '#FFFFFF',
              }}
            >
              Save settings
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default FocusMode
