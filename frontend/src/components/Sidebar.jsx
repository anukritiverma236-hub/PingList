
import { useLocation, useNavigate } from 'react-router-dom'
import {
  Sparkles,
  Home,
  Calendar,
  StickyNote,
  ListChecks,
  Repeat,
  Target,
  Brain,
  BarChart3,
  BookHeart,
  Settings,
} from 'lucide-react'

function Sidebar() {
  const location = useLocation()
  const navigate = useNavigate()

  const isCalendar =
    location.pathname === '/dashboard' &&
    location.search.includes('view=calendar')

  const links = [
    {
      label: 'Home',
      icon: Home,
      path: '/dashboard',
      active: location.pathname === '/dashboard' && !isCalendar,
    },
    {
      label: 'Calendar',
      icon: Calendar,
      path: '/dashboard?view=calendar',
      active: isCalendar,
    },
    { label: 'Notes', icon: StickyNote, path: '/notes' },
    { label: 'Checklist', icon: ListChecks, path: '/checklist' },
    { label: 'Routines', icon: Repeat, path: '/routines' },
    { label: 'Habit Tracker', icon: Target, path: '/habits' },
    { label: 'Focus Mode', icon: Brain, path: '/focus' },
    { label: 'Productivity Insights', icon: BarChart3, path: '/insights' },
    { label: 'Daily Journal', icon: BookHeart, path: '/journal' },
  ]

  return (
    <aside className="w-full lg:w-[240px] shrink-0">
      <div
        className="lg:sticky lg:top-8 rounded-2xl p-5 border"
        style={{
          background: 'var(--surface)',
          borderColor: 'var(--border)',
        }}
      >
        {/* LOGO */}
        <div className="mb-7">
          <div className="flex items-center gap-1">
            <span
              className="logo-font text-4xl"
              style={{ color: 'var(--chocolate)' }}
            >
              PingList
            </span>
            <Sparkles
              size={15}
              style={{ color: 'var(--blue-dark)' }}
            />
          </div>

          <p
            className="text-[10px] tracking-[0.16em] uppercase mt-1"
            style={{ color: 'var(--muted)' }}
          >
            A little more organised.
          </p>
        </div>

        {/* WORKSPACE NAVIGATION */}
        <p
          className="text-[10px] uppercase tracking-[0.16em] font-bold mb-3"
          style={{ color: 'var(--muted)' }}
        >
          Workspace
        </p>

        <nav className="flex flex-col gap-1.5">
          {links.map(item => {
            const Icon = item.icon
            const active = item.active ??
              location.pathname === item.path

            return (
              <button
                key={item.label}
                type="button"
                onClick={() => navigate(item.path)}
                className="w-full min-h-[44px] flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-left transition"
                style={{
                  background: active
                    ? 'var(--blue-light)'
                    : 'transparent',
                  color: active
                    ? 'var(--primary)'
                    : 'var(--muted)',
                }}
              >
                <Icon size={18} className="shrink-0" />
                <span>{item.label}</span>
              </button>
            )
          })}
        </nav>

        {/* SETTINGS */}
        <div
          className="border-t my-5"
          style={{ borderColor: 'var(--border)' }}
        />

        <p
          className="text-[10px] uppercase tracking-[0.16em] font-bold mb-3"
          style={{ color: 'var(--muted)' }}
        >
          Preferences
        </p>

        <button
          type="button"
          onClick={() => navigate('/settings')}
          className="w-full min-h-[44px] flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-left transition"
          style={{
            background: location.pathname === '/settings'
              ? 'var(--blue-light)'
              : 'transparent',
            color: location.pathname === '/settings'
              ? 'var(--primary)'
              : 'var(--muted)',
          }}
        >
          <Settings size={18} className="shrink-0" />
          <span>Settings</span>
        </button>

        {/* REMINDER */}
        <div
          className="rounded-xl p-3 mt-5"
          style={{ background: 'var(--sidebar)' }}
        >
          <p className="text-xs font-semibold mb-1">
            A little reminder
          </p>

          <p
            className="text-xs leading-relaxed"
            style={{ color: 'var(--muted)' }}
          >
            Progress is progress, no matter how small.
          </p>

          <Sparkles
            size={17}
            className="mt-3"
            style={{ color: 'var(--primary)' }}
          />
        </div>
      </div>
    </aside>
  )
}

export default Sidebar
