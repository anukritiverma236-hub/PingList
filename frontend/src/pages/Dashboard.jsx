
import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import {
  Sun, Moon, Plus, Search, Bell, CheckCircle2, Circle,
  CalendarDays, ListTodo, ArrowUpRight, Clock3, X, Sparkles,
  LogOut, ChevronDown, KeyRound, Pencil, Tag, Trash2,
  SlidersHorizontal, AlertCircle, RotateCcw, ArrowDownUp,
  ChevronLeft, ChevronRight, GripVertical, ListChecks,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import api from '../api/axios'

const categories = ['Personal', 'Study', 'Work', 'Health', 'Finance', 'Other']

const pad = value => String(value).padStart(2, '0')

const dateKey = date =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`

const parseDate = value => {
  if (!value) return null
  const parts = String(value).slice(0, 10).split('-').map(Number)
  if (parts.length !== 3 || parts.some(Number.isNaN)) return null
  return new Date(parts[0], parts[1] - 1, parts[2])
}

const monthLabel = date =>
  date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })

const formatDate = value => {
  const date = parseDate(value)
  if (!date) return ''
  return date.toLocaleDateString('en-IN', {
    day: 'numeric', month: 'short', year: 'numeric',
  })
}

const sameDay = (a, b) => dateKey(a) === dateKey(b)

function getCalendarDays(month) {
  const first = new Date(month.getFullYear(), month.getMonth(), 1)
  const start = new Date(first)
  const mondayOffset = (first.getDay() + 6) % 7
  start.setDate(first.getDate() - mondayOffset)

  return Array.from({ length: 42 }, (_, index) => {
    const day = new Date(start)
    day.setDate(start.getDate() + index)
    return day
  })
}

function CalendarGrid({
  month,
  tasks,
  selectedDate,
  onSelect,
  onDropTask,
  onAddTask,
  compact = false,
}) {
  const days = getCalendarDays(month)
  const today = new Date()
  const weekdays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

  return (
    <div>
      <div className="grid grid-cols-7 mb-2">
        {weekdays.map(day => (
          <div
            key={day}
            className={`text-center font-semibold ${compact ? 'text-[10px]' : 'text-xs'} py-2`}
            style={{ color: 'var(--muted)' }}
          >
            {compact ? day.slice(0, 1) : day}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-y-1">
        {days.map(day => {
          const key = dateKey(day)
          const dayTasks = tasks.filter(task =>
            task.dueDate && String(task.dueDate).slice(0, 10) === key
          )
          const inMonth = day.getMonth() === month.getMonth()
          const isToday = sameDay(day, today)
          const isSelected = selectedDate === key

          return (
            <button
              key={key}
              type="button"
              onClick={() => onSelect(key)}
              onDragOver={event => event.preventDefault()}
              onDrop={event => {
                event.preventDefault()
                const taskId = event.dataTransfer.getData('text/plain')
                if (taskId) onDropTask(taskId, key)
              }}
              onDoubleClick={() => onAddTask(key)}
              title={`${key}${dayTasks.length ? ` · ${dayTasks.length} task(s)` : ''}. Double-click to add a task.`}
              className={`relative flex flex-col items-center justify-start rounded-xl transition hover:bg-[var(--blue-light)] ${
                compact ? 'min-h-[42px] pt-1' : 'min-h-[76px] pt-2'
              }`}
              style={{
                background: isSelected ? 'var(--blue-light)' : 'transparent',
                outline: isToday ? '1.5px solid var(--primary)' : 'none',
                opacity: inMonth ? 1 : 0.35,
              }}
            >
              <span
                className={`${compact ? 'text-xs w-6 h-6' : 'text-sm w-8 h-8'} flex items-center justify-center rounded-full font-semibold`}
                style={{
                  background: isToday ? 'var(--primary)' : 'transparent',
                  color: isToday ? '#fff' : 'var(--text)',
                }}
              >
                {day.getDate()}
              </span>

              {dayTasks.length > 0 && (
                <span className="flex items-center justify-center gap-0.5 mt-1">
                  {dayTasks.slice(0, compact ? 3 : 4).map((task, index) => (
                    <span
                      key={task._id || index}
                      className="w-1.5 h-1.5 rounded-full"
                      style={{
                        background: task.completed
                          ? 'var(--primary)'
                          : task.priority === 'High'
                            ? 'var(--terracotta)'
                            : 'var(--caramel)',
                      }}
                    />
                  ))}
                  {dayTasks.length > (compact ? 3 : 4) && (
                    <span className="text-[8px]" style={{ color: 'var(--muted)' }}>+</span>
                  )}
                </span>
              )}
            </button>
          )
        })}
      </div>
    </div>
  )
}

function Dashboard() {
  const navigate = useNavigate()
  const location = useLocation()
  const { user, logout } = useAuth()

  const [theme, setTheme] = useState(
    () => localStorage.getItem('pinglist-theme') || 'light'
  )

  const [tasks, setTasks] = useState([])

  const [checklistItems, setChecklistItems] = useState([])
  const [newChecklistItem, setNewChecklistItem] = useState('')
  const [checklistLoading, setChecklistLoading] = useState(true)
  const [savingChecklist, setSavingChecklist] = useState(false)

  const [filter, setFilter] = useState('All')
  const [categoryFilter, setCategoryFilter] = useState('All')
  const [priorityFilter, setPriorityFilter] = useState('All')
  const [sortBy, setSortBy] = useState('newest')
  const [search, setSearch] = useState('')

  const [showForm, setShowForm] = useState(false)
  const [editingTask, setEditingTask] = useState(null)
  const [taskTitle, setTaskTitle] = useState('')
  const [description, setDescription] = useState('')
  const [category, setCategory] = useState('Personal')
  const [customCategory, setCustomCategory] = useState('')
  const [priority, setPriority] = useState('Medium')
  const [dueDate, setDueDate] = useState('')

  const [currentTime, setCurrentTime] = useState(new Date())
  const [showProfile, setShowProfile] = useState(false)
  const [loadingTasks, setLoadingTasks] = useState(true)
  const [savingTask, setSavingTask] = useState(false)
  const [taskError, setTaskError] = useState('')

  const [activePage, setActivePage] = useState(
    location.search.includes('view=calendar') ? 'Calendar' : 'Home'
  )

  const [calendarMonth, setCalendarMonth] = useState(
    () => new Date(new Date().getFullYear(), new Date().getMonth(), 1)
  )
  const [selectedDate, setSelectedDate] = useState(dateKey(new Date()))
  const [movingTask, setMovingTask] = useState(false)

  // Keep Dashboard view in sync with the shared sidebar navigation
  useEffect(() => {
    setActivePage(
      location.search.includes('view=calendar') ? 'Calendar' : 'Home'
    )
  }, [location.search])

  const userName = user?.name || 'there'
  const firstName = userName.split(' ')[0]

  const initials = userName.trim().split(/\s+/).filter(Boolean)
    .slice(0, 2).map(part => part[0].toUpperCase()).join('')

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  useEffect(() => {
    const fetchTasks = async () => {
      try {
        setLoadingTasks(true)
        setTaskError('')
        const response = await api.get('/tasks')
        setTasks(Array.isArray(response.data) ? response.data : [])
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

  useEffect(() => {
    const fetchChecklist = async () => {
      try {
        const response = await api.get('/checklist')
        setChecklistItems(Array.isArray(response.data) ? response.data : [])
      } catch (error) {
        console.error('Failed to fetch checklist:', error)
      } finally {
        setChecklistLoading(false)
      }
    }

    fetchChecklist()
  }, [])

  const addChecklistItem = async event => {
    event.preventDefault()

    const title = newChecklistItem.trim()
    if (!title || savingChecklist) return

    try {
      setSavingChecklist(true)
      const response = await api.post('/checklist', { title })
      setChecklistItems(previous => [response.data, ...previous])
      setNewChecklistItem('')
    } catch (error) {
      console.error('Failed to add checklist item:', error)
      alert(error.response?.data?.message || 'Unable to add checklist item.')
    } finally {
      setSavingChecklist(false)
    }
  }

  const toggleChecklistItem = async item => {
    try {
      const response = await api.put(`/checklist/${item._id}`, {
        completed: !item.completed,
      })

      setChecklistItems(previous =>
        previous.map(current =>
          current._id === item._id ? response.data : current
        )
      )
    } catch (error) {
      console.error('Failed to update checklist item:', error)
      alert(error.response?.data?.message || 'Unable to update checklist item.')
    }
  }

  const deleteChecklistItem = async id => {
    try {
      await api.delete(`/checklist/${id}`)
      setChecklistItems(previous =>
        previous.filter(item => item._id !== id)
      )
    } catch (error) {
      console.error('Failed to delete checklist item:', error)
      alert(error.response?.data?.message || 'Unable to delete checklist item.')
    }
  }

  const completedChecklist = checklistItems.filter(item => item.completed).length

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    localStorage.setItem('pinglist-theme', theme)
  }, [theme])

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000)
    return () => clearInterval(timer)
  }, [])

  const date = currentTime.toLocaleDateString('en-US', {
    weekday: 'long', month: 'long', day: 'numeric',
  })

  function isOverdue(value, isCompleted) {
    if (!value || isCompleted) return false
    const deadline = parseDate(value)
    if (!deadline) return false
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    return deadline < today
  }

  const completed = tasks.filter(task => task.completed).length
  const pending = tasks.length - completed
  const overdue = tasks.filter(task => isOverdue(task.dueDate, task.completed)).length
  const progress = tasks.length
    ? Math.round((completed / tasks.length) * 100)
    : 0

  const priorityStyle = {
    High: 'bg-[#F8E6E0] text-[#A8432F]',
    Medium: 'bg-[#F5ECD9] text-[#8F5A14]',
    Low: 'bg-[#E7EEE3] text-[#4A6B4F]',
  }

  const availableCategories = useMemo(() => {
    const customCategories = tasks.map(task => task.category).filter(Boolean)
    return [...new Set([...categories, ...customCategories])]
      .sort((a, b) => a.localeCompare(b))
  }, [tasks])

  const filteredTasks = useMemo(() => {
    const searchText = search.trim().toLowerCase()

    const result = tasks.filter(task => {
      const matchesStatus = filter === 'All' ||
        (filter === 'Completed' && task.completed) ||
        (filter === 'Pending' && !task.completed)

      const matchesCategory =
        categoryFilter === 'All' || task.category === categoryFilter

      const matchesPriority =
        priorityFilter === 'All' ||
        (task.priority || 'Medium') === priorityFilter

      const matchesSearch =
        (task.title || '').toLowerCase().includes(searchText) ||
        (task.description || '').toLowerCase().includes(searchText) ||
        (task.category || '').toLowerCase().includes(searchText)

      return matchesStatus && matchesCategory &&
        matchesPriority && matchesSearch
    })

    result.sort((a, b) => {
      const dateA = new Date(a.createdAt || 0).getTime()
      const dateB = new Date(b.createdAt || 0).getTime()
      const dueA = a.dueDate ? new Date(a.dueDate).getTime() : null
      const dueB = b.dueDate ? new Date(b.dueDate).getTime() : null

      switch (sortBy) {
        case 'oldest':
          return dateA - dateB
        case 'deadlineSoonest':
          if (dueA === null && dueB === null) return 0
          if (dueA === null) return 1
          if (dueB === null) return -1
          return dueA - dueB
        case 'deadlineLatest':
          if (dueA === null && dueB === null) return 0
          if (dueA === null) return 1
          if (dueB === null) return -1
          return dueB - dueA
        default:
          return dateB - dateA
      }
    })

    return result
  }, [tasks, filter, categoryFilter, priorityFilter, search, sortBy])

  const clearFilters = () => {
    setFilter('All')
    setCategoryFilter('All')
    setPriorityFilter('All')
    setSortBy('newest')
    setSearch('')
  }

  const hasActiveFilters = filter !== 'All' ||
    categoryFilter !== 'All' ||
    priorityFilter !== 'All' ||
    sortBy !== 'newest' ||
    search.trim() !== ''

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

  const openNewTask = (prefilledDate = '') => {
    resetForm()
    setDueDate(prefilledDate)
    setTaskError('')
    setShowForm(true)
  }

  const openEditTask = task => {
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
    setDueDate(task.dueDate ? String(task.dueDate).slice(0, 10) : '')
    setTaskError('')
    setShowForm(true)
  }

  const saveTask = async event => {
    event.preventDefault()
    if (!taskTitle.trim()) return

    const finalCategory = category === 'Custom'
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

        setTasks(previous => previous.map(task =>
          task._id === editingTask._id ? response.data : task
        ))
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

  const toggleTask = async id => {
    try {
      setTaskError('')
      const task = tasks.find(item => item._id === id)
      if (!task) return

      const response = await api.put(`/tasks/${id}`, {
        completed: !task.completed,
      })

      setTasks(previous =>
        previous.map(item => item._id === id ? response.data : item)
      )
    } catch (error) {
      console.error('Unable to update task:', error)
      setTaskError(
        error.response?.data?.message ||
        'Unable to update task. Please try again.'
      )
    }
  }

  const deleteTask = async id => {
    if (!window.confirm('Are you sure you want to delete this task?')) return

    try {
      setTaskError('')
      await api.delete(`/tasks/${id}`)
      setTasks(previous => previous.filter(task => task._id !== id))
    } catch (error) {
      console.error('Unable to delete task:', error)
      setTaskError(
        error.response?.data?.message ||
        'Unable to delete task. Please try again.'
      )
    }
  }

  const moveTaskToDate = async (taskId, newDate) => {
    const task = tasks.find(item => item._id === taskId)

    if (!task || String(task.dueDate || '').slice(0, 10) === newDate) return

    try {
      setMovingTask(true)
      setTaskError('')

      const response = await api.put(`/tasks/${taskId}`, {
        dueDate: newDate,
      })

      setTasks(previous => previous.map(item =>
        item._id === taskId ? response.data : item
      ))
    } catch (error) {
      console.error('Unable to move task:', error)
      setTaskError(
        error.response?.data?.message ||
        'Unable to move this task. Please try again.'
      )
    } finally {
      setMovingTask(false)
    }
  }

  const selectedDayTasks = tasks
    .filter(task =>
      task.dueDate &&
      String(task.dueDate).slice(0, 10) === selectedDate
    )
    .sort((a, b) => Number(a.completed) - Number(b.completed))

  const todayKey = dateKey(new Date())

  const tomorrow = new Date()
  tomorrow.setDate(tomorrow.getDate() + 1)

  const tomorrowKey = dateKey(tomorrow)

  const tomorrowTasks = tasks.filter(task =>
    task.dueDate &&
    String(task.dueDate).slice(0, 10) === tomorrowKey
  )

  const changeMonth = amount => {
    setCalendarMonth(previous =>
      new Date(previous.getFullYear(), previous.getMonth() + amount, 1)
    )
  }

  const selectCalendarDate = key => {
    setSelectedDate(key)
    const date = parseDate(key)

    if (date) {
      setCalendarMonth(new Date(date.getFullYear(), date.getMonth(), 1))
    }
  }

  const renderTask = task => {
    const taskOverdue = isOverdue(task.dueDate, task.completed)

    return (
      <div
        key={task._id}
        draggable
        onDragStart={event => {
          event.dataTransfer.setData('text/plain', task._id)
          event.dataTransfer.effectAllowed = 'move'
        }}
        className="flex flex-col sm:flex-row sm:items-center gap-3 p-4 rounded-xl border transition hover:shadow-sm"
        style={{
          borderColor: taskOverdue ? 'var(--terracotta)' : 'var(--border)',
          background: taskOverdue
            ? 'rgba(168,67,47,0.035)'
            : 'transparent',
        }}
      >
        <div className="flex items-start gap-3 flex-1 min-w-0">
          <GripVertical
            size={16}
            className="mt-1 shrink-0 cursor-grab"
            style={{ color: 'var(--muted)' }}
          />

          <button
            onClick={() => toggleTask(task._id)}
            aria-label="Toggle task completion"
            className="mt-0.5 shrink-0"
          >
            {task.completed
              ? <CheckCircle2 size={21} style={{ color: 'var(--primary)' }} />
              : <Circle size={21} style={{ color: 'var(--muted)' }} />}
          </button>

          <div className="min-w-0 flex-1">
            <p className={`text-sm font-semibold ${task.completed ? 'line-through opacity-50' : ''}`}>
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
                <Tag size={11} /> {task.category || 'Personal'}
              </span>

              {task.dueDate && (
                <span
                  className="inline-flex items-center gap-1 text-xs"
                  style={{
                    color: taskOverdue
                      ? 'var(--terracotta)'
                      : 'var(--muted)',
                  }}
                >
                  {taskOverdue
                    ? <AlertCircle size={12} />
                    : <CalendarDays size={12} />}
                  {taskOverdue ? 'Overdue · ' : 'Due · '}
                  {formatDate(task.dueDate)}
                </span>
              )}

              {taskOverdue && (
                <span
                  className="text-xs px-2 py-1 rounded-full font-semibold"
                  style={{
                    background: 'rgba(168,67,47,0.12)',
                    color: 'var(--terracotta)',
                  }}
                >
                  Needs attention
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between sm:justify-end gap-2 pl-8 sm:pl-0">
          <span className={`text-xs px-2.5 py-1 rounded-full ${priorityStyle[task.priority] || priorityStyle.Medium}`}>
            {task.priority || 'Medium'}
          </span>

          <button
            onClick={() => openEditTask(task)}
            className="p-2 rounded-lg"
            style={{ color: 'var(--primary)' }}
            aria-label="Edit task"
          >
            <Pencil size={16} />
          </button>

          <button
            onClick={() => deleteTask(task._id)}
            className="p-2 rounded-lg"
            style={{ color: 'var(--terracotta)' }}
            aria-label="Delete task"
          >
            <Trash2 size={16} />
          </button>
        </div>
      </div>
    )
  }

  const calendarHeader = compact => (
    <div className="flex items-center justify-between mb-3">
      <div>
        <h3 className="font-bold">{monthLabel(calendarMonth)}</h3>

        {compact && (
          <p
            className="text-[11px] mt-1"
            style={{ color: 'var(--muted)' }}
          >
            Your month at a glance
          </p>
        )}
      </div>

      <div className="flex items-center gap-1">
        <button
          onClick={() => changeMonth(-1)}
          className="p-2 rounded-lg hover:bg-[var(--blue-light)]"
          aria-label="Previous month"
        >
          <ChevronLeft size={17} />
        </button>

        <button
          onClick={() => {
            const now = new Date()
            setCalendarMonth(
              new Date(now.getFullYear(), now.getMonth(), 1)
            )
            setSelectedDate(todayKey)
          }}
          className="text-xs font-semibold px-2 py-1 rounded-lg"
          style={{ color: 'var(--primary)' }}
        >
          Today
        </button>

        <button
          onClick={() => changeMonth(1)}
          className="p-2 rounded-lg hover:bg-[var(--blue-light)]"
          aria-label="Next month"
        >
          <ChevronRight size={17} />
        </button>
      </div>
    </div>
  )

  return (
    <div className="w-full" style={{ color: 'var(--text)' }}>
      <div className="w-full">

        {/* MAIN APP */}
        <main className="flex-1 min-w-0">

          {/* TOP BAR */}
          <header className="flex items-center justify-between mb-7 gap-3">
            <div>
              <p className="text-xs" style={{ color: 'var(--muted)' }}>
                {date}
              </p>

              <p className="text-sm font-semibold tabular-nums">
                {currentTime.toLocaleTimeString('en-GB', {
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
                className="w-10 h-10 rounded-full flex items-center justify-center border"
                style={{
                  borderColor: 'var(--border)',
                  background: 'var(--surface)',
                }}
                aria-label="Toggle theme"
              >
                {theme === 'light'
                  ? <Moon size={18} />
                  : <Sun size={18} />}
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

              <div className="relative">
                <button
                  onClick={() => setShowProfile(!showProfile)}
                  className="flex items-center gap-2 rounded-full p-1"
                  aria-label="Open profile menu"
                >
                  <div
                    className="w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm"
                    style={{
                      background: 'var(--blue-medium)',
                      color: 'var(--chocolate)',
                    }}
                  >
                    {initials || 'U'}
                  </div>

                  <ChevronDown
                    size={15}
                    className="hidden sm:block"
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
                    <div className="p-2 mb-2">
                      <p className="font-semibold text-sm">{userName}</p>
                      <p
                        className="text-xs truncate"
                        style={{ color: 'var(--muted)' }}
                      >
                        {user?.email}
                      </p>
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
                      <KeyRound size={17} /> Change password
                    </button>

                    <button
                      onClick={() => {
                        setShowProfile(false)
                        handleLogout()
                      }}
                      className="w-full flex items-center gap-3 rounded-xl p-3 text-sm font-semibold"
                      style={{ color: 'var(--terracotta)' }}
                    >
                      <LogOut size={17} /> Log out
                    </button>
                  </div>
                )}
              </div>
            </div>
          </header>

          {activePage === 'Home' ? (
            <>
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
                  <p
                    className="text-sm font-semibold mb-2"
                    style={{ color: 'var(--primary)' }}
                  >
                    GOOD TO SEE YOU, {firstName.toUpperCase()}!
                  </p>

                  <h2 className="text-3xl sm:text-4xl font-bold tracking-tight mb-3">
                    Make today{' '}
                    <span style={{ color: 'var(--primary)' }}>count.</span>
                  </h2>

                  <p
                    className="text-sm sm:text-base leading-relaxed max-w-lg"
                    style={{ color: 'var(--muted)' }}
                  >
                    A fresh start, a clear mind and a little progress.
                    Let's make room for what matters.
                  </p>

                  <button
                    onClick={() => openNewTask()}
                    className="mt-6 px-5 py-3 rounded-xl text-sm font-semibold flex items-center gap-2"
                    style={{
                      background: 'var(--primary)',
                      color: '#fff',
                    }}
                  >
                    <Plus size={18} /> Add a task
                  </button>
                </div>

                <div
                  className="hidden lg:flex absolute right-16 bottom-8 items-center justify-center w-36 h-36 rounded-full"
                  style={{
                    background: 'var(--blue-light)',
                    color: 'var(--blue-dark)',
                  }}
                >
                  <Sparkles size={65} strokeWidth={1} />
                </div>
              </section>

              {/* STATS */}
              <section className="grid grid-cols-2 xl:grid-cols-4 gap-3 mb-6">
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
                    description: `${progress}% completed`,
                    icon: <CheckCircle2 size={19} style={{ color: 'var(--primary)' }} />,
                  },
                  {
                    label: 'Overdue',
                    value: overdue,
                    description: 'Past their deadline',
                    icon: <AlertCircle size={19} style={{ color: 'var(--terracotta)' }} />,
                  },
                ].map(item => (
                  <div
                    key={item.label}
                    className="rounded-2xl p-4 border"
                    style={{
                      background: 'var(--surface)',
                      borderColor: 'var(--border)',
                    }}
                  >
                    <div className="flex justify-between items-center mb-4">
                      <span className="text-sm" style={{ color: 'var(--muted)' }}>
                        {item.label}
                      </span>
                      {item.icon}
                    </div>

                    <div className="text-3xl font-bold">{item.value}</div>

                    <p
                      className="text-xs mt-2"
                      style={{ color: 'var(--muted)' }}
                    >
                      {item.description}
                    </p>
                  </div>
                ))}
              </section>

              {/* TASKS + RIGHT COLUMN */}
              <section className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_310px] gap-5">
                <div
                  className="rounded-2xl p-5 sm:p-6 border min-w-0"
                  style={{
                    background: 'var(--surface)',
                    borderColor: 'var(--border)',
                  }}
                >
                  <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
                    <div>
                      <h3 className="text-lg font-bold">Your tasks</h3>
                      <p
                        className="text-xs mt-1"
                        style={{ color: 'var(--muted)' }}
                      >
                        Keep your priorities close.
                      </p>
                    </div>

                    <button
                      onClick={() => openNewTask()}
                      className="flex items-center gap-1 text-sm font-semibold"
                      style={{ color: 'var(--primary)' }}
                    >
                      <Plus size={17} /> New task
                    </button>
                  </div>

                  <div
                    className="flex items-center gap-2 rounded-xl px-3 py-3 mb-4 border"
                    style={{ borderColor: 'var(--border)' }}
                  >
                    <Search size={17} style={{ color: 'var(--muted)' }} />

                    <input
                      value={search}
                      onChange={event => setSearch(event.target.value)}
                      placeholder="Search tasks, descriptions, categories..."
                      className="bg-transparent outline-none text-sm w-full"
                    />

                    {search && (
                      <button
                        onClick={() => setSearch('')}
                        aria-label="Clear search"
                      >
                        <X size={16} />
                      </button>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                    <div className="flex flex-wrap gap-1">
                      {['All', 'Pending', 'Completed'].map(item => (
                        <button
                          key={item}
                          onClick={() => setFilter(item)}
                          className="px-3 py-2 rounded-lg text-xs font-medium"
                          style={{
                            background: filter === item
                              ? 'var(--primary)'
                              : 'var(--sidebar)',
                            color: filter === item ? '#fff' : 'var(--muted)',
                          }}
                        >
                          {item}
                        </button>
                      ))}
                    </div>

                    {hasActiveFilters && (
                      <button
                        onClick={clearFilters}
                        className="flex items-center gap-1 text-xs font-semibold"
                        style={{ color: 'var(--terracotta)' }}
                      >
                        <RotateCcw size={13} /> Clear filters
                      </button>
                    )}
                  </div>

                  <div
                    className="rounded-xl p-4 mb-5"
                    style={{ background: 'var(--sidebar)' }}
                  >
                    <div className="flex items-center gap-2 mb-3">
                      <SlidersHorizontal
                        size={16}
                        style={{ color: 'var(--primary)' }}
                      />
                      <span className="text-xs font-bold uppercase tracking-wider">
                        Refine your tasks
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <label
                        className="text-xs font-semibold"
                        style={{ color: 'var(--muted)' }}
                      >
                        Category
                        <select
                          value={categoryFilter}
                          onChange={event => setCategoryFilter(event.target.value)}
                          className="w-full rounded-lg border p-2.5 text-sm mt-2 outline-none"
                          style={{
                            background: 'var(--surface)',
                            borderColor: 'var(--border)',
                            color: 'var(--text)',
                          }}
                        >
                          <option value="All">All categories</option>
                          {availableCategories.map(item => (
                            <option key={item} value={item}>{item}</option>
                          ))}
                        </select>
                      </label>

                      <label
                        className="text-xs font-semibold"
                        style={{ color: 'var(--muted)' }}
                      >
                        Priority
                        <select
                          value={priorityFilter}
                          onChange={event => setPriorityFilter(event.target.value)}
                          className="w-full rounded-lg border p-2.5 text-sm mt-2 outline-none"
                          style={{
                            background: 'var(--surface)',
                            borderColor: 'var(--border)',
                            color: 'var(--text)',
                          }}
                        >
                          <option value="All">All priorities</option>
                          <option value="High">High priority</option>
                          <option value="Medium">Medium priority</option>
                          <option value="Low">Low priority</option>
                        </select>
                      </label>

                      <label
                        className="text-xs font-semibold"
                        style={{ color: 'var(--muted)' }}
                      >
                        Sort by
                        <select
                          value={sortBy}
                          onChange={event => setSortBy(event.target.value)}
                          className="w-full rounded-lg border p-2.5 text-sm mt-2 outline-none"
                          style={{
                            background: 'var(--surface)',
                            borderColor: 'var(--border)',
                            color: 'var(--text)',
                          }}
                        >
                          <option value="newest">Newest first</option>
                          <option value="oldest">Oldest first</option>
                          <option value="deadlineSoonest">Deadline: Soonest</option>
                          <option value="deadlineLatest">Deadline: Latest</option>
                        </select>
                      </label>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-3 mb-4">
                    <p className="text-xs" style={{ color: 'var(--muted)' }}>
                      Showing <strong>{filteredTasks.length}</strong> of{' '}
                      <strong>{tasks.length}</strong> tasks
                    </p>

                    <div
                      className="flex items-center gap-1 text-xs"
                      style={{ color: 'var(--muted)' }}
                    >
                      <ArrowDownUp size={13} />
                      {sortBy === 'newest'
                        ? 'Newest first'
                        : sortBy === 'oldest'
                          ? 'Oldest first'
                          : sortBy === 'deadlineSoonest'
                            ? 'Soonest deadline'
                            : 'Latest deadline'}
                    </div>
                  </div>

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

                  {loadingTasks ? (
                    <div
                      className="py-12 text-center text-sm"
                      style={{ color: 'var(--muted)' }}
                    >
                      Loading your tasks...
                    </div>
                  ) : filteredTasks.length === 0 ? (
                    <div className="py-12 text-center">
                      <div
                        className="mx-auto w-14 h-14 rounded-2xl flex items-center justify-center mb-4"
                        style={{ background: 'var(--sidebar)' }}
                      >
                        <Sparkles size={25} style={{ color: 'var(--primary)' }} />
                      </div>

                      <h4 className="font-semibold mb-2">
                        {tasks.length === 0
                          ? 'A clean slate.'
                          : 'No matching tasks.'}
                      </h4>

                      <p
                        className="text-sm mb-4"
                        style={{ color: 'var(--muted)' }}
                      >
                        {tasks.length === 0
                          ? 'You have no tasks yet. Add your first one!'
                          : 'Try changing your filters or search terms.'}
                      </p>

                      {hasActiveFilters ? (
                        <button
                          onClick={clearFilters}
                          className="text-sm font-semibold"
                          style={{ color: 'var(--primary)' }}
                        >
                          Clear all filters
                        </button>
                      ) : (
                        <button
                          onClick={() => openNewTask()}
                          className="text-sm font-semibold"
                          style={{ color: 'var(--primary)' }}
                        >
                          + Create your first task
                        </button>
                      )}
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {filteredTasks.map(renderTask)}
                    </div>
                  )}
                </div>

                {/* RIGHT COLUMN */}
                <aside className="space-y-5">

                  {/* MINI CALENDAR */}
                  <div
                    className="rounded-2xl p-5 border h-fit"
                    style={{
                      background: 'var(--surface)',
                      borderColor: 'var(--border)',
                    }}
                  >
                    {calendarHeader(true)}

                    <CalendarGrid
                      compact
                      month={calendarMonth}
                      tasks={tasks}
                      selectedDate={selectedDate}
                      onSelect={selectCalendarDate}
                      onDropTask={moveTaskToDate}
                      onAddTask={openNewTask}
                    />

                    <div
                      className="flex flex-wrap gap-3 mt-4 text-[10px]"
                      style={{ color: 'var(--muted)' }}
                    >
                      <span className="flex items-center gap-1">
                        <span
                          className="w-2 h-2 rounded-full"
                          style={{ background: 'var(--terracotta)' }}
                        />
                        High priority
                      </span>

                      <span className="flex items-center gap-1">
                        <span
                          className="w-2 h-2 rounded-full"
                          style={{ background: 'var(--caramel)' }}
                        />
                        Pending
                      </span>

                      <span className="flex items-center gap-1">
                        <span
                          className="w-2 h-2 rounded-full"
                          style={{ background: 'var(--primary)' }}
                        />
                        Completed
                      </span>
                    </div>

                    <button
                      onClick={() => navigate('/dashboard?view=calendar')}
                      className="w-full mt-4 rounded-xl py-3 text-sm font-semibold"
                      style={{
                        background: 'var(--blue-light)',
                        color: 'var(--primary)',
                      }}
                    >
                      Open full calendar{' '}
                      <ArrowUpRight size={15} className="inline ml-1" />
                    </button>
                  </div>

                  {/* PROGRESS */}
                  <div
                    className="rounded-2xl p-5 border"
                    style={{
                      background: 'var(--surface)',
                      borderColor: 'var(--border)',
                    }}
                  >
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="font-bold">Your progress</h3>
                      <ArrowUpRight size={19} style={{ color: 'var(--primary)' }} />
                    </div>

                    <div className="flex items-center justify-center py-3">
                      <div
                        className="w-36 h-36 rounded-full flex items-center justify-center"
                        style={{
                          background: `conic-gradient(var(--primary) ${progress * 3.6}deg, var(--sidebar) 0deg)`,
                        }}
                      >
                        <div
                          className="w-28 h-28 rounded-full flex flex-col items-center justify-center"
                          style={{ background: 'var(--surface)' }}
                        >
                          <span className="text-3xl font-bold">{progress}%</span>
                          <span
                            className="text-xs"
                            style={{ color: 'var(--muted)' }}
                          >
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

                      <div className="flex justify-between text-sm">
                        <span style={{ color: 'var(--muted)' }}>Overdue</span>
                        <strong
                          style={{
                            color: overdue
                              ? 'var(--terracotta)'
                              : 'var(--text)',
                          }}
                        >
                          {overdue}
                        </strong>
                      </div>
                    </div>
                  </div>

                  {/* QUICK CHECKLIST WIDGET */}
                  <div
                    className="rounded-2xl p-5 border"
                    style={{
                      background: 'var(--surface)',
                      borderColor: 'var(--border)',
                    }}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <ListChecks
                          size={19}
                          style={{ color: 'var(--primary)' }}
                        />
                        <h3 className="font-bold">Quick Checklist</h3>
                      </div>

                      <span
                        className="text-xs font-semibold px-2 py-1 rounded-full"
                        style={{
                          background: 'var(--blue-light)',
                          color: 'var(--primary)',
                        }}
                      >
                        {completedChecklist}/{checklistItems.length}
                      </span>
                    </div>

                    <p
                      className="text-xs mb-4"
                      style={{ color: 'var(--muted)' }}
                    >
                      Little things to remember.
                    </p>

                    <form
                      onSubmit={addChecklistItem}
                      className="flex items-center gap-2 mb-4"
                    >
                      <input
                        type="text"
                        value={newChecklistItem}
                        onChange={event => setNewChecklistItem(event.target.value)}
                        placeholder="Add a quick item..."
                        maxLength={150}
                        className="min-w-0 flex-1 rounded-xl border px-3 py-2.5 text-xs outline-none"
                        style={{
                          background: 'var(--background)',
                          borderColor: 'var(--border)',
                          color: 'var(--text)',
                        }}
                      />

                      <button
                        type="submit"
                        disabled={!newChecklistItem.trim() || savingChecklist}
                        aria-label="Add checklist item"
                        className="w-9 h-9 shrink-0 rounded-xl flex items-center justify-center disabled:opacity-40"
                        style={{
                          background: 'var(--primary)',
                          color: '#fff',
                        }}
                      >
                        {savingChecklist
                          ? <span className="text-xs">...</span>
                          : <Plus size={17} />}
                      </button>
                    </form>

                    {checklistLoading ? (
                      <p
                        className="text-xs py-4 text-center"
                        style={{ color: 'var(--muted)' }}
                      >
                        Loading checklist...
                      </p>
                    ) : checklistItems.length === 0 ? (
                      <div
                        className="text-center py-5 rounded-xl"
                        style={{ background: 'var(--sidebar)' }}
                      >
                        <CheckCircle2
                          size={23}
                          className="mx-auto mb-2"
                          style={{ color: 'var(--primary)' }}
                        />
                        <p className="text-xs font-semibold">
                          Nothing on your checklist yet.
                        </p>
                        <p
                          className="text-[11px] mt-1"
                          style={{ color: 'var(--muted)' }}
                        >
                          Add a little reminder above.
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                        {checklistItems.map(item => (
                          <div
                            key={item._id}
                            className="group flex items-center gap-2 rounded-xl p-2.5 transition"
                            style={{ background: 'var(--sidebar)' }}
                          >
                            <button
                              type="button"
                              onClick={() => toggleChecklistItem(item)}
                              aria-label={
                                item.completed
                                  ? 'Mark as incomplete'
                                  : 'Mark as complete'
                              }
                              className="shrink-0"
                            >
                              {item.completed
                                ? <CheckCircle2 size={17} style={{ color: 'var(--primary)' }} />
                                : <Circle size={17} style={{ color: 'var(--muted)' }} />}
                            </button>

                            <span
                              className={`min-w-0 flex-1 text-xs break-words ${
                                item.completed
                                  ? 'line-through opacity-50'
                                  : 'font-medium'
                              }`}
                            >
                              {item.title}
                            </span>

                            <button
                              type="button"
                              onClick={() => deleteChecklistItem(item._id)}
                              aria-label="Delete checklist item"
                              className="shrink-0 p-1 rounded-lg opacity-70 hover:opacity-100"
                              style={{ color: 'var(--terracotta)' }}
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}

                    {checklistItems.length > 0 && (
                      <div
                        className="mt-4 pt-3 border-t"
                        style={{ borderColor: 'var(--border)' }}
                      >
                        <div
                          className="flex justify-between text-[11px] mb-2"
                          style={{ color: 'var(--muted)' }}
                        >
                          <span>Your progress</span>
                          <span>
                            {Math.round(
                              (completedChecklist / checklistItems.length) * 100
                            )}%
                          </span>
                        </div>

                        <div
                          className="h-1.5 rounded-full overflow-hidden"
                          style={{ background: 'var(--sidebar)' }}
                        >
                          <div
                            className="h-full rounded-full transition-all duration-300"
                            style={{
                              width: `${
                                (completedChecklist / checklistItems.length) * 100
                              }%`,
                              background: 'var(--primary)',
                            }}
                          />
                        </div>
                      </div>
                    )}
                  </div>

                  {/* TOMORROW */}
                  <div
                    className="rounded-2xl p-5 border"
                    style={{
                      background: 'var(--blue-light)',
                      borderColor: 'var(--border)',
                    }}
                  >
                    <p
                      className="text-xs font-bold uppercase tracking-wider mb-2"
                      style={{ color: 'var(--primary)' }}
                    >
                      Tomorrow at a glance
                    </p>

                    <p className="text-2xl font-bold mb-1">
                      {tomorrowTasks.length} tasks
                    </p>

                    <p
                      className="text-xs mb-3"
                      style={{ color: 'var(--muted)' }}
                    >
                      {tomorrow.toLocaleDateString('en-IN', {
                        weekday: 'long',
                        day: 'numeric',
                        month: 'short',
                      })}
                    </p>

                    {tomorrowTasks.length
                      ? tomorrowTasks.slice(0, 3).map(task => (
                        <p key={task._id} className="text-xs py-1 truncate">
                          · {task.title}
                        </p>
                      ))
                      : (
                        <p
                          className="text-xs"
                          style={{ color: 'var(--muted)' }}
                        >
                          Nothing scheduled yet. Enjoy the breathing room.
                        </p>
                      )}
                  </div>
                </aside>
              </section>
            </>
          ) : (
            /* FULL CALENDAR PAGE */
            <section
              className="rounded-2xl p-5 sm:p-7 border"
              style={{
                background: 'var(--surface)',
                borderColor: 'var(--border)',
              }}
            >
              <div className="flex flex-wrap items-start justify-between gap-4 mb-6">
                <div>
                  <p
                    className="text-xs font-semibold uppercase tracking-widest mb-2"
                    style={{ color: 'var(--primary)' }}
                  >
                    Your schedule
                  </p>

                  <h2 className="text-3xl font-bold">Calendar</h2>

                  <p
                    className="text-sm mt-2"
                    style={{ color: 'var(--muted)' }}
                  >
                    A little structure, a little breathing room.
                  </p>
                </div>

                <button
                  onClick={() => openNewTask(selectedDate)}
                  className="flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold"
                  style={{
                    background: 'var(--primary)',
                    color: '#fff',
                  }}
                >
                  <Plus size={17} /> Add task to date
                </button>
              </div>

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

              <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_300px] gap-6">
                <div className="min-w-0">
                  {calendarHeader(false)}

                  <CalendarGrid
                    month={calendarMonth}
                    tasks={tasks}
                    selectedDate={selectedDate}
                    onSelect={setSelectedDate}
                    onDropTask={moveTaskToDate}
                    onAddTask={openNewTask}
                  />

                  <div
                    className="flex flex-wrap gap-4 mt-5 text-xs"
                    style={{ color: 'var(--muted)' }}
                  >
                    <span className="flex items-center gap-2">
                      <span
                        className="w-2 h-2 rounded-full"
                        style={{ background: 'var(--terracotta)' }}
                      />
                      High priority
                    </span>

                    <span className="flex items-center gap-2">
                      <span
                        className="w-2 h-2 rounded-full"
                        style={{ background: 'var(--caramel)' }}
                      />
                      Pending
                    </span>

                    <span className="flex items-center gap-2">
                      <span
                        className="w-2 h-2 rounded-full"
                        style={{ background: 'var(--primary)' }}
                      />
                      Completed
                    </span>
                  </div>

                  <p
                    className="text-xs mt-4"
                    style={{ color: 'var(--muted)' }}
                  >
                    Tip: Drag a task onto another date to reschedule it.
                    Double-click a date to create a task for it.
                  </p>
                </div>

                <aside
                  className="rounded-2xl p-5 h-fit"
                  style={{ background: 'var(--sidebar)' }}
                >
                  <p
                    className="text-xs font-bold uppercase tracking-wider mb-2"
                    style={{ color: 'var(--primary)' }}
                  >
                    Selected day
                  </p>

                  <h3 className="text-xl font-bold mb-4">
                    {parseDate(selectedDate)?.toLocaleDateString('en-IN', {
                      weekday: 'long',
                      day: 'numeric',
                      month: 'long',
                    })}
                  </h3>

                  <div className="flex items-center justify-between mb-4">
                    <span
                      className="text-xs"
                      style={{ color: 'var(--muted)' }}
                    >
                      {selectedDayTasks.length} scheduled task(s)
                    </span>

                    <button
                      onClick={() => openNewTask(selectedDate)}
                      className="flex items-center gap-1 text-xs font-semibold"
                      style={{ color: 'var(--primary)' }}
                    >
                      <Plus size={14} /> Add
                    </button>
                  </div>

                  {loadingTasks ? (
                    <p
                      className="text-sm"
                      style={{ color: 'var(--muted)' }}
                    >
                      Loading tasks...
                    </p>
                  ) : selectedDayTasks.length === 0 ? (
                    <div className="text-center py-8">
                      <CalendarDays
                        size={28}
                        className="mx-auto mb-3"
                        style={{ color: 'var(--primary)' }}
                      />

                      <p className="text-sm font-semibold">
                        A little open space.
                      </p>

                      <p
                        className="text-xs mt-1"
                        style={{ color: 'var(--muted)' }}
                      >
                        No tasks scheduled for this day.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {selectedDayTasks.map(task => (
                        <div
                          key={task._id}
                          className="rounded-xl p-3"
                          style={{ background: 'var(--surface)' }}
                        >
                          <div className="flex items-start gap-2">
                            <button
                              onClick={() => toggleTask(task._id)}
                              aria-label="Toggle completion"
                              className="mt-0.5"
                            >
                              {task.completed
                                ? <CheckCircle2 size={17} style={{ color: 'var(--primary)' }} />
                                : <Circle size={17} style={{ color: 'var(--muted)' }} />}
                            </button>

                            <div className="min-w-0 flex-1">
                              <p
                                className={`text-sm font-semibold ${
                                  task.completed
                                    ? 'line-through opacity-50'
                                    : ''
                                }`}
                              >
                                {task.title}
                              </p>

                              <p
                                className="text-xs mt-1"
                                style={{ color: 'var(--muted)' }}
                              >
                                {task.category || 'Personal'} · {task.priority || 'Medium'}
                              </p>
                            </div>
                          </div>

                          <div className="flex justify-end gap-2 mt-2">
                            <button
                              onClick={() => openEditTask(task)}
                              className="p-1.5"
                              style={{ color: 'var(--primary)' }}
                              aria-label="Edit task"
                            >
                              <Pencil size={14} />
                            </button>

                            <button
                              onClick={() => deleteTask(task._id)}
                              className="p-1.5"
                              style={{ color: 'var(--terracotta)' }}
                              aria-label="Delete task"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </aside>
              </div>

              {movingTask && (
                <p
                  className="text-xs mt-4"
                  style={{ color: 'var(--primary)' }}
                >
                  Saving your new task date...
                </p>
              )}
            </section>
          )}

          <footer
            className="flex justify-center items-center gap-2 py-8 text-xs"
            style={{ color: 'var(--muted)' }}
          >
            <Sparkles size={14} />
            Made for a little more clarity, every day.
          </footer>
        </main>
      </div>

      {/* CREATE / EDIT TASK MODAL */}
      {showForm && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto"
          style={{ background: 'rgba(20,30,22,0.45)' }}
          onMouseDown={event => {
            if (event.target === event.currentTarget) resetForm()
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

                <p
                  className="text-xs mt-1"
                  style={{ color: 'var(--muted)' }}
                >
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
                <option key={item} value={item}>{item}</option>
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