
import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Sun,
  Moon,
  Plus,
  Search,
  Bell,
  CheckCircle2,
  Circle,
  CalendarDays,
  ListTodo,
  ArrowUpRight,
  Clock3,
  Leaf,
  X,
  Sparkles,
  LogOut,
  ChevronDown,
  KeyRound,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import api from '../api/axios'

function Dashboard() {
  const navigate = useNavigate()
  const { user, logout } = useAuth()

  const [theme, setTheme] = useState(
    () => localStorage.getItem('pinglist-theme') || 'light'
  )
  const [tasks, setTasks] = useState([])
  const [filter, setFilter] = useState('All')
  const [showForm, setShowForm] = useState(false)
  const [taskTitle, setTaskTitle] = useState('')
  const [priority, setPriority] = useState('Medium')
  const [search, setSearch] = useState('')
  const [currentTime, setCurrentTime] = useState(new Date())
  const [showProfile, setShowProfile] = useState(false)
  const [loadingTasks, setLoadingTasks] = useState(true)
  const [savingTask, setSavingTask] = useState(false)
  const [taskError, setTaskError] = useState('')

  // User details
  const userName = user?.name || 'there'
  const firstName = userName.split(' ')[0]

  const initials = userName
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map(part => part[0].toUpperCase())
    .join('')

  // Logout
  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  // Load tasks from MongoDB
  useEffect(() => {
    const fetchTasks = async () => {
      try {
        setLoadingTasks(true)
        setTaskError('')

        const response = await api.get('/tasks')
        setTasks(response.data)
      } catch (error) {
        console.error('Unable to load tasks:', error)

        setTaskError(
          error.response?.data?.message ||
          'Unable to load your tasks. Please refresh the page.'
        )
      } finally {
        setLoadingTasks(false)
      }
    }

    fetchTasks()
  }, [])

  // Theme preference
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    localStorage.setItem('pinglist-theme', theme)
  }, [theme])

  // Live clock
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date())
    }, 1000)

    return () => clearInterval(timer)
  }, [])

  const date = currentTime.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  })

  const completed = tasks.filter(task => task.completed).length
  const pending = tasks.length - completed

  const progress = tasks.length
    ? Math.round((completed / tasks.length) * 100)
    : 0

  // Priority colours
  const priorityStyle = {
    High: 'bg-[#F8E6E0] text-[#A8432F]',
    Medium: 'bg-[#F5ECD9] text-[#8F5A14]',
    Low: 'bg-[#E7EEE3] text-[#4A6B4F]',
  }

  // Search and filter
  const filteredTasks = useMemo(() => {
    return tasks.filter(task => {
      const matchesFilter =
        filter === 'All' ||
        (filter === 'Completed' && task.completed) ||
        (filter === 'Pending' && !task.completed)

      const matchesSearch = task.title
        .toLowerCase()
        .includes(search.toLowerCase())

      return matchesFilter && matchesSearch
    })
  }, [tasks, filter, search])

  // Add task to MongoDB
  const addTask = async (event) => {
    event.preventDefault()

    if (!taskTitle.trim()) return

    try {
      setSavingTask(true)
      setTaskError('')

      const response = await api.post('/tasks', {
        title: taskTitle.trim(),
        priority,
      })

      setTasks(previous => [response.data, ...previous])

      setTaskTitle('')
      setPriority('Medium')
      setShowForm(false)
    } catch (error) {
      console.error('Unable to create task:', error)

      setTaskError(
        error.response?.data?.message ||
        'Unable to create task. Please try again.'
      )
    } finally {
      setSavingTask(false)
    }
  }

  // Toggle task completion in MongoDB
  const toggleTask = async (id) => {
    try {
      setTaskError('')

      const task = tasks.find(item => item._id === id)

      if (!task) return

      const response = await api.put(`/tasks/${id}`, {
        completed: !task.completed,
      })

      setTasks(previous =>
        previous.map(item =>
          item._id === id ? response.data : item
        )
      )
    } catch (error) {
      console.error('Unable to update task:', error)

      setTaskError(
        error.response?.data?.message ||
        'Unable to update task. Please try again.'
      )
    }
  }

  // Delete task from MongoDB
  const deleteTask = async (id) => {
    try {
      setTaskError('')

      await api.delete(`/tasks/${id}`)

      setTasks(previous =>
        previous.filter(task => task._id !== id)
      )
    } catch (error) {
      console.error('Unable to delete task:', error)

      setTaskError(
        error.response?.data?.message ||
        'Unable to delete task. Please try again.'
      )
    }
  }

  return (
    <div
      className="min-h-screen p-3 sm:p-5 lg:p-8"
      style={{
        background: 'var(--background)',
        color: 'var(--text)',
      }}
    >
      <div className="mx-auto max-w-[1440px]">

        {/* HEADER */}
        <header className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <div
              className="w-11 h-11 rounded-2xl flex items-center justify-center"
              style={{ background: 'var(--primary)', color: '#fff' }}
            >
              <Leaf size={23} />
            </div>

            <div>
              <h1
                className="text-xl font-extrabold tracking-tight"
                style={{ fontFamily: 'Plus Jakarta Sans' }}
              >
                pinglist<span style={{ color: 'var(--primary)' }}>.</span>
              </h1>
              <p className="text-xs" style={{ color: 'var(--muted)' }}>
                A little more organised.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Theme */}
            <button
              onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
              className="w-10 h-10 rounded-full flex items-center justify-center border transition hover:scale-105"
              style={{
                borderColor: 'var(--border)',
                background: 'var(--surface)',
              }}
              aria-label="Toggle theme"
            >
              {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
            </button>

            {/* Notifications */}
            <button
              className="w-10 h-10 rounded-full flex items-center justify-center border"
              style={{
                borderColor: 'var(--border)',
                background: 'var(--surface)',
              }}
              aria-label="Notifications"
            >
              <Bell size={18} />
            </button>

            {/* Profile dropdown */}
            <div className="relative">
              <button
                onClick={() => setShowProfile(!showProfile)}
                className="flex items-center gap-2 rounded-full p-1 transition hover:opacity-80"
                aria-label="Open profile menu"
                aria-expanded={showProfile}
              >
                <div
                  className="w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm"
                  style={{
                    background: 'var(--sage)',
                    color: '#2F2E2A',
                  }}
                >
                  {initials || 'U'}
                </div>

                <ChevronDown
                  size={15}
                  style={{ color: 'var(--muted)' }}
                  className={`hidden sm:block transition-transform ${
                    showProfile ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {showProfile && (
                <div
                  className="absolute right-0 top-14 z-50 w-64 rounded-2xl border p-3 shadow-xl"
                  style={{
                    background: 'var(--surface)',
                    borderColor: 'var(--border)',
                  }}
                >
                  <div className="flex items-center gap-3 p-2 mb-2">
                    <div
                      className="w-11 h-11 shrink-0 rounded-full flex items-center justify-center font-bold"
                      style={{
                        background: 'var(--sage)',
                        color: '#2F2E2A',
                      }}
                    >
                      {initials || 'U'}
                    </div>

                    <div className="min-w-0">
                      <p className="font-semibold text-sm truncate">
                        {userName}
                      </p>
                      <p
                        className="text-xs truncate"
                        style={{ color: 'var(--muted)' }}
                      >
                        {user?.email}
                      </p>
                    </div>
                  </div>

                  <div
                    className="border-t my-2"
                    style={{ borderColor: 'var(--border)' }}
                  />

                  <button
                    onClick={() => {
                      setShowProfile(false)
                      navigate('/change-password')
                    }}
                    className="w-full flex items-center gap-3 rounded-xl p-3 text-sm font-semibold transition hover:opacity-80"
                    style={{ color: 'var(--text)' }}
                  >
                    <KeyRound size={17} />
                    Change password
                  </button>

                  <button
                    onClick={() => {
                      setShowProfile(false)
                      handleLogout()
                    }}
                    className="w-full flex items-center gap-3 rounded-xl p-3 text-sm font-semibold transition hover:opacity-80"
                    style={{ color: 'var(--terracotta)' }}
                  >
                    <LogOut size={17} />
                    Log out
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* WELCOME */}
        <section
          className="rounded-[28px] p-6 sm:p-9 mb-6 relative overflow-hidden"
          style={{ background: 'var(--sidebar)' }}
        >
          <div
            className="absolute -right-12 -top-16 w-64 h-64 rounded-full opacity-30"
            style={{ background: 'var(--sage)' }}
          />

          <div className="relative z-10 max-w-2xl">
            <div
              className="flex flex-wrap items-center gap-2 text-sm mb-4"
              style={{ color: 'var(--muted)' }}
            >
              <CalendarDays size={15} />
              {date}
              <span className="mx-1">·</span>
              <Clock3 size={15} />

              <span className="font-semibold tabular-nums">
                {currentTime.toLocaleTimeString('en-GB', {
                  hour: '2-digit',
                  minute: '2-digit',
                  second: '2-digit',
                })}
              </span>
            </div>

            <p
              className="text-sm font-semibold mb-2"
              style={{ color: 'var(--primary)' }}
            >
              GOOD TO SEE YOU, {firstName.toUpperCase()}!
            </p>

            <h2
              className="text-3xl sm:text-4xl font-bold tracking-tight mb-3"
              style={{ fontFamily: 'Plus Jakarta Sans' }}
            >
              Make today <span style={{ color: 'var(--primary)' }}>count.</span>
            </h2>

            <p
              className="text-sm sm:text-base leading-relaxed max-w-lg"
              style={{ color: 'var(--muted)' }}
            >
              A fresh start, a clear mind and a little progress.
              Let's make room for what matters.
            </p>

            <button
              onClick={() => {
                setTaskError('')
                setShowForm(true)
              }}
              className="mt-6 px-5 py-3 rounded-xl text-sm font-semibold flex items-center gap-2 transition hover:opacity-90"
              style={{
                background: 'var(--primary)',
                color: '#fff',
              }}
            >
              <Plus size={18} />
              Add a task
            </button>
          </div>

          <div
            className="hidden lg:flex absolute right-16 bottom-8 items-center justify-center w-36 h-36 rounded-full"
            style={{ background: 'var(--sage)' }}
          >
            <Leaf size={65} color="#4A6B4F" strokeWidth={1.2} />
          </div>
        </section>

        {/* STATISTICS */}
        <section className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
          {[
            {
              label: 'Total tasks',
              value: tasks.length,
              description: 'Tasks on your list',
              icon: <ListTodo size={19} style={{ color: 'var(--primary)' }} />,
            },
            {
              label: 'To complete',
              value: pending,
              description: 'Tasks still in progress',
              icon: <Clock3 size={19} style={{ color: 'var(--ochre)' }} />,
            },
            {
              label: 'Completed',
              value: completed,
              description: `${progress}% of your tasks completed`,
              icon: <CheckCircle2 size={19} style={{ color: 'var(--primary)' }} />,
            },
          ].map(item => (
            <div
              key={item.label}
              className="rounded-2xl p-5 border"
              style={{
                background: 'var(--surface)',
                borderColor: 'var(--border)',
              }}
            >
              <div className="flex justify-between items-center mb-5">
                <span className="text-sm" style={{ color: 'var(--muted)' }}>
                  {item.label}
                </span>
                {item.icon}
              </div>
              <div className="text-3xl font-bold">{item.value}</div>
              <p className="text-xs mt-2" style={{ color: 'var(--muted)' }}>
                {item.description}
              </p>
            </div>
          ))}
        </section>

        {/* MAIN CONTENT */}
        <section className="grid grid-cols-1 lg:grid-cols-[1fr_300px] gap-5">
          {/* TASK LIST */}
          <div
            className="rounded-2xl p-5 sm:p-6 border"
            style={{
              background: 'var(--surface)',
              borderColor: 'var(--border)',
            }}
          >
            <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
              <div>
                <h3 className="text-lg font-bold">Your tasks</h3>
                <p className="text-xs mt-1" style={{ color: 'var(--muted)' }}>
                  Keep your priorities close.
                </p>
              </div>

              <button
                onClick={() => {
                  setTaskError('')
                  setShowForm(true)
                }}
                className="flex items-center gap-1 text-sm font-semibold"
                style={{ color: 'var(--primary)' }}
              >
                <Plus size={17} /> New task
              </button>
            </div>

            {/* Search and filters */}
            <div className="flex flex-col sm:flex-row gap-3 mb-5">
              <div
                className="flex items-center gap-2 rounded-xl px-3 py-2.5 flex-1 border"
                style={{ borderColor: 'var(--border)' }}
              >
                <Search size={17} style={{ color: 'var(--muted)' }} />
                <input
                  value={search}
                  onChange={event => setSearch(event.target.value)}
                  placeholder="Search your tasks..."
                  className="bg-transparent outline-none text-sm w-full"
                />
              </div>

              <div className="flex gap-1">
                {['All', 'Pending', 'Completed'].map(item => (
                  <button
                    key={item}
                    onClick={() => setFilter(item)}
                    className="px-3 py-2 rounded-lg text-xs font-medium"
                    style={{
                      background: filter === item
                        ? 'var(--primary)'
                        : 'transparent',
                      color: filter === item ? '#fff' : 'var(--muted)',
                    }}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>

            {/* TASK ERROR */}
            {taskError && (
              <div
                className="mb-4 rounded-xl p-3 text-sm"
                style={{
                  background: 'var(--sidebar)',
                  color: 'var(--terracotta)',
                }}
              >
                {taskError}
              </div>
            )}

            {/* TASK DISPLAY */}
            {loadingTasks ? (
              <div className="py-12 text-center">
                <p className="text-sm" style={{ color: 'var(--muted)' }}>
                  Loading your tasks...
                </p>
              </div>
            ) : filteredTasks.length === 0 ? (
              <div className="py-12 text-center">
                <div
                  className="mx-auto w-14 h-14 rounded-2xl flex items-center justify-center mb-4"
                  style={{ background: 'var(--sidebar)' }}
                >
                  <Sparkles size={25} style={{ color: 'var(--primary)' }} />
                </div>

                <h4 className="font-semibold mb-2">A clean slate.</h4>

                <p className="text-sm mb-4" style={{ color: 'var(--muted)' }}>
                  {search || filter !== 'All'
                    ? 'No matching tasks found.'
                    : 'You have no tasks yet. Add your first one!'}
                </p>

                {!search && filter === 'All' && (
                  <button
                    onClick={() => setShowForm(true)}
                    className="text-sm font-semibold"
                    style={{ color: 'var(--primary)' }}
                  >
                    + Create your first task
                  </button>
                )}
              </div>
            ) : (
              <div className="space-y-3">
                {filteredTasks.map(task => (
                  <div
                    key={task._id}
                    className="flex items-center gap-3 p-4 rounded-xl border"
                    style={{ borderColor: 'var(--border)' }}
                  >
                    <button
                      onClick={() => toggleTask(task._id)}
                      aria-label="Toggle task completion"
                    >
                      {task.completed ? (
                        <CheckCircle2 size={21} style={{ color: 'var(--primary)' }} />
                      ) : (
                        <Circle size={21} style={{ color: 'var(--muted)' }} />
                      )}
                    </button>

                    <span
                      className={`flex-1 text-sm ${
                        task.completed ? 'line-through opacity-50' : ''
                      }`}
                    >
                      {task.title}
                    </span>

                    <span
                      className={`text-xs px-2.5 py-1 rounded-full ${
                        priorityStyle[task.priority] || priorityStyle.Medium
                      }`}
                    >
                      {task.priority}
                    </span>

                    <button
                      onClick={() => deleteTask(task._id)}
                      className="opacity-60 hover:opacity-100"
                      aria-label="Delete task"
                    >
                      <X size={17} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* PROGRESS CARD */}
          <aside
            className="rounded-2xl p-6 border h-fit"
            style={{
              background: 'var(--surface)',
              borderColor: 'var(--border)',
            }}
          >
            <div className="flex items-center justify-between mb-5">
              <h3 className="font-bold">Your progress</h3>
              <ArrowUpRight size={19} style={{ color: 'var(--primary)' }} />
            </div>

            <div className="flex items-center justify-center py-5">
              <div
                className="w-36 h-36 rounded-full flex items-center justify-center"
                style={{
                  background: `conic-gradient(var(--primary) ${
                    progress * 3.6
                  }deg, var(--sidebar) 0deg)`,
                }}
              >
                <div
                  className="w-28 h-28 rounded-full flex flex-col items-center justify-center"
                  style={{ background: 'var(--surface)' }}
                >
                  <span className="text-3xl font-bold">{progress}%</span>
                  <span className="text-xs" style={{ color: 'var(--muted)' }}>
                    Completed
                  </span>
                </div>
              </div>
            </div>

            <p
              className="text-sm text-center leading-relaxed mb-5"
              style={{ color: 'var(--muted)' }}
            >
              {tasks.length === 0
                ? 'Your productivity journey starts with one small step.'
                : completed === tasks.length
                  ? 'Wonderful! You completed every task.'
                  : 'Every little step adds up. Keep going!'}
            </p>

            <div
              className="border-t pt-4 space-y-3"
              style={{ borderColor: 'var(--border)' }}
            >
              <div className="flex justify-between text-sm">
                <span style={{ color: 'var(--muted)' }}>Completed</span>
                <strong>{completed}</strong>
              </div>
              <div className="flex justify-between text-sm">
                <span style={{ color: 'var(--muted)' }}>Remaining</span>
                <strong>{pending}</strong>
              </div>
            </div>
          </aside>
        </section>

        {/* FOOTER */}
        <footer
          className="flex justify-center items-center gap-2 py-8 text-xs"
          style={{ color: 'var(--muted)' }}
        >
          <Leaf size={14} />
          Made for a little more clarity, every day.
        </footer>
      </div>

      {/* ADD TASK MODAL */}
      {showForm && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: 'rgba(20,30,22,0.45)' }}
          onMouseDown={event => {
            if (event.target === event.currentTarget) {
              setShowForm(false)
            }
          }}
        >
          <form
            onSubmit={addTask}
            className="w-full max-w-md rounded-3xl p-6 shadow-2xl"
            style={{
              background: 'var(--surface)',
              color: 'var(--text)',
            }}
          >
            <div className="flex justify-between items-center mb-6">
              <div>
                <h3 className="text-xl font-bold">Create a task</h3>
                <p className="text-xs mt-1" style={{ color: 'var(--muted)' }}>
                  One step at a time.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowForm(false)}
                aria-label="Close form"
              >
                <X size={20} />
              </button>
            </div>

            <label className="block text-sm font-semibold mb-2">
              Task name
            </label>
            <input
              autoFocus
              required
              value={taskTitle}
              onChange={event => setTaskTitle(event.target.value)}
              placeholder="What do you need to do?"
              className="w-full rounded-xl border p-3 text-sm outline-none mb-5 bg-transparent"
              style={{ borderColor: 'var(--border)' }}
            />

            <label className="block text-sm font-semibold mb-2">
              Priority
            </label>
            <select
              value={priority}
              onChange={event => setPriority(event.target.value)}
              className="w-full rounded-xl border p-3 text-sm outline-none mb-6 bg-transparent"
              style={{
                borderColor: 'var(--border)',
                color: 'var(--text)',
              }}
            >
              <option>Low</option>
              <option>Medium</option>
              <option>High</option>
            </select>

            <button
              type="submit"
              disabled={savingTask}
              className="w-full rounded-xl p-3 font-semibold text-sm disabled:opacity-60"
              style={{
                background: 'var(--primary)',
                color: '#fff',
              }}
            >
              {savingTask ? 'Saving task...' : 'Create task'}
            </button>
          </form>
        </div>
      )}
    </div>
  )
}

export default Dashboard
