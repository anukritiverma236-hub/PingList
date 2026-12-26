
import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Plus,
  CheckCircle2,
  Circle,
  CalendarDays,
  Flame,
  TrendingUp,
  Trash2,
  Pencil,
  X,
  ArrowLeft,
  Loader2,
  Sparkles,
  Repeat2,
  ChevronDown,
} from 'lucide-react'
import api from '../api/axios'

const DAYS = [
  { label: 'Sun', value: 0 },
  { label: 'Mon', value: 1 },
  { label: 'Tue', value: 2 },
  { label: 'Wed', value: 3 },
  { label: 'Thu', value: 4 },
  { label: 'Fri', value: 5 },
  { label: 'Sat', value: 6 },
]

const getLocalDate = date => {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

const formatDate = date => {
  return date.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  })
}

const getLastDays = count => {
  const dates = []

  for (let i = count - 1; i >= 0; i--) {
    const date = new Date()
    date.setDate(date.getDate() - i)
    dates.push(date)
  }

  return dates
}

function Routines() {
  const navigate = useNavigate()

  const [routines, setRoutines] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const [activeTab, setActiveTab] = useState('All')
  const [graphPeriod, setGraphPeriod] = useState('Weekly')

  const [showModal, setShowModal] = useState(false)
  const [editingRoutine, setEditingRoutine] = useState(null)

  const [title, setTitle] = useState('')
  const [frequency, setFrequency] = useState('daily')
  const [daysOfWeek, setDaysOfWeek] = useState([])

  const today = getLocalDate(new Date())
  const todayName = formatDate(new Date())

  // Fetch routines
  useEffect(() => {
    const fetchRoutines = async () => {
      try {
        const response = await api.get('/routines')
        setRoutines(Array.isArray(response.data) ? response.data : [])
      } catch (err) {
        console.error('Failed to fetch routines:', err)
        setError(
          err.response?.data?.message || 'Unable to load your routines.'
        )
      } finally {
        setLoading(false)
      }
    }

    fetchRoutines()
  }, [])

  // Check whether a routine is scheduled for a particular date
  const isScheduled = (routine, date) => {
    if (routine.frequency === 'daily') return true
    return routine.daysOfWeek?.includes(date.getDay()) || false
  }

  // Today's routines
  const todaysRoutines = useMemo(() => {
    return routines.filter(routine => isScheduled(routine, new Date()))
  }, [routines])

  const completedToday = todaysRoutines.filter(routine =>
    routine.completedDates?.includes(today)
  ).length

  const pendingToday = todaysRoutines.length - completedToday

  const todayProgress = todaysRoutines.length
    ? Math.round((completedToday / todaysRoutines.length) * 100)
    : 0

  // Routine list filters
  const filteredRoutines = routines.filter(routine => {
    if (activeTab === 'Daily') return routine.frequency === 'daily'
    if (activeTab === 'Weekly') return routine.frequency === 'weekly'
    return true
  })

  // Add or edit routine modal
  const openAddModal = () => {
    setEditingRoutine(null)
    setTitle('')
    setFrequency('daily')
    setDaysOfWeek([])
    setError('')
    setShowModal(true)
  }

  const openEditModal = routine => {
    setEditingRoutine(routine)
    setTitle(routine.title)
    setFrequency(routine.frequency)
    setDaysOfWeek(routine.daysOfWeek || [])
    setError('')
    setShowModal(true)
  }

  const closeModal = () => {
    setShowModal(false)
    setEditingRoutine(null)
    setTitle('')
    setDaysOfWeek([])
  }

  const toggleDay = day => {
    setDaysOfWeek(previous =>
      previous.includes(day)
        ? previous.filter(value => value !== day)
        : [...previous, day].sort()
    )
  }

  // Save routine
  const saveRoutine = async event => {
    event.preventDefault()

    const cleanTitle = title.trim()

    if (!cleanTitle) return

    if (frequency === 'weekly' && daysOfWeek.length === 0) {
      setError('Please choose at least one day.')
      return
    }

    try {
      setSaving(true)
      setError('')

      const payload = {
        title: cleanTitle,
        frequency,
        daysOfWeek: frequency === 'weekly' ? daysOfWeek : [],
      }

      if (editingRoutine) {
        const response = await api.put(
          `/routines/${editingRoutine._id}`,
          payload
        )

        setRoutines(previous =>
          previous.map(routine =>
            routine._id === editingRoutine._id
              ? response.data
              : routine
          )
        )
      } else {
        const response = await api.post('/routines', payload)
        setRoutines(previous => [response.data, ...previous])
      }

      closeModal()
    } catch (err) {
      console.error('Failed to save routine:', err)
      setError(
        err.response?.data?.message || 'Unable to save this routine.'
      )
    } finally {
      setSaving(false)
    }
  }

  // Complete or undo a routine
  const toggleRoutine = async routine => {
    try {
      setError('')

      const response = await api.patch(
        `/routines/${routine._id}/complete`,
        { date: today }
      )

      setRoutines(previous =>
        previous.map(item =>
          item._id === routine._id ? response.data : item
        )
      )
    } catch (err) {
      console.error('Failed to update routine:', err)
      setError(
        err.response?.data?.message || 'Unable to update routine progress.'
      )
    }
  }

  // Delete routine
  const deleteRoutine = async id => {
    try {
      setError('')

      await api.delete(`/routines/${id}`)

      setRoutines(previous =>
        previous.filter(routine => routine._id !== id)
      )
    } catch (err) {
      console.error('Failed to delete routine:', err)
      setError(
        err.response?.data?.message || 'Unable to delete this routine.'
      )
    }
  }

  // Graph data
  const graphDates = useMemo(
    () => getLastDays(graphPeriod === 'Weekly' ? 7 : 30),
    [graphPeriod]
  )

  const graphData = graphDates.map(date => {
    const dateKey = getLocalDate(date)

    const scheduled = routines.filter(routine =>
      isScheduled(routine, date)
    )

    const completed = scheduled.filter(routine =>
      routine.completedDates?.includes(dateKey)
    ).length

    return {
      date,
      label: graphPeriod === 'Weekly'
        ? date.toLocaleDateString('en-US', { weekday: 'short' })
        : date.getDate(),
      percentage: scheduled.length
        ? Math.round((completed / scheduled.length) * 100)
        : 0,
    }
  })

  const averageProgress = graphData.length
    ? Math.round(
        graphData.reduce((sum, item) => sum + item.percentage, 0) /
        graphData.length
      )
    : 0

  // Current streak: consecutive days with at least one completed routine
  const currentStreak = (() => {
    let streak = 0

    for (let i = 0; i < 365; i++) {
      const date = new Date()
      date.setDate(date.getDate() - i)

      const dateKey = getLocalDate(date)

      const completed = routines.some(routine =>
        isScheduled(routine, date) &&
        routine.completedDates?.includes(dateKey)
      )

      if (completed) {
        streak++
      } else {
        break
      }
    }

    return streak
  })()

  // SVG line graph coordinates
  const graphPoints = graphData.map((item, index) => {
    const x = graphData.length === 1
      ? 320
      : 40 + (index / (graphData.length - 1)) * 560

    const y = 175 - (item.percentage / 100) * 145

    return { x, y, ...item }
  })

  const linePath = graphPoints
    .map((point, index) =>
      `${index === 0 ? 'M' : 'L'} ${point.x} ${point.y}`
    )
    .join(' ')

  const areaPath = graphPoints.length
    ? `${linePath} L ${graphPoints[graphPoints.length - 1].x} 185 L ${graphPoints[0].x} 185 Z`
    : ''

  return (
    <div
      className="min-h-screen p-3 sm:p-5 lg:p-8"
      style={{ background: 'var(--background)', color: 'var(--text)' }}
    >
      <div className="mx-auto max-w-6xl">

        {/* HEADER */}
        <header className="flex items-center justify-between gap-3 mb-8">
          <button
            onClick={() => navigate('/dashboard')}
            className="flex items-center gap-2 text-sm font-semibold"
            style={{ color: 'var(--muted)' }}
          >
            <ArrowLeft size={17} />
            Back to workspace
          </button>

          <div className="flex items-center gap-2 text-sm font-semibold">
            <Repeat2 size={19} style={{ color: 'var(--primary)' }} />
            PingList
          </div>
        </header>

        {/* INTRO */}
        <section
          className="rounded-[28px] p-6 sm:p-9 mb-6 relative overflow-hidden"
          style={{ background: 'var(--sidebar)' }}
        >
          <div
            className="absolute -right-12 -top-16 w-64 h-64 rounded-full opacity-30"
            style={{ background: 'var(--sage)' }}
          />

          <div className="relative z-10 max-w-2xl">
            <p
              className="text-xs font-bold uppercase tracking-[0.18em] mb-3"
              style={{ color: 'var(--primary)' }}
            >
              LITTLE HABITS, BIG CHANGES
            </p>

            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight mb-3">
              My Routines.
            </h1>

            <p
              className="text-sm sm:text-base leading-relaxed max-w-lg"
              style={{ color: 'var(--muted)' }}
            >
              Build little rituals that make your days better.
              Create your own routines, stay consistent and celebrate
              every bit of progress.
            </p>

            <button
              onClick={openAddModal}
              className="mt-6 flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold"
              style={{ background: 'var(--primary)', color: '#fff' }}
            >
              <Plus size={17} />
              Add a routine
            </button>
          </div>

          <div
            className="hidden sm:flex absolute right-12 bottom-8 w-24 h-24 rounded-full items-center justify-center"
            style={{ background: 'var(--blue-light)', color: 'var(--primary)' }}
          >
            <Repeat2 size={43} strokeWidth={1.5} />
          </div>
        </section>

        {/* STATS */}
        <section className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
          {[
            {
              label: "Today's routines",
              value: todaysRoutines.length,
              icon: CalendarDays,
            },
            {
              label: 'Completed today',
              value: completedToday,
              icon: CheckCircle2,
            },
            {
              label: 'Still to do',
              value: pendingToday,
              icon: Circle,
            },
            {
              label: 'Current streak',
              value: `${currentStreak} days`,
              icon: Flame,
            },
          ].map(stat => {
            const Icon = stat.icon

            return (
              <div
                key={stat.label}
                className="rounded-2xl p-4 border"
                style={{
                  background: 'var(--surface)',
                  borderColor: 'var(--border)',
                }}
              >
                <div className="flex items-center justify-between mb-3">
                  <p className="text-xs" style={{ color: 'var(--muted)' }}>
                    {stat.label}
                  </p>
                  <Icon size={17} style={{ color: 'var(--primary)' }} />
                </div>
                <p className="text-2xl sm:text-3xl font-bold tabular-nums">
                  {stat.value}
                </p>
              </div>
            )
          })}
        </section>

        {/* TODAY'S PROGRESS */}
        <section
          className="rounded-2xl p-5 sm:p-6 border mb-6"
          style={{
            background: 'var(--surface)',
            borderColor: 'var(--border)',
          }}
        >
          <div className="flex items-center justify-between gap-3 mb-3">
            <div>
              <h2 className="font-bold">Today's progress</h2>
              <p className="text-xs mt-1" style={{ color: 'var(--muted)' }}>
                {todayName}
              </p>
            </div>

            <span
              className="text-xl font-bold"
              style={{ color: 'var(--primary)' }}
            >
              {todayProgress}%
            </span>
          </div>

          <div
            className="h-2.5 rounded-full overflow-hidden"
            style={{ background: 'var(--border)' }}
          >
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{
                width: `${todayProgress}%`,
                background: 'var(--primary)',
              }}
            />
          </div>

          <p className="text-xs mt-3" style={{ color: 'var(--muted)' }}>
            {completedToday} of {todaysRoutines.length} routines completed.
            {todaysRoutines.length > 0 && completedToday === todaysRoutines.length
              ? ' Lovely work! ✨'
              : ''}
          </p>
        </section>

        {/* ANALYTICS */}
        <section
          className="rounded-2xl p-5 sm:p-7 border mb-6"
          style={{
            background: 'var(--surface)',
            borderColor: 'var(--border)',
          }}
        >
          <div className="flex flex-wrap justify-between items-center gap-3 mb-5">
            <div>
              <div className="flex items-center gap-2">
                <TrendingUp size={19} style={{ color: 'var(--primary)' }} />
                <h2 className="text-lg font-bold">Your consistency</h2>
              </div>
              <p className="text-xs mt-1" style={{ color: 'var(--muted)' }}>
                Watch your progress grow over time.
              </p>
            </div>

            <div
              className="flex gap-1 rounded-xl p-1"
              style={{ background: 'var(--sidebar)' }}
            >
              {['Weekly', 'Monthly'].map(period => (
                <button
                  key={period}
                  onClick={() => setGraphPeriod(period)}
                  className="px-3 py-2 rounded-lg text-xs font-semibold"
                  style={{
                    background: graphPeriod === period
                      ? 'var(--primary)'
                      : 'transparent',
                    color: graphPeriod === period ? '#fff' : 'var(--muted)',
                  }}
                >
                  {period}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-end justify-between gap-3 mb-3">
            <div>
              <p className="text-3xl font-bold tabular-nums">
                {averageProgress}%
              </p>
              <p className="text-xs mt-1" style={{ color: 'var(--muted)' }}>
                Average completion
              </p>
            </div>
            <p className="text-xs" style={{ color: 'var(--muted)' }}>
              {graphPeriod === 'Weekly' ? 'Last 7 days' : 'Last 30 days'}
            </p>
          </div>

          {routines.length === 0 ? (
            <div
              className="rounded-xl p-8 text-center"
              style={{ background: 'var(--sidebar)' }}
            >
              <TrendingUp
                size={28}
                className="mx-auto mb-3"
                style={{ color: 'var(--primary)' }}
              />
              <p className="text-sm font-semibold">
                Your progress will appear here.
              </p>
              <p className="text-xs mt-1" style={{ color: 'var(--muted)' }}>
                Add routines and start checking them off!
              </p>
            </div>
          ) : (
            <div className="w-full overflow-hidden">
              <svg
                viewBox="0 0 640 220"
                className="w-full"
                role="img"
                aria-label={`${graphPeriod} routine completion graph`}
              >
                {[0, 25, 50, 75, 100].map(value => {
                  const y = 175 - (value / 100) * 145

                  return (
                    <g key={value}>
                      <line
                        x1="40"
                        y1={y}
                        x2="600"
                        y2={y}
                        stroke="var(--border)"
                        strokeDasharray="4 5"
                        strokeWidth="1"
                      />
                      <text
                        x="28"
                        y={y + 4}
                        textAnchor="end"
                        fontSize="10"
                        fill="var(--muted)"
                      >
                        {value}
                      </text>
                    </g>
                  )
                })}

                {areaPath && (
                  <path
                    d={areaPath}
                    fill="var(--blue-light)"
                    opacity="0.7"
                  />
                )}

                {linePath && (
                  <path
                    d={linePath}
                    fill="none"
                    stroke="var(--primary)"
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                )}

                {graphPoints.map((point, index) => (
                  <g key={index}>
                    <circle
                      cx={point.x}
                      cy={point.y}
                      r="4"
                      fill="var(--primary)"
                      stroke="var(--surface)"
                      strokeWidth="2"
                    />
                    {(graphPeriod === 'Weekly' || index % 5 === 0 || index === graphPoints.length - 1) && (
                      <text
                        x={point.x}
                        y="207"
                        textAnchor="middle"
                        fontSize="10"
                        fill="var(--muted)"
                      >
                        {point.label}
                      </text>
                    )}
                  </g>
                ))}
              </svg>
              <p className="text-[10px] text-center mt-1" style={{ color: 'var(--muted)' }}>
                Completion percentage of routines scheduled each day
              </p>
            </div>
          )}
        </section>

        {/* ROUTINE LIST */}
        <section
          className="rounded-2xl p-5 sm:p-7 border"
          style={{
            background: 'var(--surface)',
            borderColor: 'var(--border)',
          }}
        >
          <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
            <div>
              <h2 className="text-lg font-bold">Your routines</h2>
              <p className="text-xs mt-1" style={{ color: 'var(--muted)' }}>
                Make consistency part of your everyday life.
              </p>
            </div>

            <button
              onClick={openAddModal}
              className="flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold"
              style={{ background: 'var(--primary)', color: '#fff' }}
            >
              <Plus size={15} />
              Add routine
            </button>
          </div>

          <div className="flex flex-wrap gap-2 mb-5">
            {['All', 'Daily', 'Weekly'].map(tab => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className="px-4 py-2 rounded-lg text-xs font-semibold"
                style={{
                  background: activeTab === tab
                    ? 'var(--primary)'
                    : 'var(--sidebar)',
                  color: activeTab === tab ? '#fff' : 'var(--muted)',
                }}
              >
                {tab}
              </button>
            ))}
          </div>

          {error && !showModal && (
            <div
              className="rounded-xl p-3 mb-4 text-sm"
              style={{
                background: 'var(--sidebar)',
                color: 'var(--terracotta)',
              }}
            >
              {error}
            </div>
          )}

          {loading ? (
            <div className="py-12 text-center">
              <Loader2
                size={25}
                className="animate-spin mx-auto mb-3"
                style={{ color: 'var(--primary)' }}
              />
              <p className="text-sm" style={{ color: 'var(--muted)' }}>
                Loading your routines...
              </p>
            </div>
          ) : filteredRoutines.length === 0 ? (
            <div
              className="text-center py-14 rounded-2xl"
              style={{ background: 'var(--sidebar)' }}
            >
              <div
                className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-4"
                style={{
                  background: 'var(--blue-light)',
                  color: 'var(--primary)',
                }}
              >
                <Sparkles size={26} />
              </div>

              <h3 className="font-bold mb-2">
                {routines.length === 0
                  ? 'Your daily and weekly rhytm, elevated.'
                  : `No ${activeTab.toLowerCase()} routines yet.`}
              </h3>

              <p className="text-sm mb-5" style={{ color: 'var(--muted)' }}>
                Create routines that make your days a little better.
              </p>

              <button
                onClick={openAddModal}
                className="inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold"
                style={{ background: 'var(--primary)', color: '#fff' }}
              >
                <Plus size={15} />
                Create your first routine
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredRoutines.map(routine => {
                const scheduledToday = isScheduled(routine, new Date())
                const completed = routine.completedDates?.includes(today)

                return (
                  <div
                    key={routine._id}
                    className="flex items-center gap-3 rounded-xl border p-4"
                    style={{
                      background: 'var(--surface)',
                      borderColor: 'var(--border)',
                    }}
                  >
                    <button
                      type="button"
                      disabled={!scheduledToday}
                      onClick={() => toggleRoutine(routine)}
                      aria-label={completed ? 'Undo completion' : 'Complete routine'}
                      className="shrink-0 disabled:opacity-30"
                    >
                      {completed ? (
                        <CheckCircle2
                          size={22}
                          style={{ color: 'var(--primary)' }}
                        />
                      ) : (
                        <Circle
                          size={22}
                          style={{ color: 'var(--muted)' }}
                        />
                      )}
                    </button>

                    <div className="flex-1 min-w-0">
                      <p
                        className={`text-sm font-semibold break-words ${
                          completed ? 'line-through opacity-50' : ''
                        }`}
                      >
                        {routine.title}
                      </p>

                      <div
                        className="flex flex-wrap items-center gap-2 mt-1 text-[11px]"
                        style={{ color: 'var(--muted)' }}
                      >
                        <span className="capitalize">
                          {routine.frequency}
                        </span>

                        {routine.frequency === 'weekly' && (
                          <>
                            <span>·</span>
                            <span>
                              {routine.daysOfWeek
                                ?.sort((a, b) => a - b)
                                .map(day => DAYS[day]?.label)
                                .filter(Boolean)
                                .join(', ')}
                            </span>
                          </>
                        )}

                        {!scheduledToday && (
                          <>
                            <span>·</span>
                            <span>Not scheduled today</span>
                          </>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => openEditModal(routine)}
                        aria-label="Edit routine"
                        className="p-2 rounded-lg"
                        style={{ color: 'var(--muted)' }}
                      >
                        <Pencil size={16} />
                      </button>

                      <button
                        type="button"
                        onClick={() => deleteRoutine(routine._id)}
                        aria-label="Delete routine"
                        className="p-2 rounded-lg"
                        style={{ color: 'var(--terracotta)' }}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </section>

        {/* FOOTER */}
        <footer
          className="flex justify-center items-center gap-2 py-8 text-xs"
          style={{ color: 'var(--muted)' }}
        >
          <Sparkles size={14} />
          Small steps. Lovely habits. Big progress.
        </footer>
      </div>

      {/* ADD / EDIT MODAL */}
      {showModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: 'rgba(35, 30, 26, 0.48)' }}
          onMouseDown={event => {
            if (event.target === event.currentTarget) closeModal()
          }}
        >
          <div
            className="w-full max-w-md rounded-3xl p-6 sm:p-7 shadow-2xl max-h-[90vh] overflow-y-auto"
            style={{
              background: 'var(--surface)',
              color: 'var(--text)',
            }}
          >
            <div className="flex items-center justify-between mb-6">
              <div>
                <p
                  className="text-[10px] font-bold uppercase tracking-[0.16em] mb-2"
                  style={{ color: 'var(--primary)' }}
                >
                  MAKE IT A HABIT
                </p>
                <h2 className="text-xl font-bold">
                  {editingRoutine ? 'Edit your routine' : 'A new routine'}
                </h2>
              </div>

              <button
                onClick={closeModal}
                className="p-2 rounded-xl"
                style={{ background: 'var(--sidebar)', color: 'var(--muted)' }}
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={saveRoutine}>
              <label className="block text-xs font-semibold mb-2">
                What would you like to do?
              </label>

              <input
                autoFocus
                type="text"
                value={title}
                onChange={event => setTitle(event.target.value)}
                placeholder="e.g. Read for 20 minutes..."
                maxLength={150}
                className="w-full rounded-xl border px-4 py-3 text-sm outline-none mb-5"
                style={{
                  background: 'var(--background)',
                  borderColor: 'var(--border)',
                  color: 'var(--text)',
                }}
              />

              <label className="block text-xs font-semibold mb-2">
                How often?
              </label>

              <div className="grid grid-cols-2 gap-2 mb-5">
                {[
                  { value: 'daily', label: 'Every day', description: 'A daily ritual' },
                  { value: 'weekly', label: 'Weekly', description: 'Choose your days' },
                ].map(option => (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => setFrequency(option.value)}
                    className="rounded-xl border p-3 text-left transition"
                    style={{
                      background: frequency === option.value
                        ? 'var(--blue-light)'
                        : 'var(--surface)',
                      borderColor: frequency === option.value
                        ? 'var(--primary)'
                        : 'var(--border)',
                    }}
                  >
                    <p className="text-sm font-semibold">{option.label}</p>
                    <p className="text-[11px] mt-1" style={{ color: 'var(--muted)' }}>
                      {option.description}
                    </p>
                  </button>
                ))}
              </div>

              {frequency === 'weekly' && (
                <div className="mb-5">
                  <label className="block text-xs font-semibold mb-3">
                    Which days?
                  </label>

                  <div className="grid grid-cols-7 gap-1.5">
                    {DAYS.map(day => (
                      <button
                        key={day.value}
                        type="button"
                        onClick={() => toggleDay(day.value)}
                        className="rounded-xl py-3 text-[11px] font-semibold"
                        style={{
                          background: daysOfWeek.includes(day.value)
                            ? 'var(--primary)'
                            : 'var(--sidebar)',
                          color: daysOfWeek.includes(day.value)
                            ? '#fff'
                            : 'var(--muted)',
                        }}
                      >
                        {day.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {error && (
                <div
                  className="rounded-xl p-3 mb-4 text-xs"
                  style={{
                    background: 'var(--sidebar)',
                    color: 'var(--terracotta)',
                  }}
                >
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={!title.trim() || saving}
                className="w-full rounded-xl py-3 flex items-center justify-center gap-2 text-sm font-semibold disabled:opacity-40"
                style={{ background: 'var(--primary)', color: '#fff' }}
              >
                {saving ? (
                  <Loader2 size={17} className="animate-spin" />
                ) : (
                  <Plus size={17} />
                )}
                {editingRoutine ? 'Save changes' : 'Create routine'}
              </button>

              <p
                className="text-[11px] text-center mt-4"
                style={{ color: 'var(--muted)' }}
              >
                You can always edit your routines later.
              </p>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default Routines
