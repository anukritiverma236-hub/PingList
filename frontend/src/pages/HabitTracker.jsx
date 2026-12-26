
import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  Plus,
  Check,
  Flame,
  Target,
  TrendingUp,
  CalendarDays,
  Pencil,
  Trash2,
  X,
  Loader2,
  Sparkles,
  Trophy,
  Circle,
} from 'lucide-react'
import api from '../api/axios'

const COLORS = [
  '#B7CCDB',
  '#A9BFA8',
  '#D8B6A1',
  '#C5B6D8',
  '#E5C58B',
  '#D9A6A6',
]

const getLocalDate = (date = new Date()) => {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

const getDateOffset = (offset) => {
  const date = new Date()
  date.setDate(date.getDate() + offset)
  return getLocalDate(date)
}

const getLastSevenDays = () => {
  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date()
    date.setDate(date.getDate() - (6 - index))

    return {
      date: getLocalDate(date),
      day: date.toLocaleDateString('en-US', { weekday: 'short' }),
      number: date.getDate(),
      isToday: getLocalDate(date) === getLocalDate(),
    }
  })
}

const getStreak = (completedDates) => {
  const completed = new Set(completedDates || [])
  let streak = 0
  let date = new Date()

  if (!completed.has(getLocalDate(date))) {
    date.setDate(date.getDate() - 1)
  }

  while (completed.has(getLocalDate(date))) {
    streak += 1
    date.setDate(date.getDate() - 1)
  }

  return streak
}

const getBestStreak = (completedDates) => {
  const dates = [...new Set(completedDates || [])].sort()
  if (!dates.length) return 0

  let best = 1
  let current = 1

  for (let index = 1; index < dates.length; index += 1) {
    const previous = new Date(`${dates[index - 1]}T00:00:00`)
    const currentDate = new Date(`${dates[index]}T00:00:00`)
    const difference = Math.round(
      (currentDate - previous) / (1000 * 60 * 60 * 24)
    )

    if (difference === 1) {
      current += 1
      best = Math.max(best, current)
    } else if (difference > 1) {
      current = 1
    }
  }

  return best
}

