
import { useEffect, useMemo, useState } from 'react'
import {
  Plus,
  Search,
  Pin,
  PinOff,
  Pencil,
  Trash2,
  X,
  StickyNote,
  ArrowLeft,
  Check,
} from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import api from '../api/axios'

const colors = [
  { name: 'cream', label: 'Cream', background: 'rgba(255, 244, 218, 0.62)' },
  { name: 'blue', label: 'Blue', background: 'rgba(190, 218, 239, 0.48)' },
  { name: 'pink', label: 'Pink', background: 'rgba(245, 201, 211, 0.48)' },
  { name: 'lavender', label: 'Lavender', background: 'rgba(217, 203, 244, 0.48)' },
  { name: 'green', label: 'Green', background: 'rgba(193, 222, 197, 0.48)' },
  { name: 'yellow', label: 'Yellow', background: 'rgba(246, 225, 163, 0.52)' },
]

function Notes() {
  const navigate = useNavigate()

  const [notes, setNotes] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [showEditor, setShowEditor] = useState(false)
  const [editingNote, setEditingNote] = useState(null)
  const [saving, setSaving] = useState(false)

  const [form, setForm] = useState({
    title: '',
    content: '',
    color: 'cream',
  })

  useEffect(() => {
    fetchNotes()
  }, [])

  const fetchNotes = async () => {
    try {
      const response = await api.get('/notes')
      setNotes(response.data)
    } catch (error) {
      toast.error('Could not load your notes.')
    } finally {
      setLoading(false)
    }
  }

  const openNewNote = () => {
    setEditingNote(null)
    setForm({ title: '', content: '', color: 'cream' })
    setShowEditor(true)
  }

  const openEditNote = (note) => {
    setEditingNote(note)
    setForm({
      title: note.title || '',
      content: note.content || '',
      color: note.color || 'cream',
    })
    setShowEditor(true)
  }

  const closeEditor = () => {
    setShowEditor(false)
    setEditingNote(null)
    setForm({ title: '', content: '', color: 'cream' })
  }

  const saveNote = async (e) => {
    e.preventDefault()

    if (!form.title.trim() && !form.content.trim()) {
      toast.error('Please write something in your note.')
      return
    }

    setSaving(true)

    try {
      if (editingNote) {
        const response = await api.put(
          `/notes/${editingNote._id}`,
          form
        )

        setNotes((previous) =>
          previous.map((note) =>
            note._id === editingNote._id ? response.data : note
          )
        )

        toast.success('Note updated!')
      } else {
        const response = await api.post('/notes', form)
        setNotes((previous) => [response.data, ...previous])
        toast.success('Note created!')
      }

      closeEditor()
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not save note.')
    } finally {
      setSaving(false)
    }
  }

  const togglePin = async (note) => {
    try {
      const response = await api.put(`/notes/${note._id}`, {
        isPinned: !note.isPinned,
      })

      setNotes((previous) =>
        previous.map((item) =>
          item._id === note._id ? response.data : item
        )
      )

      toast.success(note.isPinned ? 'Note unpinned' : 'Note pinned')
    } catch (error) {
      toast.error('Could not update pin.')
    }
  }

  const deleteNote = async (noteId) => {
    const confirmed = window.confirm('Delete this note permanently?')

    if (!confirmed) return

    try {
      await api.delete(`/notes/${noteId}`)
      setNotes((previous) =>
        previous.filter((note) => note._id !== noteId)
      )
      toast.success('Note deleted.')
    } catch (error) {
      toast.error('Could not delete note.')
    }
  }

  const filteredNotes = useMemo(() => {
    return notes
      .filter((note) =>
        `${note.title} ${note.content}`
          .toLowerCase()
          .includes(search.toLowerCase())
      )
      .sort((a, b) => {
        if (a.isPinned !== b.isPinned) {
          return Number(b.isPinned) - Number(a.isPinned)
        }

        return new Date(b.updatedAt) - new Date(a.updatedAt)
      })
  }, [notes, search])

  const getColor = (name) =>
    colors.find((color) => color.name === name)?.background ||
    colors[0].background

  const formatDate = (date) =>
    new Date(date).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    })

  return (
    <div
      className="min-h-screen px-5 py-8 md:px-10"
      style={{ background: 'var(--background)', color: 'var(--text)' }}
    >
      <div className="mx-auto max-w-7xl">

        {/* Back navigation */}
        <div className="mb-7 flex items-center justify-between">
          <button
            onClick={() => navigate('/dashboard')}
            className="flex items-center gap-3 text-sm font-medium transition hover:opacity-70"
            style={{ color: 'var(--muted)' }}
          >
            <ArrowLeft size={19} />
            Back to workspace
          </button>

          <div className="flex items-center gap-2 text-sm font-semibold">
            <StickyNote size={17} style={{ color: 'var(--primary)' }} />
            PingList
          </div>
        </div>

        {/* Hero banner */}
        <div
          className="relative mb-7 flex min-h-[235px] items-center justify-between overflow-hidden rounded-[30px] px-7 py-9 md:px-10 md:py-10"
          style={{
            background: 'rgba(183, 204, 219, 0.18)',
          }}
        >
          {/* Decorative circle */}
          <div
            className="pointer-events-none absolute -right-12 -top-24 h-80 w-80 rounded-full"
            style={{ background: 'rgba(183, 204, 219, 0.28)' }}
          />

          <div
            className="pointer-events-none absolute right-28 top-12 h-44 w-44 rounded-full"
            style={{ background: 'rgba(255, 255, 255, 0.16)' }}
          />

          <div className="relative z-10 max-w-2xl">
            <div
              className="mb-3 text-xs font-bold uppercase tracking-[0.2em]"
              style={{ color: 'var(--primary)' }}
            >
              Your little space
            </div>

            <h1
              className="text-4xl font-semibold md:text-5xl"
              style={{ fontFamily: 'Playfair Display, serif' }}
            >
              Sticky Notes.
            </h1>

            <p
              className="mt-3 max-w-xl text-sm leading-7 md:text-base"
              style={{ color: 'var(--muted)' }}
            >
              Thoughts, reminders and little things to remember.
              Keep all your little ideas in one place.
            </p>

            <button
              onClick={openNewNote}
              className="mt-6 flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold text-white shadow-md transition hover:-translate-y-0.5"
              style={{ background: 'var(--primary)' }}
            >
              <Plus size={18} />
              New note
            </button>
          </div>

          {/* Hero icon */}
          <div className="relative z-10 mr-3 hidden h-36 w-36 shrink-0 items-center justify-center rounded-full md:flex"
            style={{ background: 'rgba(226, 236, 243, 0.9)' }}
          >
            <StickyNote
              size={58}
              strokeWidth={1.5}
              style={{ color: 'var(--primary)' }}
            />
          </div>
        </div>

        {/* Search and count */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">

          <div
            className="flex w-full max-w-md items-center gap-3 rounded-2xl border px-4 py-3"
            style={{
              background: 'var(--surface)',
              borderColor: 'var(--border)',
            }}
          >
            <Search size={18} style={{ color: 'var(--muted)' }} />

            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search your notes..."
              className="w-full bg-transparent text-sm outline-none"
            />

            {search && (
              <button onClick={() => setSearch('')}>
                <X size={16} />
              </button>
            )}
          </div>

          <p className="text-sm" style={{ color: 'var(--muted)' }}>
            {notes.length} {notes.length === 1 ? 'note' : 'notes'} saved
          </p>
        </div>

        {/* Notes grid */}
        {loading ? (
          <div className="py-24 text-center" style={{ color: 'var(--muted)' }}>
            Loading your notes...
          </div>
        ) : filteredNotes.length === 0 ? (
          <div
            className="rounded-3xl border border-dashed py-24 text-center"
            style={{ borderColor: 'var(--border)' }}
          >
            <StickyNote
              size={38}
              className="mx-auto mb-4"
              style={{ color: 'var(--primary)' }}
            />

            <h2
              className="text-xl font-semibold"
              style={{ fontFamily: 'Playfair Display, serif' }}
            >
              {search ? 'No matching notes' : 'A fresh little space'}
            </h2>

            <p className="mt-2 text-sm" style={{ color: 'var(--muted)' }}>
              {search
                ? 'Try another search.'
                : 'Create your first sticky note and keep your thoughts here.'}
            </p>

            {!search && (
              <button
                onClick={openNewNote}
                className="mt-6 rounded-xl px-5 py-3 text-sm font-semibold text-white"
                style={{ background: 'var(--primary)' }}
              >
                Create your first note
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">

            {filteredNotes.map((note) => (
              <div
                key={note._id}
                className="group relative flex min-h-64 flex-col overflow-hidden rounded-3xl border p-5 shadow-sm backdrop-blur-xl transition duration-300 hover:-translate-y-1 hover:shadow-lg"
                style={{
                  background: getColor(note.color),
                  borderColor: 'rgba(255,255,255,0.55)',
                  boxShadow: '0 8px 32px rgba(73,53,44,0.07)',
                  backdropFilter: 'blur(18px)',
                  WebkitBackdropFilter: 'blur(18px)',
                }}
              >

                {/* Decorative glass highlight */}
                <div
                  className="pointer-events-none absolute inset-0 rounded-3xl"
                  style={{
                    background: 'linear-gradient(135deg, rgba(255,255,255,0.22), transparent 55%)',
                  }}
                />

                <div className="relative z-10 flex items-center justify-between">

                  <span className="text-xs font-medium"
                    style={{ color: 'var(--muted)' }}>
                    {formatDate(note.updatedAt)}
                  </span>

                  <div className="flex items-center gap-1">

                    <button
                      onClick={() => togglePin(note)}
                      title={note.isPinned ? 'Unpin note' : 'Pin note'}
                      className="rounded-lg p-2 transition hover:bg-white/40"
                    >
                      {note.isPinned
                        ? <Pin size={16} style={{ color: 'var(--primary)' }} />
                        : <PinOff size={16} style={{ color: 'var(--muted)' }} />}
                    </button>

                    <button
                      onClick={() => openEditNote(note)}
                      title="Edit note"
                      className="rounded-lg p-2 opacity-70 transition hover:bg-white/40 hover:opacity-100"
                    >
                      <Pencil size={15} />
                    </button>

                    <button
                      onClick={() => deleteNote(note._id)}
                      title="Delete note"
                      className="rounded-lg p-2 opacity-70 transition hover:bg-red-100 hover:text-red-600 hover:opacity-100"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>

                <div className="relative z-10 mt-5 flex-1">
                  <h2
                    className="break-words text-xl font-semibold"
                    style={{ fontFamily: 'Playfair Display, serif' }}
                  >
                    {note.title || 'Untitled note'}
                  </h2>

                  <p
                    className="mt-3 whitespace-pre-wrap break-words text-sm leading-7"
                    style={{ color: 'var(--text)' }}
                  >
                    {note.content}
                  </p>
                </div>

                {note.isPinned && (
                  <div
                    className="relative z-10 mt-4 flex items-center gap-1 text-xs font-medium"
                    style={{ color: 'var(--primary)' }}
                  >
                    <Pin size={12} />
                    Pinned
                  </div>
                )}
              </div>
            ))}

          </div>
        )}
      </div>

      {/* Create / Edit modal */}
      {showEditor && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto p-4"
          style={{ background: 'rgba(25, 31, 38, 0.42)', backdropFilter: 'blur(8px)' }}
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) closeEditor()
          }}
        >
          <form
            onSubmit={saveNote}
            className="my-auto w-full max-w-lg rounded-3xl border p-6 shadow-2xl backdrop-blur-2xl sm:p-8"
            style={{
              background: 'var(--surface)',
              borderColor: 'var(--border)',
            }}
          >

            <div className="mb-6 flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-widest"
                  style={{ color: 'var(--muted)' }}>
                  Your little space
                </p>

                <h2
                  className="mt-1 text-2xl font-semibold"
                  style={{ fontFamily: 'Playfair Display, serif' }}
                >
                  {editingNote ? 'Edit your note' : 'Create a note'}
                </h2>
              </div>

              <button
                type="button"
                onClick={closeEditor}
                className="rounded-xl p-2 hover:bg-black/5"
              >
                <X size={20} />
              </button>
            </div>

            <label className="mb-2 block text-sm font-medium">
              Title
            </label>

            <input
              maxLength={100}
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="Give your note a title..."
              className="mb-5 w-full rounded-xl border px-4 py-3 text-sm outline-none"
              style={{
                background: 'var(--background)',
                borderColor: 'var(--border)',
                color: 'var(--text)',
              }}
            />

            <label className="mb-2 block text-sm font-medium">
              Your thoughts
            </label>

            <textarea
              maxLength={5000}
              rows={7}
              value={form.content}
              onChange={(e) => setForm({ ...form, content: e.target.value })}
              placeholder="Write something down..."
              className="mb-5 w-full resize-y rounded-xl border px-4 py-3 text-sm leading-7 outline-none"
              style={{
                background: 'var(--background)',
                borderColor: 'var(--border)',
                color: 'var(--text)',
              }}
            />

            <div className="mb-6">
              <label className="mb-3 block text-sm font-medium">
                Choose a colour
              </label>

              <div className="flex flex-wrap gap-3">
                {colors.map((color) => (
                  <button
                    key={color.name}
                    type="button"
                    title={color.label}
                    onClick={() => setForm({ ...form, color: color.name })}
                    className="flex h-10 w-10 items-center justify-center rounded-full border-2 transition hover:scale-110"
                    style={{
                      background: color.background,
                      borderColor: form.color === color.name
                        ? 'var(--primary)'
                        : 'rgba(120,120,120,0.2)',
                    }}
                  >
                    {form.color === color.name && <Check size={17} />}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={closeEditor}
                className="rounded-xl border px-5 py-3 text-sm font-medium"
                style={{ borderColor: 'var(--border)' }}
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={saving}
                className="rounded-xl px-6 py-3 text-sm font-semibold text-white disabled:opacity-50"
                style={{ background: 'var(--primary)' }}
              >
                {saving ? 'Saving...' : editingNote ? 'Save changes' : 'Save note'}
              </button>
            </div>

          </form>
        </div>
      )}
    </div>
  )
}

export default Notes
