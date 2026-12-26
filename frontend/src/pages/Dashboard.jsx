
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
  Pencil,
  Tag,
  Trash2,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import api from '../api/axios'

const categories = [
  'Personal',
  'Study',
  'Work',
  'Health',
  'Finance',
  'Other',
]

function Dashboard() {
  const navigate = useNavigate()
  const { user, logout } = useAuth()

  const [theme, setTheme] = useState(
    () => localStorage.getItem('pinglist-theme') || 'light'
  )

  const [tasks, setTasks] = useState([])
  const [filter, setFilter] = useState('All')

  const [showForm, setShowForm] = useState(false)
  const [editingTask, setEditingTask] = useState(null)

  const [taskTitle, setTaskTitle] = useState('')
  const [description, setDescription] = useState('')
  const [category, setCategory] = useState('Personal')
  const [customCategory, setCustomCategory] = useState('')
  const [priority, setPriority] = useState('Medium')
  const [dueDate, setDueDate] = useState('')

  const [search, setSearch] = useState('')
  const [currentTime, setCurrentTime] = useState(new Date())
  const [showProfile, setShowProfile] = useState(false)

  const [loadingTasks, setLoadingTasks] = useState(true)
  const [savingTask, setSavingTask] = useState(false)
  const [taskError, setTaskError] = useState('')

  const userName = user?.name || 'there'
  const firstName = userName.split(' ')[0]

  const initials = userName
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map(part => part[0].toUpperCase())
    .join('')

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

  const priorityStyle = {
    High: 'bg-[#F8E6E0] text-[#A8432F]',
    Medium: 'bg-[#F5ECD9] text-[#8F5A14]',
    Low: 'bg-[#E7EEE3] text-[#4A6B4F]',
  }

  // Format dates for display
  const formatDueDate = (value) => {
    if (!value) return ''

    return new Date(value).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    })
  }

  const isOverdue = (value, isCompleted) => {
    if (!value || isCompleted) return false

    const deadline = new Date(value)
    deadline.setHours(0, 0, 0, 0)

    const today = new Date()
    today.setHours(0, 0, 0, 0)

    return deadline < today
  }

  // Search and filter
  const filteredTasks = useMemo(() => {
    return tasks.filter(task => {
      const matchesFilter =
        filter === 'All' ||
        (filter === 'Completed' && task.completed) ||
        (filter === 'Pending' && !task.completed)

      const searchText = search.toLowerCase()

      const matchesSearch =
        task.title.toLowerCase().includes(searchText) ||
        (task.description || '').toLowerCase().includes(searchText) ||
        (task.category || '').toLowerCase().includes(searchText)

      return matchesFilter && matchesSearch
    })
  }, [tasks, filter, search])

  // Reset task form
  const resetForm = () => {
    setTaskTitle('')
    setDescription('')
    setCategory('Personal')
    setCustomCategory('')
    setPriority('Medium')
    setDueDate('')
    setEditingTask(null)
    setShowForm(false)
  }

  // Open new task form
  const openNewTask = () => {
    resetForm()
    setTaskError('')
    setShowForm(true)
  }

  // Open edit task form
  const openEditTask = (task) => {
    setEditingTask(task)
    setTaskTitle(task.title || '')
    setDescription(task.description || '')

    const existingCategory = task.category || 'Personal'

    if (categories.includes(existingCategory)) {
      setCategory(existingCategory)
      setCustomCategory('')
    } else {
      setCategory('Custom')
      setCustomCategory(existingCategory)
    }

    setPriority(task.priority || 'Medium')

    setDueDate(
      task.dueDate
        ? new Date(task.dueDate).toISOString().slice(0, 10)
        : ''
    )

    setTaskError('')
    setShowForm(true)
  }

  // Create or update task in MongoDB
  const saveTask = async (event) => {
    event.preventDefault()

    if (!taskTitle.trim()) return

    const finalCategory =
      category === 'Custom'
        ? customCategory.trim()
        : category

    if (!finalCategory) {
      setTaskError('Please enter a category.')
      return
    }

    const taskData = {
      title: taskTitle.trim(),
      description: description.trim(),
      category: finalCategory,
      priority,
      dueDate: dueDate || null,
    }

    try {
      setSavingTask(true)
      setTaskError('')

      if (editingTask) {
        const response = await api.put(
          `/tasks/${editingTask._id}`,
          taskData
        )

        setTasks(previous =>
          previous.map(task =>
            task._id === editingTask._id
              ? response.data
              : task
          )
        )
      } else {
        const response = await api.post('/tasks', taskData)

        setTasks(previous => [response.data, ...previous])
      }

      resetForm()
    } catch (error) {
      console.error('Unable to save task:', error)

      setTaskError(
        error.response?.data?.message ||
        'Unable to save task. Please try again.'
      )
    } finally {
      setSavingTask(false)
    }
  }

  // Toggle task completion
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

  // Delete task
  const deleteTask = async (id) => {
    const confirmed = window.confirm(
      'Are you sure you want to delete this task?'
    )

    if (!confirmed) return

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
              <h1 className="text-xl font-extrabold tracking-tight">
                pinglist<span style={{ color: 'var(--primary)' }}>.</span>
              </h1>
              <p className="text-xs" style={{ color: 'var(--muted)' }}>
                A little more organised.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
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

            {/* PROFILE */}
            <div className="relative">
              <button
                onClick={() => setShowProfile(!showProfile)}
                className="flex items-center gap-2 rounded-full p-1"
                aria-label="Open profile menu"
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
                  className={`hidden sm:block transition-transform ${
                    showProfile ? 'rotate-180' : ''
                  }`}
                  style={{ color: 'var(--muted)' }}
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
                    className="w-full flex items-center gap-3 rounded-xl p-3 text-sm font-semibold"
                  >
                    <KeyRound size={17} />
                    Change password
                  </button>

                  <button
                    onClick={() => {
                      setShowProfile(false)
                      handleLogout()
                    }}
                    className="w-full flex items-center gap-3 rounded-xl p-3 text-sm font-semibold"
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

            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight mb-3">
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
              onClick={openNewTask}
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
                onClick={openNewTask}
                className="flex items-center gap-1 text-sm font-semibold"
                style={{ color: 'var(--primary)' }}
              >
                <Plus size={17} /> New task
              </button>
            </div>

            {/* SEARCH AND FILTERS */}
            <div className="flex flex-col sm:flex-row gap-3 mb-5">
              <div
                className="flex items-center gap-2 rounded-xl px-3 py-2.5 flex-1 border"
                style={{ borderColor: 'var(--border)' }}
              >
                <Search size={17} style={{ color: 'var(--muted)' }} />

                <input
                  value={search}
                  onChange={event => setSearch(event.target.value)}
                  placeholder="Search tasks, descriptions, categories..."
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

            {/* ERRORS */}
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
                    onClick={openNewTask}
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
                    className="flex flex-col sm:flex-row sm:items-center gap-3 p-4 rounded-xl border transition hover:shadow-sm"
                    style={{ borderColor: 'var(--border)' }}
                  >
                    <div className="flex items-start gap-3 flex-1 min-w-0">
                      <button
                        onClick={() => toggleTask(task._id)}
                        aria-label="Toggle task completion"
                        className="mt-0.5 shrink-0"
                      >
                        {task.completed ? (
                          <CheckCircle2
                            size={21}
                            style={{ color: 'var(--primary)' }}
                          />
                        ) : (
                          <Circle
                            size={21}
                            style={{ color: 'var(--muted)' }}
                          />
                        )}
                      </button>

                      <div className="min-w-0 flex-1">
                        <p
                          className={`text-sm font-semibold ${
                            task.completed ? 'line-through opacity-50' : ''
                          }`}
                        >
                          {task.title}
                        </p>

                        {task.description && (
                          <p
                            className="text-xs mt-1 leading-relaxed"
                            style={{ color: 'var(--muted)' }}
                          >
                            {task.description}
                          </p>
                        )}

                        <div className="flex flex-wrap items-center gap-2 mt-2">
                          <span
                            className="inline-flex items-center gap-1 text-xs px-2 py-1 rounded-full"
                            style={{
                              background: 'var(--sidebar)',
                              color: 'var(--muted)',
                            }}
                          >
                            <Tag size={11} />
                            {task.category || 'Personal'}
                          </span>

                          {task.dueDate && (
                            <span
                              className="inline-flex items-center gap-1 text-xs"
                              style={{
                                color: isOverdue(task.dueDate, task.completed)
                                  ? 'var(--terracotta)'
                                  : 'var(--muted)',
                              }}
                            >
                              <CalendarDays size={12} />

                              {isOverdue(task.dueDate, task.completed)
                                ? 'Overdue · '
                                : 'Due · '}

                              {formatDueDate(task.dueDate)}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-2 pl-8 sm:pl-0">
                      <span
                        className={`text-xs px-2.5 py-1 rounded-full ${
                          priorityStyle[task.priority] || priorityStyle.Medium
                        }`}
                      >
                        {task.priority || 'Medium'}
                      </span>

                      <button
                        onClick={() => openEditTask(task)}
                        className="p-2 rounded-lg transition hover:opacity-70"
                        style={{ color: 'var(--primary)' }}
                        aria-label="Edit task"
                        title="Edit task"
                      >
                        <Pencil size={16} />
                      </button>

                      <button
                        onClick={() => deleteTask(task._id)}
                        className="p-2 rounded-lg transition hover:opacity-70"
                        style={{ color: 'var(--terracotta)' }}
                        aria-label="Delete task"
                        title="Delete task"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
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

      {/* CREATE / EDIT TASK MODAL */}
      {showForm && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto"
          style={{ background: 'rgba(20,30,22,0.45)' }}
          onMouseDown={event => {
            if (event.target === event.currentTarget) {
              resetForm()
            }
          }}
        >
          <form
            onSubmit={saveTask}
            className="w-full max-w-lg rounded-3xl p-6 shadow-2xl my-auto"
            style={{
              background: 'var(--surface)',
              color: 'var(--text)',
            }}
          >
            <div className="flex justify-between items-center mb-6">
              <div>
                <h3 className="text-xl font-bold">
                  {editingTask ? 'Edit task' : 'Create a task'}
                </h3>

                <p className="text-xs mt-1" style={{ color: 'var(--muted)' }}>
                  {editingTask
                    ? 'Make changes to your task.'
                    : 'One step at a time.'}
                </p>
              </div>

              <button
                type="button"
                onClick={resetForm}
                aria-label="Close form"
              >
                <X size={20} />
              </button>
            </div>

            {/* TITLE */}
            <label className="block text-sm font-semibold mb-2">
              Task name *
            </label>

            <input
              autoFocus
              required
              maxLength={120}
              value={taskTitle}
              onChange={event => setTaskTitle(event.target.value)}
              placeholder="What do you need to do?"
              className="w-full rounded-xl border p-3 text-sm outline-none mb-5 bg-transparent"
              style={{ borderColor: 'var(--border)' }}
            />

            {/* DESCRIPTION */}
            <label className="block text-sm font-semibold mb-2">
              Description
            </label>

            <textarea
              value={description}
              onChange={event => setDescription(event.target.value)}
              placeholder="Add some details about this task..."
              rows={3}
              maxLength={1000}
              className="w-full rounded-xl border p-3 text-sm outline-none mb-5 bg-transparent resize-none"
              style={{ borderColor: 'var(--border)' }}
            />

            {/* CATEGORY */}
            <label className="block text-sm font-semibold mb-2">
              Category
            </label>

            <select
              value={category}
              onChange={event => setCategory(event.target.value)}
              className="w-full rounded-xl border p-3 text-sm outline-none mb-3 bg-transparent"
              style={{
                borderColor: 'var(--border)',
                color: 'var(--text)',
              }}
            >
              {categories.map(item => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}

              <option value="Custom">Custom category</option>
            </select>

            {category === 'Custom' && (
              <input
                required
                value={customCategory}
                onChange={event => setCustomCategory(event.target.value)}
                placeholder="Enter your category..."
                className="w-full rounded-xl border p-3 text-sm outline-none mb-5 bg-transparent"
                style={{ borderColor: 'var(--border)' }}
              />
            )}

            {/* PRIORITY */}
            <label className="block text-sm font-semibold mb-2">
              Priority
            </label>

            <select
              value={priority}
              onChange={event => setPriority(event.target.value)}
              className="w-full rounded-xl border p-3 text-sm outline-none mb-5 bg-transparent"
              style={{
                borderColor: 'var(--border)',
                color: 'var(--text)',
              }}
            >
              <option value="Low">Low</option>
              <option value="Medium">Medium</option>
              <option value="High">High</option>
            </select>

            {/* DUE DATE */}
            <label className="block text-sm font-semibold mb-2">
              Due date
            </label>

            <input
              type="date"
              value={dueDate}
              onChange={event => setDueDate(event.target.value)}
              className="w-full rounded-xl border p-3 text-sm outline-none mb-6 bg-transparent"
              style={{
                borderColor: 'var(--border)',
                color: 'var(--text)',
              }}
            />

            {/* ERROR */}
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

            {/* BUTTONS */}
            <div className="flex gap-3">
              <button
                type="button"
                onClick={resetForm}
                className="flex-1 rounded-xl p-3 font-semibold text-sm border"
                style={{
                  borderColor: 'var(--border)',
                  color: 'var(--text)',
                }}
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={savingTask}
                className="flex-1 rounded-xl p-3 font-semibold text-sm disabled:opacity-60"
                style={{
                  background: 'var(--primary)',
                  color: '#fff',
                }}
              >
                {savingTask
                  ? 'Saving...'
                  : editingTask
                    ? 'Save changes'
                    : 'Create task'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}

export default Dashboard