function HabitTracker() {
  const navigate = useNavigate()

  const [habits, setHabits] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [editingHabit, setEditingHabit] = useState(null)
  const [selectedDate, setSelectedDate] = useState(getLocalDate())
  const [filter, setFilter] = useState('all')

  const [form, setForm] = useState({
    title: '',
    description: '',
    color: COLORS[0],
  })

  const weekDays = useMemo(() => getLastSevenDays(), [])
  const today = getLocalDate()

  useEffect(() => {
    fetchHabits()
  }, [])

  const fetchHabits = async () => {
    try {
      setLoading(true)
      setError('')
      const response = await api.get('/habits')
      setHabits(response.data)
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Could not load your habits. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  const openAddModal = () => {
    setEditingHabit(null)
    setForm({
      title: '',
      description: '',
      color: COLORS[habits.length % COLORS.length],
    })
    setShowModal(true)
  }

  const openEditModal = (habit) => {
    setEditingHabit(habit)
    setForm({
      title: habit.title,
      description: habit.description || '',
      color: habit.color || COLORS[0],
    })
    setShowModal(true)
  }

  const closeModal = () => {
    if (saving) return
    setShowModal(false)
    setEditingHabit(null)
  }

  const handleSubmit = async (event) => {
    event.preventDefault()

    if (!form.title.trim()) {
      setError('Please enter a habit name.')
      return
    }

    try {
      setSaving(true)
      setError('')

      const payload = {
        title: form.title.trim(),
        description: form.description.trim(),
        color: form.color,
      }

      if (editingHabit) {
        const response = await api.put(
          `/habits/${editingHabit._id}`,
          payload
        )

        setHabits((previous) =>
          previous.map((habit) =>
            habit._id === editingHabit._id ? response.data : habit
          )
        )
      } else {
        const response = await api.post('/habits', payload)
        setHabits((previous) => [response.data, ...previous])
      }

      setShowModal(false)
      setEditingHabit(null)
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Something went wrong. Please try again.'
      )
    } finally {
      setSaving(false)
    }
  }

  const toggleHabit = async (habit) => {
    const wasCompleted = (habit.completedDates || []).includes(selectedDate)

    setHabits((previous) =>
      previous.map((item) => {
        if (item._id !== habit._id) return item

        const dates = item.completedDates || []

        return {
          ...item,
          completedDates: wasCompleted
            ? dates.filter((date) => date !== selectedDate)
            : [...dates, selectedDate],
        }
      })
    )

    try {
      const response = await api.patch(
        `/habits/${habit._id}/complete`,
        { date: selectedDate }
      )

      setHabits((previous) =>
        previous.map((item) =>
          item._id === habit._id ? response.data : item
        )
      )
    } catch (err) {
      setHabits((previous) =>
        previous.map((item) =>
          item._id === habit._id ? habit : item
        )
      )

      setError(
        err.response?.data?.message ||
        'Could not update habit progress. Please try again.'
      )
    }
  }

  const deleteHabit = async (habit) => {
    const confirmed = window.confirm(
      `Delete "${habit.title}"? Its completion history will also be deleted.`
    )

    if (!confirmed) return

    try {
      await api.delete(`/habits/${habit._id}`)
      setHabits((previous) =>
        previous.filter((item) => item._id !== habit._id)
      )
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Could not delete this habit.'
      )
    }
  }

  const completedToday = habits.filter((habit) =>
    (habit.completedDates || []).includes(today)
  ).length

  const completedSelectedDate = habits.filter((habit) =>
    (habit.completedDates || []).includes(selectedDate)
  ).length

  const completionRate = habits.length
    ? Math.round((completedToday / habits.length) * 100)
    : 0

  const totalCheckIns = habits.reduce(
    (total, habit) => total + (habit.completedDates || []).length,
    0
  )

  const currentStreak = habits.reduce(
    (highest, habit) =>
      Math.max(highest, getStreak(habit.completedDates)),
    0
  )

  const bestStreak = habits.reduce(
    (highest, habit) =>
      Math.max(highest, getBestStreak(habit.completedDates)),
    0
  )

  const filteredHabits = habits.filter((habit) => {
    const completed = (habit.completedDates || []).includes(selectedDate)

    if (filter === 'completed') return completed
    if (filter === 'remaining') return !completed
    return true
  })

  const formatSelectedDate = () => {
    if (selectedDate === today) return 'Today'

    return new Date(`${selectedDate}T00:00:00`).toLocaleDateString(
      'en-US',
      { weekday: 'long', month: 'long', day: 'numeric' }
    )
  }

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
            className="mb-6 flex items-center gap-2 text-sm transition-opacity hover:opacity-70"
            style={{ color: 'var(--muted)' }}
          >
            <ArrowLeft size={16} />
            Back to dashboard
          </button>

          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div>
              <div
                className="mb-3 flex items-center gap-2 text-sm font-medium"
                style={{ color: 'var(--primary)' }}
              >
                <Sparkles size={16} />
                YOUR PERSONAL GROWTH SPACE
              </div>

              <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
                Habit Tracker
              </h1>

              <p
                className="mt-2 max-w-xl text-sm sm:text-base"
                style={{ color: 'var(--muted)' }}
              >
                Small actions, repeated daily, create remarkable changes.
              </p>
            </div>

            <button
              onClick={openAddModal}
              className="flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold shadow-sm transition hover:-translate-y-0.5"
              style={{
                background: 'var(--primary)',
                color: '#FFFFFF',
              }}
            >
              <Plus size={18} />
              Add a habit
            </button>
          </div>
        </div>

        {/* ERROR MESSAGE */}
        {error && (
          <div
            className="mb-5 flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-sm"
            style={{
              background: 'var(--surface)',
              borderColor: 'var(--border)',
              color: 'var(--text)',
            }}
          >
            <span>{error}</span>
            <button onClick={() => setError('')} aria-label="Dismiss error">
              <X size={17} />
            </button>
          </div>
        )}

        {/* OVERVIEW CARDS */}
        <div className="mb-7 grid grid-cols-2 gap-3 lg:grid-cols-4">
          <div
            className="rounded-2xl border p-4 sm:p-5"
            style={{
              background: 'var(--surface)',
              borderColor: 'var(--border)',
            }}
          >
            <div className="mb-4 flex items-center justify-between">
              <span className="text-xs font-medium sm:text-sm" style={{ color: 'var(--muted)' }}>
                Today's progress
              </span>
              <Target size={18} style={{ color: 'var(--primary)' }} />
            </div>
            <div className="text-2xl font-semibold sm:text-3xl">
              {completionRate}%
            </div>
            <p className="mt-1 text-xs" style={{ color: 'var(--muted)' }}>
              {completedToday} of {habits.length} habits
            </p>
          </div>

          <div
            className="rounded-2xl border p-4 sm:p-5"
            style={{
              background: 'var(--surface)',
              borderColor: 'var(--border)',
            }}
          >
            <div className="mb-4 flex items-center justify-between">
              <span className="text-xs font-medium sm:text-sm" style={{ color: 'var(--muted)' }}>
                Current streak
              </span>
              <Flame size={18} style={{ color: '#C47D4A' }} />
            </div>
            <div className="text-2xl font-semibold sm:text-3xl">
              {currentStreak}
              <span className="ml-1 text-sm font-normal" style={{ color: 'var(--muted)' }}>
                days
              </span>
            </div>
            <p className="mt-1 text-xs" style={{ color: 'var(--muted)' }}>
              Best active habit streak
            </p>
          </div>

          <div
            className="rounded-2xl border p-4 sm:p-5"
            style={{
              background: 'var(--surface)',
              borderColor: 'var(--border)',
            }}
          >
            <div className="mb-4 flex items-center justify-between">
              <span className="text-xs font-medium sm:text-sm" style={{ color: 'var(--muted)' }}>
                Best streak
              </span>
              <Trophy size={18} style={{ color: '#B58B43' }} />
            </div>
            <div className="text-2xl font-semibold sm:text-3xl">
              {bestStreak}
              <span className="ml-1 text-sm font-normal" style={{ color: 'var(--muted)' }}>
                days
              </span>
            </div>
            <p className="mt-1 text-xs" style={{ color: 'var(--muted)' }}>
              Personal record
            </p>
          </div>

          <div
            className="rounded-2xl border p-4 sm:p-5"
            style={{
              background: 'var(--surface)',
              borderColor: 'var(--border)',
            }}
          >
            <div className="mb-4 flex items-center justify-between">
              <span className="text-xs font-medium sm:text-sm" style={{ color: 'var(--muted)' }}>
                Total check-ins
              </span>
              <TrendingUp size={18} style={{ color: '#76977B' }} />
            </div>
            <div className="text-2xl font-semibold sm:text-3xl">
              {totalCheckIns}
            </div>
            <p className="mt-1 text-xs" style={{ color: 'var(--muted)' }}>
              Completed habit days
            </p>
          </div>
        </div>

        {/* WEEKLY TRACKER */}
        <section
          className="mb-7 rounded-2xl border p-5 sm:p-6"
          style={{
            background: 'var(--surface)',
            borderColor: 'var(--border)',
          }}
        >
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold">Your week</h2>
              <p className="mt-1 text-xs" style={{ color: 'var(--muted)' }}>
                Select a day to view your habit progress.
              </p>
            </div>
            <CalendarDays size={20} style={{ color: 'var(--primary)' }} />
          </div>

          <div className="grid grid-cols-7 gap-2">
            {weekDays.map((day) => {
              const selected = selectedDate === day.date
              const completedCount = habits.filter((habit) =>
                (habit.completedDates || []).includes(day.date)
              ).length

              return (
                <button
                  key={day.date}
                  onClick={() => setSelectedDate(day.date)}
                  className="flex flex-col items-center rounded-xl py-3 transition"
                  style={{
                    background: selected
                      ? 'var(--blue-light)'
                      : 'transparent',
                    border: selected
                      ? '1px solid var(--primary)'
                      : '1px solid var(--border)',
                  }}
                >
                  <span
                    className="text-xs"
                    style={{ color: 'var(--muted)' }}
                  >
                    {day.day}
                  </span>
                  <span className="my-2 text-lg font-semibold">
                    {day.number}
                  </span>
                  <span
                    className="h-1.5 w-1.5 rounded-full"
                    style={{
                      background: completedCount
                        ? 'var(--primary)'
                        : 'var(--border)',
                    }}
                  />
                </button>
              )
            })}
          </div>
        </section>

        {/* HABITS SECTION */}
        <section
          className="rounded-2xl border p-5 sm:p-6"
          style={{
            background: 'var(--surface)',
            borderColor: 'var(--border)',
          }}
        >
          <div className="mb-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-lg font-semibold">Your habits</h2>
              <p className="mt-1 text-xs" style={{ color: 'var(--muted)' }}>
                {formatSelectedDate()} · {completedSelectedDate} of {habits.length} completed
              </p>
            </div>

            <div
              className="flex gap-1 rounded-xl p-1"
              style={{ background: 'var(--background)' }}
            >
              {[
                { value: 'all', label: 'All' },
                { value: 'completed', label: 'Done' },
                { value: 'remaining', label: 'Remaining' },
              ].map((item) => (
                <button
                  key={item.value}
                  onClick={() => setFilter(item.value)}
                  className="rounded-lg px-3 py-2 text-xs font-medium transition"
                  style={{
                    background:
                      filter === item.value
                        ? 'var(--surface)'
                        : 'transparent',
                    color:
                      filter === item.value
                        ? 'var(--text)'
                        : 'var(--muted)',
                    boxShadow:
                      filter === item.value
                        ? '0 1px 3px rgba(0,0,0,0.07)'
                        : 'none',
                  }}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          {loading ? (
            <div className="flex items-center justify-center gap-3 py-16 text-sm" style={{ color: 'var(--muted)' }}>
              <Loader2 size={20} className="animate-spin" />
              Loading your habits...
            </div>
          ) : habits.length === 0 ? (
            <div className="py-14 text-center">
              <div
                className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl"
                style={{ background: 'var(--blue-light)' }}
              >
                <Target size={28} style={{ color: 'var(--primary)' }} />
              </div>
              <h3 className="text-lg font-semibold">Start with one small habit</h3>
              <p className="mx-auto mt-2 max-w-sm text-sm" style={{ color: 'var(--muted)' }}>
                Build consistency one day at a time. Add your first habit to get started.
              </p>
              <button
                onClick={openAddModal}
                className="mt-5 rounded-xl px-5 py-3 text-sm font-semibold"
                style={{ background: 'var(--primary)', color: '#FFFFFF' }}
              >
                <Plus size={16} className="mr-2 inline" />
                Create your first habit
              </button>
            </div>
          ) : filteredHabits.length === 0 ? (
            <div className="py-12 text-center">
              <Circle size={25} className="mx-auto mb-3" style={{ color: 'var(--muted)' }} />
              <p className="text-sm" style={{ color: 'var(--muted)' }}>
                No habits in this category for {formatSelectedDate().toLowerCase()}.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredHabits.map((habit) => {
                const completed = (habit.completedDates || []).includes(selectedDate)
                const streak = getStreak(habit.completedDates)
                const best = getBestStreak(habit.completedDates)

                return (
                  <div
                    key={habit._id}
                    className="group flex items-center gap-3 rounded-xl border p-4 transition hover:shadow-sm sm:gap-4"
                    style={{
                      background: 'var(--surface)',
                      borderColor: completed
                        ? 'var(--primary)'
                        : 'var(--border)',
                    }}
                  >
                    <button
                      onClick={() => toggleHabit(habit)}
                      aria-label={completed ? 'Mark habit incomplete' : 'Complete habit'}
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition hover:scale-105"
                      style={{
                        background: completed
                          ? 'var(--primary)'
                          : 'transparent',
                        border: completed
                          ? '1px solid var(--primary)'
                          : '2px solid var(--border)',
                        color: '#FFFFFF',
                      }}
                    >
                      {completed ? <Check size={18} /> : null}
                    </button>

                    <div
                      className="h-10 w-1 shrink-0 rounded-full"
                      style={{ background: habit.color || COLORS[0] }}
                    />

                    <div className="min-w-0 flex-1">
                      <h3
                        className="truncate text-sm font-semibold"
                        style={{
                          color: 'var(--text)',
                          textDecoration: completed ? 'line-through' : 'none',
                          opacity: completed ? 0.65 : 1,
                        }}
                      >
                        {habit.title}
                      </h3>
                      {habit.description && (
                        <p className="mt-1 truncate text-xs" style={{ color: 'var(--muted)' }}>
                          {habit.description}
                        </p>
                      )}
                      <div className="mt-2 flex flex-wrap items-center gap-3 text-xs" style={{ color: 'var(--muted)' }}>
                        <span className="flex items-center gap-1">
                          <Flame size={13} style={{ color: '#C47D4A' }} />
                          {streak} day streak
                        </span>
                        <span className="flex items-center gap-1">
                          <Trophy size={13} />
                          Best: {best}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 opacity-100 transition sm:opacity-0 sm:group-hover:opacity-100">
                      <button
                        onClick={() => openEditModal(habit)}
                        aria-label="Edit habit"
                        className="rounded-lg p-2 transition hover:bg-black/5"
                        style={{ color: 'var(--muted)' }}
                      >
                        <Pencil size={16} />
                      </button>
                      <button
                        onClick={() => deleteHabit(habit)}
                        aria-label="Delete habit"
                        className="rounded-lg p-2 transition hover:bg-red-50"
                        style={{ color: 'var(--muted)' }}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
          )}

          {habits.length > 0 && (
            <button
              onClick={openAddModal}
              className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl border border-dashed py-3 text-sm font-medium transition hover:bg-black/[0.02]"
              style={{
                borderColor: 'var(--border)',
                color: 'var(--primary)',
              }}
            >
              <Plus size={17} />
              Add another habit
            </button>
          )}
        </section>

        {/* MOTIVATION */}
        <div
          className="mt-7 flex flex-col gap-3 rounded-2xl p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6"
          style={{ background: 'var(--blue-light)' }}
        >
          <div>
            <p className="text-sm font-semibold" style={{ color: 'var(--text)' }}>
              Progress over perfection.
            </p>
            <p className="mt-1 text-sm" style={{ color: 'var(--muted)' }}>
              You don't have to do everything today. Just keep showing up.
            </p>
          </div>
          <Sparkles size={24} style={{ color: 'var(--primary)' }} />
        </div>
      </div>

      {/* ADD / EDIT MODAL */}
      {showModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto p-4"
          style={{ background: 'rgba(35, 30, 25, 0.48)' }}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeModal()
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
                  {editingHabit ? 'Edit habit' : 'Create a habit'}
                </h2>
                <p className="mt-1 text-sm" style={{ color: 'var(--muted)' }}>
                  Make a little progress every day.
                </p>
              </div>
              <button
                onClick={closeModal}
                disabled={saving}
                className="rounded-lg p-2 transition hover:bg-black/5"
                style={{ color: 'var(--muted)' }}
              >
                <X size={19} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="mb-2 block text-sm font-medium">
                  Habit name
                </label>
                <input
                  autoFocus
                  type="text"
                  maxLength={100}
                  placeholder="e.g. Read for 20 minutes"
                  value={form.title}
                  onChange={(event) =>
                    setForm({ ...form, title: event.target.value })
                  }
                  className="w-full rounded-xl border px-4 py-3 text-sm outline-none transition focus:ring-2"
                  style={{
                    background: 'var(--background)',
                    borderColor: 'var(--border)',
                    color: 'var(--text)',
                  }}
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium">
                  Description <span style={{ color: 'var(--muted)' }}>(optional)</span>
                </label>
                <textarea
                  rows={3}
                  maxLength={250}
                  placeholder="A little note about this habit..."
                  value={form.description}
                  onChange={(event) =>
                    setForm({ ...form, description: event.target.value })
                  }
                  className="w-full resize-none rounded-xl border px-4 py-3 text-sm outline-none transition focus:ring-2"
                  style={{
                    background: 'var(--background)',
                    borderColor: 'var(--border)',
                    color: 'var(--text)',
                  }}
                />
              </div>

              <div>
                <label className="mb-3 block text-sm font-medium">
                  Choose a colour
                </label>
                <div className="flex flex-wrap gap-3">
                  {COLORS.map((color) => (
                    <button
                      key={color}
                      type="button"
                      onClick={() => setForm({ ...form, color })}
                      aria-label={`Select ${color}`}
                      className="flex h-9 w-9 items-center justify-center rounded-full transition hover:scale-110"
                      style={{
                        background: color,
                        outline:
                          form.color === color
                            ? '2px solid var(--primary)'
                            : 'none',
                        outlineOffset: '3px',
                      }}
                    >
                      {form.color === color && (
                        <Check size={16} color="#49352C" />
                      )}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={saving}
                  className="flex-1 rounded-xl border px-4 py-3 text-sm font-semibold transition hover:bg-black/5"
                  style={{
                    borderColor: 'var(--border)',
                    color: 'var(--text)',
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold transition hover:opacity-90 disabled:opacity-60"
                  style={{
                    background: 'var(--primary)',
                    color: '#FFFFFF',
                  }}
                >
                  {saving && <Loader2 size={16} className="animate-spin" />}
                  {editingHabit ? 'Save changes' : 'Create habit'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default HabitTracker
