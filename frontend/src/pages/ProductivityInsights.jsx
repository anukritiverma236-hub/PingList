
import { useEffect, useState } from 'react'
import {
  ArrowLeft,
  BarChart3,
  Brain,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Flame,
  ListTodo,
  RefreshCw,
  Sparkles,
  Target,
  TrendingUp,
  AlertCircle,
  Repeat,
  Loader2,
} from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import api from '../api/axios'

function ProductivityInsights() {
  const navigate = useNavigate()

  const [period, setPeriod] = useState('week')
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const fetchInsights = async () => {
    try {
      setLoading(true)
      setError('')

      const response = await api.get(
        `/insights?period=${period}`
      )

      setData(response.data)
    } catch (err) {
      console.error('Insights error:', err)

      setError(
        err.response?.data?.message ||
        'Could not load productivity insights.'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchInsights()
  }, [period])

  const summary = data?.summary

  const formatHours = (minutes = 0) => {
    const hours = Math.floor(minutes / 60)
    const mins = minutes % 60

    if (hours === 0) return `${mins}m`
    return `${hours}h ${mins}m`
  }

  const statCards = summary ? [
    {
      label: 'Tasks completed',
      value: summary.tasksCompleted,
      detail: `${summary.pendingTasks} still pending`,
      icon: CheckCircle2,
      color: 'var(--primary)',
    },
    {
      label: 'Focus time',
      value: formatHours(summary.totalFocusMinutes),
      detail: `${summary.totalFocusSessions} focus sessions`,
      icon: Brain,
      color: 'var(--caramel)',
    },
    {
      label: 'Habit consistency',
      value: `${summary.habitRate}%`,
      detail: `${summary.habitCheckIns} check-ins`,
      icon: Flame,
      color: 'var(--ochre)',
    },
    {
      label: 'Routine consistency',
      value: `${summary.routineRate}%`,
      detail: `${summary.routineCheckIns} completions`,
      icon: Repeat,
      color: 'var(--primary)',
    },
  ] : []

  const maxActivity = Math.max(
    1,
    ...(data?.dailyActivity || []).map(
      day => day.activity
    )
  )

  const maxFocus = Math.max(
    1,
    ...(data?.dailyActivity || []).map(
      day => day.focusMinutes
    )
  )

  const score = summary?.productivityScore || 0

  const scoreMessage = score >= 80
    ? 'Fantastic consistency. Keep it going!'
    : score >= 60
      ? 'You are building some great momentum.'
      : score >= 40
        ? 'You are making progress. Keep showing up.'
        : 'A fresh start is always possible.'

  return (
    <div
      className="min-h-screen px-4 py-6 sm:px-6 lg:px-10"
      style={{
        background: 'var(--background)',
        color: 'var(--text)',
      }}
    >
      <div className="mx-auto max-w-7xl">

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
                YOUR PROGRESS, AT A GLANCE
              </div>

              <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
                Productivity Insights
              </h1>

              <p
                className="mt-2 text-sm sm:text-base"
                style={{ color: 'var(--muted)' }}
              >
                Small steps, meaningful progress. See how your days add up.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <div
                className="flex rounded-xl border p-1"
                style={{
                  background: 'var(--surface)',
                  borderColor: 'var(--border)',
                }}
              >
                {[
                  { value: 'week', label: '7 days' },
                  { value: 'month', label: '30 days' },
                ].map((item) => (
                  <button
                    key={item.value}
                    onClick={() => setPeriod(item.value)}
                    className="rounded-lg px-4 py-2 text-sm font-medium transition"
                    style={{
                      background: period === item.value
                        ? 'var(--blue-light)'
                        : 'transparent',
                      color: period === item.value
                        ? 'var(--primary)'
                        : 'var(--muted)',
                    }}
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              <button
                onClick={fetchInsights}
                disabled={loading}
                className="rounded-xl border p-3 transition hover:bg-black/[0.03] disabled:opacity-50"
                style={{ borderColor: 'var(--border)' }}
                aria-label="Refresh insights"
              >
                <RefreshCw
                  size={17}
                  className={loading ? 'animate-spin' : ''}
                />
              </button>
            </div>
          </div>
        </div>

        {/* ERROR */}
        {error && (
          <div
            className="mb-5 flex items-center gap-2 rounded-xl border p-4 text-sm"
            style={{
              background: 'var(--surface)',
              borderColor: 'var(--border)',
            }}
          >
            <AlertCircle size={18} />
            {error}
          </div>
        )}

        {loading && !data ? (
          <div className="flex min-h-[400px] items-center justify-center">
            <Loader2
              size={30}
              className="animate-spin"
              style={{ color: 'var(--primary)' }}
            />
          </div>
        ) : data && summary ? (
          <>
            {/* PRODUCTIVITY SCORE */}
            <section
              className="mb-6 grid gap-6 rounded-2xl border p-6 sm:grid-cols-[1fr_auto] sm:items-center sm:p-8"
              style={{
                background: 'var(--surface)',
                borderColor: 'var(--border)',
              }}
            >
              <div>
                <div
                  className="mb-3 flex items-center gap-2 text-sm font-medium"
                  style={{ color: 'var(--primary)' }}
                >
                  <Sparkles size={17} />
                  YOUR PRODUCTIVITY SCORE
                </div>

                <h2 className="text-2xl font-semibold">
                  {scoreMessage}
                </h2>

                <p
                  className="mt-2 max-w-xl text-sm leading-6"
                  style={{ color: 'var(--muted)' }}
                >
                  Your score combines task completion, habit
                  consistency and focus time. It is a progress
                  indicator, not a measure of your worth.
                </p>

                <div className="mt-5 flex flex-wrap gap-3 text-xs">
                  <span
                    className="rounded-full px-3 py-1.5"
                    style={{ background: 'var(--blue-light)' }}
                  >
                    Tasks 40%
                  </span>
                  <span
                    className="rounded-full px-3 py-1.5"
                    style={{ background: 'var(--blue-light)' }}
                  >
                    Habits 30%
                  </span>
                  <span
                    className="rounded-full px-3 py-1.5"
                    style={{ background: 'var(--blue-light)' }}
                  >
                    Focus 30%
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-center">
                <div
                  className="relative flex h-36 w-36 items-center justify-center rounded-full"
                  style={{
                    background: `conic-gradient(var(--primary) ${score * 3.6}deg, var(--border) 0deg)`,
                  }}
                >
                  <div
                    className="flex h-28 w-28 flex-col items-center justify-center rounded-full"
                    style={{ background: 'var(--surface)' }}
                  >
                    <span className="text-4xl font-semibold tabular-nums">
                      {score}
                    </span>
                    <span
                      className="text-xs"
                      style={{ color: 'var(--muted)' }}
                    >
                      out of 100
                    </span>
                  </div>
                </div>
              </div>
            </section>

            {/* STAT CARDS */}
            <section className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
              {statCards.map((stat) => {
                const Icon = stat.icon

                return (
                  <div
                    key={stat.label}
                    className="rounded-2xl border p-5"
                    style={{
                      background: 'var(--surface)',
                      borderColor: 'var(--border)',
                    }}
                  >
                    <div className="mb-5 flex items-center justify-between">
                      <span
                        className="text-sm"
                        style={{ color: 'var(--muted)' }}
                      >
                        {stat.label}
                      </span>

                      <Icon
                        size={19}
                        style={{ color: stat.color }}
                      />
                    </div>

                    <div className="text-3xl font-semibold">
                      {stat.value}
                    </div>

                    <p
                      className="mt-2 text-xs"
                      style={{ color: 'var(--muted)' }}
                    >
                      {stat.detail}
                    </p>
                  </div>
                )
              })}
            </section>

            {/* ACTIVITY CHART */}
            <section
              className="mb-6 rounded-2xl border p-5 sm:p-6"
              style={{
                background: 'var(--surface)',
                borderColor: 'var(--border)',
              }}
            >
              <div className="mb-7 flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-semibold">
                    Daily activity
                  </h2>
                  <p
                    className="mt-1 text-xs"
                    style={{ color: 'var(--muted)' }}
                  >
                    Your completed activities each day
                  </p>
                </div>

                <BarChart3
                  size={20}
                  style={{ color: 'var(--primary)' }}
                />
              </div>

              <div className="flex h-52 items-end gap-2 sm:gap-4">
                {data.dailyActivity.map((day) => {
                  const height = Math.max(
                    day.activity > 0 ? 5 : 0,
                    (day.activity / maxActivity) * 100
                  )

                  return (
                    <div
                      key={day.date}
                      className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-2"
                    >
                      <span
                        className="text-xs font-medium"
                        style={{ color: 'var(--muted)' }}
                      >
                        {day.activity || ''}
                      </span>

                      <div className="flex h-[75%] w-full items-end justify-center">
                        <div
                          className="w-full max-w-12 rounded-t-lg transition-all duration-500"
                          style={{
                            height: `${height}%`,
                            minHeight: day.activity ? '5px' : '0',
                            background: 'var(--blue-medium)',
                          }}
                          title={`${day.activity} activities`}
                        />
                      </div>

                      <span
                        className="text-[10px] sm:text-xs"
                        style={{ color: 'var(--muted)' }}
                      >
                        {day.label}
                      </span>
                    </div>
                  )
                })}
              </div>
            </section>

            {/* LOWER GRID */}
            <div className="grid gap-6 lg:grid-cols-2">

              {/* TASK OVERVIEW */}
              <section
                className="rounded-2xl border p-5 sm:p-6"
                style={{
                  background: 'var(--surface)',
                  borderColor: 'var(--border)',
                }}
              >
                <div className="mb-6 flex items-center justify-between">
                  <div>
                    <h2 className="text-lg font-semibold">
                      Task overview
                    </h2>
                    <p
                      className="mt-1 text-xs"
                      style={{ color: 'var(--muted)' }}
                    >
                      Your current task progress
                    </p>
                  </div>

                  <ListTodo
                    size={20}
                    style={{ color: 'var(--primary)' }}
                  />
                </div>

                <div className="mb-3 flex items-end justify-between">
                  <span
                    className="text-sm"
                    style={{ color: 'var(--muted)' }}
                  >
                    Completion rate
                  </span>

                  <span className="text-2xl font-semibold">
                    {summary.taskCompletionRate}%
                  </span>
                </div>

                <div
                  className="mb-6 h-3 overflow-hidden rounded-full"
                  style={{ background: 'var(--border)' }}
                >
                  <div
                    className="h-full rounded-full transition-all"
                    style={{
                      width: `${summary.taskCompletionRate}%`,
                      background: 'var(--primary)',
                    }}
                  />
                </div>

                {[
                  {
                    label: 'Total tasks',
                    value: summary.totalTasks,
                  },
                  {
                    label: 'Completed',
                    value: summary.completedTasks,
                  },
                  {
                    label: 'Pending',
                    value: summary.pendingTasks,
                  },
                  {
                    label: 'Overdue',
                    value: summary.overdueTasks,
                  },
                ].map((item) => (
                  <div
                    key={item.label}
                    className="flex items-center justify-between border-t py-3 text-sm"
                    style={{ borderColor: 'var(--border)' }}
                  >
                    <span style={{ color: 'var(--muted)' }}>
                      {item.label}
                    </span>
                    <span className="font-semibold">
                      {item.value}
                    </span>
                  </div>
                ))}
              </section>

              {/* FOCUS OVERVIEW */}
              <section
                className="rounded-2xl border p-5 sm:p-6"
                style={{
                  background: 'var(--surface)',
                  borderColor: 'var(--border)',
                }}
              >
                <div className="mb-6 flex items-center justify-between">
                  <div>
                    <h2 className="text-lg font-semibold">
                      Focus overview
                    </h2>
                    <p
                      className="mt-1 text-xs"
                      style={{ color: 'var(--muted)' }}
                    >
                      Time spent in your focus sessions
                    </p>
                  </div>

                  <Clock3
                    size={20}
                    style={{ color: 'var(--primary)' }}
                  />
                </div>

                <div className="mb-5">
                  <span
                    className="text-sm"
                    style={{ color: 'var(--muted)' }}
                  >
                    Total focus time
                  </span>

                  <div className="mt-2 text-4xl font-semibold">
                    {formatHours(summary.totalFocusMinutes)}
                  </div>
                </div>

                <div
                  className="mb-5 h-3 overflow-hidden rounded-full"
                  style={{ background: 'var(--border)' }}
                >
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${Math.min(
                        100,
                        summary.totalFocusMinutes /
                          (period === 'month' ? 600 : 150) * 100
                      )}%`,
                      background: 'var(--caramel)',
                    }}
                  />
                </div>

                <div
                  className="flex items-center justify-between border-t py-3 text-sm"
                  style={{ borderColor: 'var(--border)' }}
                >
                  <span style={{ color: 'var(--muted)' }}>
                    Focus sessions
                  </span>
                  <span className="font-semibold">
                    {summary.totalFocusSessions}
                  </span>
                </div>

                <div
                  className="flex items-center justify-between border-t py-3 text-sm"
                  style={{ borderColor: 'var(--border)' }}
                >
                  <span style={{ color: 'var(--muted)' }}>
                    Completed sessions
                  </span>
                  <span className="font-semibold">
                    {summary.completedFocusSessions}
                  </span>
                </div>
              </section>

              {/* HABITS AND ROUTINES */}
              <section
                className="rounded-2xl border p-5 sm:p-6"
                style={{
                  background: 'var(--surface)',
                  borderColor: 'var(--border)',
                }}
              >
                <div className="mb-6 flex items-center justify-between">
                  <div>
                    <h2 className="text-lg font-semibold">
                      Consistency tracker
                    </h2>
                    <p
                      className="mt-1 text-xs"
                      style={{ color: 'var(--muted)' }}
                    >
                      Showing up is what counts.
                    </p>
                  </div>

                  <Flame
                    size={20}
                    style={{ color: 'var(--ochre)' }}
                  />
                </div>

                {[
                  {
                    label: 'Habits',
                    rate: summary.habitRate,
                    count: summary.habitCheckIns,
                    icon: Flame,
                  },
                  {
                    label: 'Routines',
                    rate: summary.routineRate,
                    count: summary.routineCheckIns,
                    icon: Repeat,
                  },
                ].map((item) => {
                  const Icon = item.icon

                  return (
                    <div key={item.label} className="mb-6 last:mb-0">
                      <div className="mb-2 flex items-center justify-between">
                        <span className="flex items-center gap-2 text-sm font-medium">
                          <Icon size={16} />
                          {item.label}
                        </span>

                        <span className="text-sm font-semibold">
                          {item.rate}%
                        </span>
                      </div>

                      <div
                        className="h-2.5 overflow-hidden rounded-full"
                        style={{ background: 'var(--border)' }}
                      >
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${item.rate}%`,
                            background: 'var(--primary)',
                          }}
                        />
                      </div>

                      <p
                        className="mt-2 text-xs"
                        style={{ color: 'var(--muted)' }}
                      >
                        {item.count} check-ins
                      </p>
                    </div>
                  )
                })}
              </section>

              {/* BEST DAY */}
              <section
                className="rounded-2xl border p-5 sm:p-6"
                style={{
                  background: 'var(--blue-light)',
                  borderColor: 'var(--border)',
                }}
              >
                <div className="mb-4 flex items-center gap-2">
                  <TrendingUp
                    size={19}
                    style={{ color: 'var(--primary)' }}
                  />

                  <h2 className="text-lg font-semibold">
                    Your most productive day
                  </h2>
                </div>

                {data.bestDay && data.bestDay.activity > 0 ? (
                  <>
                    <div className="text-3xl font-semibold">
                      {new Date(
                        `${data.bestDay.date}T12:00:00+05:30`
                      ).toLocaleDateString('en-IN', {
                        weekday: 'long',
                      })}
                    </div>

                    <p
                      className="mt-2 text-sm"
                      style={{ color: 'var(--muted)' }}
                    >
                      {data.bestDay.activity} recorded activities on this day.
                    </p>

                    <div className="mt-5 grid grid-cols-2 gap-3">
                      <div>
                        <p className="text-xl font-semibold">
                          {data.bestDay.tasks}
                        </p>
                        <p className="text-xs" style={{ color: 'var(--muted)' }}>
                          Tasks completed
                        </p>
                      </div>

                      <div>
                        <p className="text-xl font-semibold">
                          {formatHours(data.bestDay.focusMinutes)}
                        </p>
                        <p className="text-xs" style={{ color: 'var(--muted)' }}>
                          Focus time
                        </p>
                      </div>
                    </div>
                  </>
                ) : (
                  <p
                    className="py-5 text-sm"
                    style={{ color: 'var(--muted)' }}
                  >
                    Your best day is waiting to be recorded. Start with one small win!
                  </p>
                )}
              </section>
            </div>

            {/* DAILY FOCUS BREAKDOWN */}
            <section
              className="mt-6 rounded-2xl border p-5 sm:p-6"
              style={{
                background: 'var(--surface)',
                borderColor: 'var(--border)',
              }}
            >
              <div className="mb-6 flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-semibold">
                    Daily focus breakdown
                  </h2>
                  <p
                    className="mt-1 text-xs"
                    style={{ color: 'var(--muted)' }}
                  >
                    Minutes spent focusing each day
                  </p>
                </div>

                <Brain
                  size={20}
                  style={{ color: 'var(--primary)' }}
                />
              </div>

              <div className="space-y-4">
                {data.dailyActivity.map((day) => (
                  <div
                    key={day.date}
                    className="grid grid-cols-[65px_1fr_48px] items-center gap-3"
                  >
                    <span
                      className="text-xs"
                      style={{ color: 'var(--muted)' }}
                    >
                      {day.label}
                    </span>

                    <div
                      className="h-2.5 overflow-hidden rounded-full"
                      style={{ background: 'var(--border)' }}
                    >
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${(day.focusMinutes / maxFocus) * 100}%`,
                          background: 'var(--caramel)',
                        }}
                      />
                    </div>

                    <span className="text-right text-xs font-medium">
                      {day.focusMinutes}m
                    </span>
                  </div>
                ))}
              </div>
            </section>

            {/* FOOTER */}
            <div
              className="mt-6 flex items-center justify-between rounded-2xl p-5"
              style={{ background: 'var(--blue-light)' }}
            >
              <div>
                <p className="text-sm font-semibold">
                  Progress, not perfection.
                </p>
                <p
                  className="mt-1 text-xs"
                  style={{ color: 'var(--muted)' }}
                >
                  Every small action adds up.
                </p>
              </div>

              <CalendarDays
                size={23}
                style={{ color: 'var(--primary)' }}
              />
            </div>
          </>
        ) : null}
      </div>
    </div>
  )
}

export default ProductivityInsights
