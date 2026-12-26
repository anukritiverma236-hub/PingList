
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ListChecks,
  Plus,
  CheckCircle2,
  Circle,
  Trash2,
  ArrowLeft,
  RotateCcw,
  Sparkles,
  Loader2,
} from 'lucide-react'
import api from '../api/axios'

function Checklist() {
  const navigate = useNavigate()

  const [items, setItems] = useState([])
  const [newItem, setNewItem] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [filter, setFilter] = useState('All')

  useEffect(() => {
    const fetchItems = async () => {
      try {
        const response = await api.get('/checklist')
        setItems(Array.isArray(response.data) ? response.data : [])
      } catch (err) {
        console.error('Failed to load checklist:', err)
        setError(err.response?.data?.message || 'Unable to load your checklist.')
      } finally {
        setLoading(false)
      }
    }

    fetchItems()
  }, [])

  const addItem = async event => {
    event.preventDefault()

    const title = newItem.trim()
    if (!title || saving) return

    try {
      setSaving(true)
      setError('')

      const response = await api.post('/checklist', { title })

      setItems(previous => [response.data, ...previous])
      setNewItem('')
    } catch (err) {
      console.error('Failed to add checklist item:', err)
      setError(err.response?.data?.message || 'Unable to add this item.')
    } finally {
      setSaving(false)
    }
  }

  const toggleItem = async item => {
    try {
      setError('')

      const response = await api.put(`/checklist/${item._id}`, {
        completed: !item.completed,
      })

      setItems(previous =>
        previous.map(current =>
          current._id === item._id ? response.data : current
        )
      )
    } catch (err) {
      console.error('Failed to update checklist item:', err)
      setError(err.response?.data?.message || 'Unable to update this item.')
    }
  }

  const deleteItem = async id => {
    try {
      setError('')

      await api.delete(`/checklist/${id}`)

      setItems(previous =>
        previous.filter(item => item._id !== id)
      )
    } catch (err) {
      console.error('Failed to delete checklist item:', err)
      setError(err.response?.data?.message || 'Unable to delete this item.')
    }
  }

  const clearCompleted = async () => {
    const completedItems = items.filter(item => item.completed)

    if (!completedItems.length) return

    try {
      setError('')

      await Promise.all(
        completedItems.map(item => api.delete(`/checklist/${item._id}`))
      )

      setItems(previous => previous.filter(item => !item.completed))
    } catch (err) {
      console.error('Failed to clear completed items:', err)
      setError('Some completed items could not be deleted. Please refresh and try again.')
    }
  }

  const completedCount = items.filter(item => item.completed).length
  const pendingCount = items.length - completedCount
  const progress = items.length
    ? Math.round((completedCount / items.length) * 100)
    : 0

  const filteredItems = items.filter(item => {
    if (filter === 'Pending') return !item.completed
    if (filter === 'Completed') return item.completed
    return true
  })

  return (
    <div
      className="min-h-screen p-3 sm:p-5 lg:p-8"
      style={{ background: 'var(--background)', color: 'var(--text)' }}
    >
      <div className="mx-auto max-w-5xl">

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
            <ListChecks size={19} style={{ color: 'var(--primary)' }} />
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
              YOUR LITTLE REMINDERS
            </p>

            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight mb-3">
              Quick Checklist.
            </h1>

            <p
              className="text-sm sm:text-base leading-relaxed max-w-lg"
              style={{ color: 'var(--muted)' }}
            >
              Keep track of the little things that make your day run smoothly.
              Add them, check them off, and enjoy the feeling of getting things done.
            </p>
          </div>

          <div
            className="hidden sm:flex absolute right-12 bottom-8 w-24 h-24 rounded-full items-center justify-center"
            style={{ background: 'var(--blue-light)', color: 'var(--primary)' }}
          >
            <ListChecks size={43} strokeWidth={1.5} />
          </div>
        </section>

        {/* STATS */}
        <section className="grid grid-cols-3 gap-3 mb-6">
          {[
            { label: 'Total items', value: items.length },
            { label: 'To do', value: pendingCount },
            { label: 'Completed', value: completedCount },
          ].map(stat => (
            <div
              key={stat.label}
              className="rounded-2xl p-4 border"
              style={{
                background: 'var(--surface)',
                borderColor: 'var(--border)',
              }}
            >
              <p className="text-xs mb-2" style={{ color: 'var(--muted)' }}>
                {stat.label}
              </p>
              <p className="text-2xl sm:text-3xl font-bold">{stat.value}</p>
            </div>
          ))}
        </section>

        {/* MAIN CONTENT */}
        <section
          className="rounded-2xl p-5 sm:p-7 border"
          style={{
            background: 'var(--surface)',
            borderColor: 'var(--border)',
          }}
        >
          <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
            <div>
              <h2 className="text-lg font-bold">Your checklist</h2>
              <p className="text-xs mt-1" style={{ color: 'var(--muted)' }}>
                One small thing at a time.
              </p>
            </div>

            <button
              onClick={clearCompleted}
              disabled={completedCount === 0}
              className="flex items-center gap-2 text-xs font-semibold disabled:opacity-40"
              style={{ color: 'var(--terracotta)' }}
            >
              <RotateCcw size={14} />
              Clear completed
            </button>
          </div>

          {/* ADD ITEM */}
          <form onSubmit={addItem} className="flex gap-2 mb-6">
            <input
              type="text"
              value={newItem}
              onChange={event => setNewItem(event.target.value)}
              placeholder="things to keep in mind..."
              maxLength={150}
              className="min-w-0 flex-1 rounded-xl border px-4 py-3 text-sm outline-none"
              style={{
                background: 'var(--background)',
                borderColor: 'var(--border)',
                color: 'var(--text)',
              }}
            />

            <button
              type="submit"
              disabled={!newItem.trim() || saving}
              className="rounded-xl px-4 sm:px-5 flex items-center justify-center gap-2 text-sm font-semibold disabled:opacity-40"
              style={{ background: 'var(--primary)', color: '#fff' }}
            >
              {saving ? (
                <Loader2 size={17} className="animate-spin" />
              ) : (
                <Plus size={18} />
              )}
              <span className="hidden sm:inline">Add item</span>
            </button>
          </form>

          {/* PROGRESS */}
          <div
            className="rounded-xl p-4 mb-6"
            style={{ background: 'var(--sidebar)' }}
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold">Your progress</span>
              <span className="text-xs font-bold" style={{ color: 'var(--primary)' }}>
                {progress}%
              </span>
            </div>

            <div
              className="h-2 rounded-full overflow-hidden"
              style={{ background: 'var(--border)' }}
            >
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{
                  width: `${progress}%`,
                  background: 'var(--primary)',
                }}
              />
            </div>

            <p className="text-xs mt-2" style={{ color: 'var(--muted)' }}>
              {completedCount} of {items.length} items completed.
            </p>
          </div>

          {/* FILTERS */}
          <div className="flex flex-wrap items-center gap-2 mb-5">
            {['All', 'Pending', 'Completed'].map(option => (
              <button
                key={option}
                onClick={() => setFilter(option)}
                className="px-4 py-2 rounded-lg text-xs font-semibold"
                style={{
                  background: filter === option ? 'var(--primary)' : 'var(--sidebar)',
                  color: filter === option ? '#fff' : 'var(--muted)',
                }}
              >
                {option}
              </button>
            ))}
          </div>

          {error && (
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

          {/* ITEMS */}
          {loading ? (
            <div className="py-12 text-center">
              <Loader2
                size={25}
                className="animate-spin mx-auto mb-3"
                style={{ color: 'var(--primary)' }}
              />
              <p className="text-sm" style={{ color: 'var(--muted)' }}>
                Loading your checklist...
              </p>
            </div>
          ) : filteredItems.length === 0 ? (
            <div className="text-center py-14 rounded-2xl"
              style={{ background: 'var(--sidebar)' }}>
              <div
                className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-4"
                style={{ background: 'var(--blue-light)', color: 'var(--primary)' }}
              >
                <Sparkles size={26} />
              </div>

              <h3 className="font-bold mb-2">
                {items.length === 0
                  ? 'A little space for new reminders.'
                  : `No ${filter.toLowerCase()} items.`}
              </h3>

              <p className="text-sm" style={{ color: 'var(--muted)' }}>
                {items.length === 0
                  ? 'Add your first checklist item above.'
                  : 'Try another filter to see your items.'}
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              {filteredItems.map(item => (
                <div
                  key={item._id}
                  className="flex items-center gap-3 rounded-xl border p-4 transition"
                  style={{
                    background: 'var(--surface)',
                    borderColor: 'var(--border)',
                  }}
                >
                  <button
                    type="button"
                    onClick={() => toggleItem(item)}
                    aria-label={item.completed ? 'Mark as pending' : 'Mark as completed'}
                    className="shrink-0"
                  >
                    {item.completed ? (
                      <CheckCircle2 size={21} style={{ color: 'var(--primary)' }} />
                    ) : (
                      <Circle size={21} style={{ color: 'var(--muted)' }} />
                    )}
                  </button>

                  <span
                    className={`flex-1 min-w-0 text-sm break-words ${
                      item.completed ? 'line-through opacity-50' : 'font-medium'
                    }`}
                  >
                    {item.title}
                  </span>

                  <button
                    type="button"
                    onClick={() => deleteItem(item._id)}
                    aria-label="Delete item"
                    className="shrink-0 p-2 rounded-lg"
                    style={{ color: 'var(--terracotta)' }}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        <footer
          className="flex justify-center items-center gap-2 py-8 text-xs"
          style={{ color: 'var(--muted)' }}
        >
          <Sparkles size={14} />
          Little things add up. Keep going.
        </footer>
      </div>
    </div>
  )
}

export default Checklist
