
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Save,
  Trash2,
  Bell,
  BellRing,
  PenLine,
  Sparkles,
  Loader2,
  X,
  CalendarDays,
  Heart,
  BookHeart,
} from 'lucide-react'
import api from '../api/axios'

const QUESTIONS = [
  'What am I grateful for today?',
  'How do I feel today?',
  'What motivated me today?',
  'What is one small win I celebrated?',
  'How can I be kinder to myself?',
  'What drained my energy today?',
  'How did I show kindness today?',
  'What relationship am I grateful for?',
  'What can I forgive myself for?',
  'Did I make time for myself today?',
]

const emptyAnswers = () => Array(10).fill('')

const getLocalDate = (date = new Date()) => {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

const formatDate = date =>
  new Date(`${date}T12:00:00`).toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })

const formatMonth = date =>
  date.toLocaleDateString('en-IN', {
    month: 'long',
    year: 'numeric',
  })

function DailyJournal() {
  const navigate = useNavigate()
  const today = getLocalDate()

  const [selectedDate, setSelectedDate] = useState(today)
  const [answers, setAnswers] = useState(emptyAnswers())
  const [entries, setEntries] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const [calendarMonth, setCalendarMonth] = useState(
    new Date(new Date().getFullYear(), new Date().getMonth(), 1)
  )

  const [notificationPermission, setNotificationPermission] = useState(
    typeof Notification !== 'undefined'
      ? Notification.permission
      : 'unsupported'
  )

  const [reminderVisible, setReminderVisible] = useState(false)

  const selectedEntry = useMemo(
    () => entries.find(entry => entry.date === selectedDate),
    [entries, selectedDate]
  )

  const completedCount = answers.filter(
    answer => answer.trim().length > 0
  ).length

  const isCompleted = completedCount === 10
  const isToday = selectedDate === today
  const isFuture = selectedDate > today

  const todayEntry = entries.find(entry => entry.date === today)

  const todayAnswered = todayEntry?.answers?.filter(
    answer => answer.trim().length > 0
  ).length || 0

  const completedEntries = entries.filter(
    entry => entry.completed
  ).length
const journalSectionRef = useRef(null)

const scrollToJournal = () => {
  setSelectedDate(today)
  setMessage('')
  setError('')

  setTimeout(() => {
    journalSectionRef.current?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    })
  }, 100)
}
  // Fetch all journal entries
  const fetchEntries = useCallback(async () => {
    try {
      setLoading(true)
      setError('')

      const response = await api.get('/journal')
      setEntries(Array.isArray(response.data) ? response.data : [])
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Could not load your journal entries.'
      )
    } finally {
      setLoading(false)
    }
  }, [])

  // Fetch selected date's journal
  const loadSelectedEntry = useCallback(async () => {
    try {
      setMessage('')
      setError('')

      const response = await api.get(`/journal/${selectedDate}`)

      if (response.data) {
        setAnswers(
          Array.isArray(response.data.answers)
            ? [...response.data.answers]
            : emptyAnswers()
        )
      } else {
        setAnswers(emptyAnswers())
      }
    } catch (err) {
      setAnswers(emptyAnswers())
      setError(
        err.response?.data?.message ||
        'Could not load this journal entry.'
      )
    }
  }, [selectedDate])

  useEffect(() => {
    fetchEntries()
  }, [fetchEntries])

  useEffect(() => {
    loadSelectedEntry()
  }, [loadSelectedEntry])

  // Change an answer
  const handleAnswerChange = (index, value) => {
    setAnswers(previous =>
      previous.map((answer, i) =>
        i === index ? value : answer
      )
    )
    setMessage('')
  }

  // Save or update journal
  const handleSave = async () => {
    if (isFuture) return

    try {
      setSaving(true)
      setError('')
      setMessage('')

      const response = await api.put(`/journal/${selectedDate}`, {
        answers,
      })

      const savedEntry = response.data.entry

      setEntries(previous => {
        const updated = previous.filter(
          entry => entry.date !== selectedDate
        )

        return [...updated, savedEntry].sort((a, b) =>
          b.date.localeCompare(a.date)
        )
      })

      setAnswers([...savedEntry.answers])

      setMessage(
        savedEntry.completed
          ? 'Your daily reflection is complete. Well done!'
          : 'Your journal has been saved. You can finish it anytime.'
      )
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Could not save your journal.'
      )
    } finally {
      setSaving(false)
    }
  }

  // Delete journal
  const handleDelete = async () => {
    if (!selectedEntry) return

    const confirmed = window.confirm(
      'Are you sure you want to delete this journal entry?'
    )

    if (!confirmed) return

    try {
      await api.delete(`/journal/${selectedDate}`)

      setEntries(previous =>
        previous.filter(entry => entry.date !== selectedDate)
      )

      setAnswers(emptyAnswers())
      setMessage('Journal entry deleted.')
      setError('')
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Could not delete this entry.'
      )
    }
  }

  // Browser notification permission
  const requestNotificationPermission = async () => {
    if (typeof Notification === 'undefined') {
      setNotificationPermission('unsupported')
      return
    }

    const permission = await Notification.requestPermission()
    setNotificationPermission(permission)
  }

  // 9 PM daily reminder
  useEffect(() => {
    const checkReminder = () => {
      const currentDate = getLocalDate()
      const now = new Date()

      const completedToday = entries.some(
        entry => entry.date === currentDate && entry.completed
      )

      const dismissed = localStorage.getItem(
        `pinglist-journal-reminder-dismissed-${currentDate}`
      )

      if (
        completedToday ||
        now.getHours() < 21 ||
        dismissed
      ) {
        setReminderVisible(false)
        return
      }

      setReminderVisible(true)

      const notificationKey =
        `pinglist-journal-notification-${currentDate}`

      const notificationAlreadySent =
        localStorage.getItem(notificationKey)

      if (
        !notificationAlreadySent &&
        typeof Notification !== 'undefined' &&
        Notification.permission === 'granted'
      ) {
        try {
          new Notification('Time for your Daily Journal', {
            body: 'Take a few minutes to reflect on your day in PingList.',
            tag: `pinglist-journal-${currentDate}`,
          })

          localStorage.setItem(notificationKey, 'shown')
        } catch (err) {
          // In-app reminder remains available.
        }
      }
    }

    checkReminder()

    const interval = setInterval(checkReminder, 30000)

    return () => clearInterval(interval)
  }, [entries])

  const dismissReminder = () => {
    localStorage.setItem(
      `pinglist-journal-reminder-dismissed-${today}`,
      'yes'
    )
    setReminderVisible(false)
  }

  // Calendar navigation
  const changeMonth = direction => {
    setCalendarMonth(previous =>
      new Date(
        previous.getFullYear(),
        previous.getMonth() + direction,
        1
      )
    )
  }

  const calendarDays = useMemo(() => {
    const year = calendarMonth.getFullYear()
    const month = calendarMonth.getMonth()
    const firstDay = new Date(year, month, 1).getDay()
    const daysInMonth = new Date(year, month + 1, 0).getDate()

    return [
      ...Array(firstDay).fill(null),
      ...Array.from(
        { length: daysInMonth },
        (_, index) => index + 1
      ),
    ]
  }, [calendarMonth])

  const entryMap = useMemo(
    () => new Map(entries.map(entry => [entry.date, entry])),
    [entries]
  )

  const selectDate = date => {
    if (date > today) return

    setSelectedDate(date)
    setMessage('')
    setError('')
  }

  const previousEntries = entries.filter(
    entry => entry.date !== selectedDate
  )

  return (
    <div
      className="min-h-screen px-4 py-6 sm:px-8 lg:px-12"
      style={{
        background: 'var(--background)',
        color: 'var(--text)',
      }}
    >
      <div className="mx-auto max-w-[1320px]">

        {/* TOP NAVIGATION — ROUTINES PAGE STYLE */}
        <div className="mb-9 flex items-center justify-between">
          <button
            onClick={() => navigate('/dashboard')}
            className="flex items-center gap-3 text-sm transition hover:opacity-70"
            style={{ color: 'var(--muted)' }}
          >
            <ArrowLeft size={19} />
            Back to workspace
          </button>

          <button
            onClick={() => navigate('/dashboard')}
            className="flex items-center gap-2 text-sm font-semibold"
          >
            <CheckCircle2
              size={18}
              style={{ color: 'var(--primary)' }}
            />
            PingList
          </button>
        </div>

        <main className="space-y-6">

          {/* PAGE INTRODUCTION */}
          <section
            className="relative overflow-hidden rounded-[28px] border p-7 sm:p-10"
            style={{
              background: 'var(--surface)',
              borderColor: 'var(--border)',
            }}
          >
            <div
              className="pointer-events-none absolute -right-12 -top-20 h-64 w-64 rounded-full opacity-30"
              style={{ background: 'var(--blue-medium)' }}
            />

            <div
              className="pointer-events-none absolute right-10 top-32 flex h-24 w-24 items-center justify-center rounded-full opacity-40"
              style={{ background: 'var(--primary)' }}
            >
              <BookHeart size={38} color="#FFFFFF" />
            </div>

            <div className="relative z-10 max-w-2xl">
              <p
                className="mb-4 text-xs font-semibold uppercase tracking-[0.18em]"
                style={{ color: 'var(--primary)' }}
              >
                A MOMENT FOR YOURSELF
              </p>

              <h1 className="text-4xl font-semibold sm:text-5xl">
                Daily Journal.
              </h1>

              <p
                className="mt-4 max-w-xl text-base leading-relaxed sm:text-lg"
                style={{ color: 'var(--muted)' }}
              >
                Pause, reflect, and make a little time for yourself.
                Capture your thoughts, celebrate your little wins,
                and appreciate how far you've come.
              </p>

              <button
                onClick={scrollToJournal}
                className="mt-7 flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-medium transition hover:opacity-90"
                style={{
                  background: 'var(--primary)',
                  color: '#fff',
                }}
              >
                <PenLine size={17} />
                Write today's journal
              </button>
            </div>
          </section>

          {/* HEADER */}
          <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div
                className="mb-2 flex items-center gap-2 text-sm"
                style={{ color: 'var(--muted)' }}
              >
                <BookHeart size={17} />
                <span>Your personal space</span>
              </div>

              <h2 className="text-2xl font-semibold">
                Your reflections
              </h2>

              <p
                className="mt-1 text-sm"
                style={{ color: 'var(--muted)' }}
              >
                A little progress, one day at a time.
              </p>
            </div>

            <button
              onClick={requestNotificationPermission}
              disabled={
                notificationPermission === 'granted' ||
                notificationPermission === 'unsupported'
              }
              className="flex items-center justify-center gap-2 self-start rounded-xl border px-4 py-2.5 text-sm transition disabled:opacity-60"
              style={{
                borderColor: 'var(--border)',
                background: 'var(--surface)',
              }}
            >
              {notificationPermission === 'granted'
                ? <BellRing size={17} />
                : <Bell size={17} />}

              {notificationPermission === 'granted'
                ? 'Notifications enabled'
                : notificationPermission === 'unsupported'
                  ? 'Notifications unavailable'
                  : 'Enable reminders'}
            </button>
          </header>

          {/* REMINDER */}
          {reminderVisible && isToday && !todayEntry?.completed && (
            <div
              className="flex flex-col gap-3 rounded-2xl border p-4 sm:flex-row sm:items-center sm:justify-between"
              style={{
                background: 'var(--blue-light)',
                borderColor: 'var(--blue-medium)',
              }}
            >
              <div className="flex items-start gap-3">
                <div
                  className="rounded-xl p-2"
                  style={{ background: 'var(--surface)' }}
                >
                  <BellRing
                    size={20}
                    style={{ color: 'var(--primary)' }}
                  />
                </div>

                <div>
                  <p className="font-semibold">
                    A little time for yourself?
                  </p>
                  <p
                    className="mt-1 text-sm"
                    style={{ color: 'var(--muted)' }}
                  >
                    It's time for your daily reflection. Your journal is waiting.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={scrollToJournal}
                >
                  Write today's journal
                </button>

                <button
                  onClick={dismissReminder}
                  className="rounded-xl p-2"
                  style={{ color: 'var(--text)' }}
                  aria-label="Dismiss reminder"
                >
                  <X size={18} />
                </button>
              </div>
            </div>
          )}

          {/* OVERVIEW CARDS */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div
              className="rounded-2xl border p-5"
              style={{
                background: 'var(--surface)',
                borderColor: 'var(--border)',
              }}
            >
              <div className="mb-3 flex items-center justify-between">
                <span
                  className="text-sm"
                  style={{ color: 'var(--muted)' }}
                >
                  Completed journals
                </span>
                <CheckCircle2
                  size={19}
                  style={{ color: 'var(--primary)' }}
                />
              </div>

              <p className="text-3xl font-semibold">
                {completedEntries}
              </p>

              <p
                className="mt-1 text-xs"
                style={{ color: 'var(--muted)' }}
              >
                Days fully reflected on
              </p>
            </div>

            <div
              className="rounded-2xl border p-5"
              style={{
                background: 'var(--surface)',
                borderColor: 'var(--border)',
              }}
            >
              <div className="mb-3 flex items-center justify-between">
                <span
                  className="text-sm"
                  style={{ color: 'var(--muted)' }}
                >
                  Today's progress
                </span>
                <Heart
                  size={19}
                  style={{ color: 'var(--primary)' }}
                />
              </div>

              <p className="text-3xl font-semibold">
                {todayAnswered}/10
              </p>

              <div
                className="mt-3 h-2 overflow-hidden rounded-full"
                style={{ background: 'var(--border)' }}
              >
                <div
                  className="h-full rounded-full transition-all"
                  style={{
                    width: `${todayAnswered * 10}%`,
                    background: 'var(--primary)',
                  }}
                />
              </div>
            </div>

            <div
              className="rounded-2xl border p-5"
              style={{
                background: 'var(--surface)',
                borderColor: 'var(--border)',
              }}
            >
              <div className="mb-3 flex items-center justify-between">
                <span
                  className="text-sm"
                  style={{ color: 'var(--muted)' }}
                >
                  Current entry
                </span>
                <PenLine
                  size={19}
                  style={{ color: 'var(--primary)' }}
                />
              </div>

              <p className="text-lg font-semibold">
                {selectedEntry?.completed
                  ? 'Completed'
                  : selectedEntry
                    ? 'In progress'
                    : 'Not started'}
              </p>

              <p
                className="mt-1 text-xs"
                style={{ color: 'var(--muted)' }}
              >
                {formatDate(selectedDate)}
              </p>
            </div>
          </div>

          {/* JOURNAL AND RIGHT COLUMN */}
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">

            {/* JOURNAL QUESTIONS */}
            <section
              ref={journalSectionRef}
              className="min-w-0 rounded-2xl border p-5 sm:p-7"
              style={{
                background: 'var(--surface)',
                borderColor: 'var(--border)',
              }}
            >
              <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p
                    className="text-sm"
                    style={{ color: 'var(--muted)' }}
                  >
                    {isToday ? "TODAY'S REFLECTION" : 'PAST REFLECTION'}
                  </p>

                  <h2 className="mt-1 text-xl font-semibold">
                    {formatDate(selectedDate)}
                  </h2>
                </div>

                <div
                  className="flex items-center gap-2 self-start rounded-full px-3 py-1.5 text-xs"
                  style={{
                    background: isCompleted
                      ? 'var(--blue-light)'
                      : 'var(--background)',
                    color: 'var(--primary)',
                  }}
                >
                  {isCompleted
                    ? <CheckCircle2 size={15} />
                    : <Clock3 size={15} />}

                  {isCompleted
                    ? 'Completed'
                    : `${completedCount}/10 answered`}
                </div>
              </div>

              {isFuture && (
                <p
                  className="mb-4 text-sm"
                  style={{ color: 'var(--muted)' }}
                >
                  You cannot write a journal entry for a future date.
                </p>
              )}

              {loading ? (
                <div className="flex items-center justify-center py-16">
                  <Loader2 className="animate-spin" size={26} />
                </div>
              ) : (
                <div className="space-y-6">
                  {QUESTIONS.map((question, index) => (
                    <div key={index}>
                      <label className="mb-2 flex items-start gap-3 text-sm font-medium">
                        <span
                          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs"
                          style={{
                            background: 'var(--blue-light)',
                            color: 'var(--primary)',
                          }}
                        >
                          {index + 1}
                        </span>

                        <span className="pt-1">
                          {question}
                        </span>
                      </label>

                      <textarea
                        value={answers[index] || ''}
                        onChange={event =>
                          handleAnswerChange(index, event.target.value)
                        }
                        disabled={isFuture}
                        rows={3}
                        placeholder="Take your time. Write whatever comes to mind..."
                        className="w-full resize-y rounded-xl border px-4 py-3 text-sm outline-none transition focus:ring-2 disabled:opacity-60"
                        style={{
                          background: 'var(--background)',
                          borderColor: 'var(--border)',
                          color: 'var(--text)',
                        }}
                      />
                    </div>
                  ))}
                </div>
              )}

              {message && (
                <div
                  className="mt-5 rounded-xl p-3 text-sm"
                  style={{
                    background: 'var(--blue-light)',
                    color: 'var(--primary)',
                  }}
                >
                  {message}
                </div>
              )}

              {error && (
                <div
                  className="mt-5 rounded-xl p-3 text-sm"
                  style={{
                    background: 'rgba(168,67,47,0.10)',
                    color: 'var(--terracotta)',
                  }}
                >
                  {error}
                </div>
              )}

              <div className="mt-7 flex flex-wrap items-center justify-between gap-3">
                {selectedEntry && (
                  <button
                    onClick={handleDelete}
                    className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm"
                    style={{ color: 'var(--terracotta)' }}
                  >
                    <Trash2 size={16} />
                    Delete entry
                  </button>
                )}

                <button
                  onClick={handleSave}
                  disabled={saving || loading || isFuture}
                  className="ml-auto flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-50"
                  style={{
                    background: 'var(--primary)',
                    color: '#fff',
                  }}
                >
                  {saving
                    ? <Loader2 size={17} className="animate-spin" />
                    : <Save size={17} />}

                  {saving ? 'Saving...' : 'Save journal'}
                </button>
              </div>

              <p
                className="mt-4 text-xs"
                style={{ color: 'var(--muted)' }}
              >
                You can save an incomplete entry and return to it later.
              </p>
            </section>

            {/* RIGHT COLUMN */}
            <aside className="min-w-0 space-y-5">

              {/* CALENDAR */}
              <div
                className="rounded-2xl border p-5"
                style={{
                  background: 'var(--surface)',
                  borderColor: 'var(--border)',
                }}
              >
                <div className="mb-5 flex items-center justify-between">
                  <h3 className="font-semibold">
                    Journal calendar
                  </h3>
                  <CalendarDays
                    size={19}
                    style={{ color: 'var(--primary)' }}
                  />
                </div>

                <div className="mb-4 flex items-center justify-between">
                  <button
                    onClick={() => changeMonth(-1)}
                    className="rounded-lg p-2"
                    aria-label="Previous month"
                  >
                    <ChevronLeft size={18} />
                  </button>

                  <span className="text-sm font-medium">
                    {formatMonth(calendarMonth)}
                  </span>

                  <button
                    onClick={() => changeMonth(1)}
                    disabled={
                      calendarMonth.getFullYear() === new Date().getFullYear() &&
                      calendarMonth.getMonth() === new Date().getMonth()
                    }
                    className="rounded-lg p-2 disabled:opacity-30"
                    aria-label="Next month"
                  >
                    <ChevronRight size={18} />
                  </button>
                </div>

                <div className="grid grid-cols-7 gap-1 text-center">
                  {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map(
                    (day, index) => (
                      <span
                        key={`${day}-${index}`}
                        className="py-2 text-xs"
                        style={{ color: 'var(--muted)' }}
                      >
                        {day}
                      </span>
                    )
                  )}

                  {calendarDays.map((day, index) => {
                    if (!day) {
                      return <div key={`blank-${index}`} />
                    }

                    const date = getLocalDate(
                      new Date(
                        calendarMonth.getFullYear(),
                        calendarMonth.getMonth(),
                        day
                      )
                    )

                    const entry = entryMap.get(date)
                    const isSelected = selectedDate === date
                    const isCurrentDay = today === date
                    const future = date > today

                    return (
                      <button
                        key={date}
                        onClick={() => selectDate(date)}
                        disabled={future}
                        className="relative flex aspect-square items-center justify-center rounded-lg text-xs transition disabled:cursor-not-allowed disabled:opacity-25"
                        style={{
                          background: isSelected
                            ? 'var(--primary)'
                            : entry?.completed
                              ? 'var(--blue-light)'
                              : 'transparent',
                          color: isSelected
                            ? '#fff'
                            : entry?.completed
                              ? 'var(--primary)'
                              : 'var(--text)',
                          outline:
                            isCurrentDay && !isSelected
                              ? '1px solid var(--primary)'
                              : 'none',
                        }}
                        title={
                          entry?.completed
                            ? 'Journal completed'
                            : entry
                              ? 'Journal in progress'
                              : 'No journal entry'
                        }
                      >
                        {day}

                        {entry && (
                          <span
                            className="absolute bottom-1 h-1 w-1 rounded-full"
                            style={{
                              background: isSelected
                                ? '#fff'
                                : entry.completed
                                  ? 'var(--primary)'
                                  : 'var(--caramel)',
                            }}
                          />
                        )}
                      </button>
                    )
                  })}
                </div>

                <div
                  className="mt-5 flex flex-wrap gap-4 border-t pt-4 text-xs"
                  style={{
                    borderColor: 'var(--border)',
                    color: 'var(--muted)',
                  }}
                >
                  <span className="flex items-center gap-2">
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ background: 'var(--primary)' }}
                    />
                    Completed
                  </span>

                  <span className="flex items-center gap-2">
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ background: 'var(--caramel)' }}
                    />
                    In progress
                  </span>
                </div>
              </div>

              {/* PREVIOUS ENTRIES */}
              <div
                className="rounded-2xl border p-5"
                style={{
                  background: 'var(--surface)',
                  borderColor: 'var(--border)',
                }}
              >
                <div className="mb-4 flex items-center justify-between">
                  <h3 className="font-semibold">
                    Previous entries
                  </h3>

                  <span
                    className="text-xs"
                    style={{ color: 'var(--muted)' }}
                  >
                    {previousEntries.length} entries
                  </span>
                </div>

                {previousEntries.length === 0 ? (
                  <div className="py-6 text-center">
                    <BookHeart
                      size={27}
                      className="mx-auto mb-3"
                      style={{ color: 'var(--muted)' }}
                    />

                    <p
                      className="text-sm"
                      style={{ color: 'var(--muted)' }}
                    >
                      Your previous reflections will appear here.
                    </p>
                  </div>
                ) : (
                  <div className="max-h-80 space-y-2 overflow-y-auto">
                    {previousEntries.map(entry => (
                      <button
                        key={entry._id}
                        onClick={() => selectDate(entry.date)}
                        className="flex w-full items-center justify-between gap-3 rounded-xl p-3 text-left transition"
                        style={{
                          background:
                            selectedDate === entry.date
                              ? 'var(--blue-light)'
                              : 'var(--background)',
                        }}
                      >
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium">
                            {new Date(
                              `${entry.date}T12:00:00`
                            ).toLocaleDateString('en-IN', {
                              day: 'numeric',
                              month: 'short',
                              year: 'numeric',
                            })}
                          </p>

                          <p
                            className="mt-1 text-xs"
                            style={{ color: 'var(--muted)' }}
                          >
                            {entry.completed
                              ? 'Completed'
                              : 'In progress'}
                          </p>
                        </div>

                        {entry.completed ? (
                          <CheckCircle2
                            size={17}
                            style={{ color: 'var(--primary)' }}
                          />
                        ) : (
                          <PenLine
                            size={16}
                            style={{ color: 'var(--caramel)' }}
                          />
                        )}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* JOURNAL NOTE */}
              <div
                className="rounded-2xl p-5"
                style={{ background: 'var(--blue-light)' }}
              >
                <Sparkles
                  size={20}
                  style={{ color: 'var(--primary)' }}
                />

                <p className="mt-3 font-medium">
                  A gentle reminder
                </p>

                <p
                  className="mt-2 text-sm"
                  style={{ color: 'var(--muted)' }}
                >
                  You don't need to have a perfect day to have
                  something worth writing about.
                </p>
              </div>
            </aside>
          </div>

          <footer
            className="pb-4 pt-2 text-center text-xs"
            style={{ color: 'var(--muted)' }}
          >
            Made for your little everyday moments. ♡
          </footer>
        </main>
      </div>
    </div>
  )
}

export default DailyJournal
