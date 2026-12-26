
import { useNavigate, Link } from 'react-router-dom'
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  CheckCheck,
  CalendarDays,
  FileText,
  ListChecks,
  Repeat2,
  Flame,
  Focus,
  BarChart3,
  BookOpen,
  Menu,
  X,
  Sparkles,
  Play,
  Clock3,
  Leaf,
  Heart,
  Lightbulb,
  Code2,
  BookMarked,
} from 'lucide-react'
import { useState } from 'react'

const features = [
  {
    icon: CheckCheck,
    title: 'Tasks',
    description: 'Keep everyday priorities, deadlines and little to-dos in one organised place.',
    color: 'bg-[#E8EFE9]',
  },
  {
    icon: CalendarDays,
    title: 'Calendar',
    description: 'See what is coming up and bring a little structure to your days.',
    color: 'bg-[#F3E9DB]',
  },
  {
    icon: FileText,
    title: 'Notes',
    description: 'Capture thoughts, ideas and everything you do not want to forget.',
    color: 'bg-[#E8EDF2]',
  },
  {
    icon: ListChecks,
    title: 'Checklist',
    description: 'Break bigger plans into smaller, satisfying steps.',
    color: 'bg-[#F1E9E3]',
  },
  {
    icon: Repeat2,
    title: 'Routines',
    description: 'Build gentle structure into your mornings and evenings.',
    color: 'bg-[#E8EFE9]',
  },
  {
    icon: Flame,
    title: 'Habit tracker',
    description: 'Stay consistent and celebrate the small things you do every day.',
    color: 'bg-[#F4E9DD]',
  },
  {
    icon: Focus,
    title: 'Focus mode',
    description: 'Give one task your full attention, one session at a time.',
    color: 'bg-[#E8EDF2]',
  },
  {
    icon: BarChart3,
    title: 'Insights',
    description: 'Understand your progress with meaningful productivity statistics.',
    color: 'bg-[#E8EFE9]',
  },
  {
    icon: BookOpen,
    title: 'Daily journal',
    description: 'Reflect on your day and make space for yourself.',
    color: 'bg-[#F1E9E3]',
  },
]

function Brand({ light = false }) {
  return (
    <Link
      to="/"
      className={`flex items-center gap-2.5 ${
        light ? 'text-[#FFFCF7]' : 'text-[#49352C]'
      }`}
    >
      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#526F87] text-white">
        <CheckCheck size={20} strokeWidth={2.4} />
      </div>
      <span className="text-xl font-bold tracking-tight">
        pinglist<span className="text-[#A77B5B]">.</span>
      </span>
    </Link>
  )
}

function DemoPreview() {
  const previewTasks = [
    ['Plan the week ahead', 'Personal', true],
    ['Work on personal project', 'Work', false],
    ['Read 20 pages', 'Personal', false],
    ['Prepare tomorrow’s priorities', 'Planning', false],
  ]

  const previewHabits = [
    ['Morning movement', '5 day streak'],
    ['Read every day', '12 day streak'],
    ['Stay hydrated', '8 day streak'],
  ]

  return (
    <div className="overflow-hidden rounded-[28px] border border-[#E5DCD0] bg-[#FFFCF7] shadow-[0_25px_80px_rgba(73,53,44,0.10)]">
      <div className="flex items-center justify-between border-b border-[#E5DCD0] px-5 py-4 sm:px-7">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#E8EFE9] text-[#526F87]">
            <Leaf size={18} />
          </div>
          <div>
            <p className="font-semibold text-[#49352C]">
              Your PingList workspace
            </p>
            <p className="text-xs text-[#806F64]">
              A glimpse into your everyday
            </p>
          </div>
        </div>
        <span className="rounded-full bg-[#E8EFE9] px-3 py-1 text-xs font-semibold text-[#526F87]">
          Workspace preview
        </span>
      </div>

      <div className="grid gap-5 p-5 sm:p-7 lg:grid-cols-[1.4fr_1fr]">
        <div>
          <p className="text-xs tracking-wider text-[#806F64]">
            MONDAY · YOUR DAY
          </p>
          <h3 className="mt-2 text-2xl font-semibold text-[#49352C]">
            Make room for what matters.
          </h3>
          <p className="mt-2 text-sm text-[#806F64]">
            A little structure can make a big difference.
          </p>

          <div className="mt-6 grid grid-cols-3 gap-2">
            {[
              ['Tasks', '08'],
              ['Habits', '04'],
              ['Focus', '02h'],
            ].map(([label, value]) => (
              <div key={label} className="rounded-2xl bg-[#F5EFE5] p-3">
                <p className="text-xs text-[#806F64]">{label}</p>
                <p className="mt-1 text-xl font-semibold text-[#526F87]">
                  {value}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-5 rounded-2xl border border-[#E5DCD0] p-4">
            <div className="mb-3 flex items-center justify-between">
              <h4 className="font-semibold text-[#49352C]">
                Today's priorities
              </h4>
              <span className="text-xs text-[#806F64]">My tasks</span>
            </div>

            {previewTasks.map(([task, category, done]) => (
              <div
                key={task}
                className="flex items-center gap-3 border-b border-[#F0EAE1] py-3 last:border-0"
              >
                <span
                  className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                    done
                      ? 'border-[#526F87] bg-[#526F87] text-white'
                      : 'border-[#D9CFC1]'
                  }`}
                >
                  {done && <Check size={12} />}
                </span>
                <span
                  className={`min-w-0 flex-1 text-sm ${
                    done
                      ? 'text-[#A69A90] line-through'
                      : 'text-[#49352C]'
                  }`}
                >
                  {task}
                </span>
                <span className="rounded-full bg-[#F5EFE5] px-2 py-1 text-[10px] text-[#806F64]">
                  {category}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-4">
          <div className="rounded-2xl border border-[#E5DCD0] p-4">
            <div className="mb-4 flex items-center justify-between">
              <h4 className="font-semibold text-[#49352C]">
                Daily habits
              </h4>
              <Flame size={17} className="text-[#A77B5B]" />
            </div>

            {previewHabits.map(([habit, streak]) => (
              <div
                key={habit}
                className="border-b border-[#F0EAE1] py-3 last:border-0"
              >
                <p className="text-sm font-medium text-[#49352C]">
                  {habit}
                </p>
                <p className="mt-1 text-xs text-[#806F64]">
                  {streak}
                </p>
              </div>
            ))}
          </div>

          <div className="rounded-2xl bg-[#E8EDF2] p-4">
            <Clock3 size={19} className="text-[#526F87]" />
            <p className="mt-3 text-sm font-semibold text-[#49352C]">
              Focus on what matters.
            </p>
            <p className="mt-1 text-xs leading-5 text-[#806F64]">
              Dedicated focus sessions help you give your attention to one
              thing at a time.
            </p>
          </div>

          <div className="rounded-2xl bg-[#F5EFE5] p-4">
            <BookOpen size={19} className="text-[#A77B5B]" />
            <p className="mt-3 text-sm font-semibold text-[#49352C]">
              A space to reflect.
            </p>
            <p className="mt-1 text-xs leading-5 text-[#806F64]">
              Keep your thoughts, memories and daily reflections together.
            </p>
          </div>
        </div>
      </div>

      <div className="border-t border-[#E5DCD0] bg-[#F5EFE5] px-5 py-3 text-center text-xs text-[#806F64]">
        A preview of the PingList experience. Create an account to make it yours.
      </div>
    </div>
  )
}

export default function LandingPage({ isAuthenticated }) {
  const navigate = useNavigate()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const getStarted = () => {
    navigate(isAuthenticated ? '/dashboard' : '/register')
  }

  const closeMenu = () => setMobileMenuOpen(false)

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#F5EFE5] text-[#49352C]">

      {/* NAVIGATION */}
      <header className="sticky top-0 z-50 border-b border-[#E5DCD0]/80 bg-[#F5EFE5]/95 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 sm:px-8">
          <Brand />

          <nav className="hidden items-center gap-8 md:flex">
            <a href="#features" className="text-sm text-[#806F64] transition hover:text-[#49352C]">
              Features
            </a>
            <a href="#demo" className="text-sm text-[#806F64] transition hover:text-[#49352C]">
              Explore
            </a>
            <a href="#about" className="text-sm text-[#806F64] transition hover:text-[#49352C]">
              About me
            </a>
          </nav>

          <div className="hidden items-center gap-3 md:flex">
            {!isAuthenticated && (
              <button
                onClick={() => navigate('/login')}
                className="px-4 py-2 text-sm font-medium text-[#49352C] hover:text-[#526F87]"
              >
                Log in
              </button>
            )}
            <button
              onClick={getStarted}
              className="rounded-full bg-[#526F87] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#405D75]"
            >
              Get started <ArrowUpRight size={15} className="ml-1 inline" />
            </button>
          </div>

          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="rounded-xl p-2 text-[#49352C] md:hidden"
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>

        {mobileMenuOpen && (
          <div className="border-t border-[#E5DCD0] bg-[#FFFCF7] px-5 py-5 md:hidden">
            <div className="flex flex-col gap-4">
              <a href="#features" onClick={closeMenu}>Features</a>
              <a href="#demo" onClick={closeMenu}>Explore PingList</a>
              <a href="#about" onClick={closeMenu}>About me</a>
              {!isAuthenticated && (
                <button onClick={() => navigate('/login')} className="text-left">
                  Log in
                </button>
              )}
              <button onClick={getStarted} className="rounded-full bg-[#526F87] px-5 py-3 text-white">
                Get started
              </button>
            </div>
          </div>
        )}
      </header>

      <main>

        {/* HERO */}
        <section className="relative mx-auto grid max-w-7xl items-center gap-14 px-5 pb-24 pt-20 sm:px-8 md:pt-28 lg:grid-cols-[1fr_1fr] lg:gap-16 lg:pb-32">
          <div className="relative z-10">
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-[#D9CFC1] bg-[#FFFCF7] px-4 py-2 text-xs font-medium text-[#806F64]">
              <Sparkles size={14} className="text-[#A77B5B]" />
              A calmer way to organise your everyday
            </div>

            <h1 className="max-w-2xl text-5xl font-semibold leading-[1.08] tracking-[-0.045em] text-[#49352C] sm:text-6xl lg:text-[68px]">
              A little more organised,
              <span className="font-serif italic font-normal text-[#526F87]">
                {' '}a little less overwhelmed.
              </span>
            </h1>

            <p className="mt-7 max-w-lg text-base leading-8 text-[#806F64] sm:text-lg">
              A thoughtful little space for your tasks, routines, habits,
              notes and everything in between.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-3">
              <a
                href="#demo"
                className="rounded-full bg-[#526F87] px-7 py-3.5 text-sm font-semibold text-white shadow-lg shadow-[#526F87]/15 transition hover:-translate-y-0.5 hover:bg-[#405D75]"
              >
                Explore PingList <ArrowRight size={16} className="ml-2 inline" />
              </a>
              <button
                onClick={getStarted}
                className="rounded-full border border-[#D9CFC1] bg-[#FFFCF7] px-7 py-3.5 text-sm font-semibold text-[#49352C] transition hover:border-[#526F87]"
              >
                Get started
              </button>
            </div>

            <div className="mt-10 flex items-center gap-3 text-xs text-[#806F64]">
              <div className="flex -space-x-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-[#F5EFE5] bg-[#E8EDF2] text-[#526F87]">
                  <Check size={14} />
                </span>
                <span className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-[#F5EFE5] bg-[#F1E9E3] text-[#A77B5B]">
                  <Heart size={14} />
                </span>
                <span className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-[#F5EFE5] bg-[#E8EFE9] text-[#526F87]">
                  <Leaf size={14} />
                </span>
              </div>
              Made for real life, not perfect routines.
            </div>
          </div>

          {/* HERO DASHBOARD PREVIEW */}
          <div className="relative mx-auto w-full max-w-xl">
            <div className="absolute -right-8 -top-10 h-40 w-40 rounded-full bg-[#B7CCDB]/40 blur-3xl" />
            <div className="absolute -bottom-10 -left-8 h-40 w-40 rounded-full bg-[#DCC7B2]/40 blur-3xl" />

            <div className="relative rotate-1 rounded-[30px] border border-[#E5DCD0] bg-[#FFFCF7] p-5 shadow-[0_30px_90px_rgba(73,53,44,0.13)] sm:p-7">
              <div className="flex items-center justify-between">
                <Brand />
                <span className="rounded-full bg-[#E8EFE9] px-3 py-1.5 text-[10px] font-semibold text-[#526F87]">
                  YOUR SPACE
                </span>
              </div>

              <div className="mt-8">
                <p className="text-xs text-[#806F64]">YOUR DAY, AT A GLANCE</p>
                <h3 className="mt-1 text-2xl font-semibold">Hello, there.</h3>
                <p className="mt-1 text-sm text-[#806F64]">
                  Let's make today count, gently.
                </p>
              </div>

              <div className="mt-6 grid grid-cols-3 gap-2">
                {[
                  ['Tasks', '08', 'text-[#526F87]'],
                  ['Habits', '04', 'text-[#A77B5B]'],
                  ['Focus', '02h', 'text-[#526F87]'],
                ].map(([label, value, color]) => (
                  <div key={label} className="rounded-2xl bg-[#F5EFE5] p-3">
                    <p className="text-[11px] text-[#806F64]">{label}</p>
                    <p className={`mt-1 text-xl font-semibold ${color}`}>{value}</p>
                  </div>
                ))}
              </div>

              <div className="mt-5 rounded-2xl border border-[#E5DCD0] p-4">
                <div className="mb-4 flex items-center justify-between">
                  <span className="text-sm font-semibold">Today's priorities</span>
                  <span className="text-xs text-[#806F64]">View all</span>
                </div>

                {['Plan the week ahead', 'Work on personal project', 'Take a little break'].map((item, index) => (
                  <div key={item} className="flex items-center gap-3 border-b border-[#F0EAE1] py-3 last:border-0">
                    <span className={`flex h-5 w-5 items-center justify-center rounded-full border ${index === 0 ? 'border-[#526F87] bg-[#526F87] text-white' : 'border-[#D9CFC1]'}`}>
                      {index === 0 && <Check size={12} />}
                    </span>
                    <span className={`text-sm ${index === 0 ? 'text-[#A69A90] line-through' : 'text-[#49352C]'}`}>
                      {item}
                    </span>
                  </div>
                ))}
              </div>

              <div className="mt-4 flex items-center justify-between rounded-2xl bg-[#E8EDF2] p-4">
                <div>
                  <p className="text-xs font-semibold text-[#526F87]">A gentle reminder</p>
                  <p className="mt-1 text-sm text-[#49352C]">Progress over perfection.</p>
                </div>
                <Sparkles size={23} className="text-[#526F87]" />
              </div>
            </div>

            <div className="absolute -bottom-6 -right-2 rounded-2xl border border-[#E5DCD0] bg-[#FFFCF7] px-4 py-3 shadow-xl sm:-right-6">
              <div className="flex items-center gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#E8EFE9] text-[#526F87]">
                  <Check size={16} />
                </span>
                <div>
                  <p className="text-xs font-semibold text-[#49352C]">One thing at a time.</p>
                  <p className="text-[10px] text-[#806F64]">You've got this.</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* FEATURES */}
        <section id="features" className="scroll-mt-24 bg-[#FFFCF7] px-5 py-24 sm:px-8 lg:py-28">
          <div className="mx-auto max-w-7xl">
            <div className="mx-auto mb-14 max-w-2xl text-center">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#A77B5B]">
                Everything in one place
              </p>
              <h2 className="mt-4 text-4xl font-semibold tracking-tight sm:text-5xl">
                A space for all the little things.
              </h2>
              <p className="mt-5 leading-7 text-[#806F64]">
                From getting things done to taking a moment for yourself,
                PingList brings your everyday life together.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {features.map(({ icon: Icon, title, description, color }, index) => (
                <div
                  key={title}
                  className="group rounded-3xl border border-[#E5DCD0] bg-[#FFFCF7] p-6 transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-[#49352C]/5"
                >
                  <div className={`flex h-12 w-12 items-center justify-center rounded-2xl ${color} text-[#526F87] transition group-hover:scale-105`}>
                    <Icon size={22} />
                  </div>
                  <p className="mt-6 text-xs font-medium text-[#A77B5B]">
                    0{index + 1}
                  </p>
                  <h3 className="mt-1 text-xl font-semibold">{title}</h3>
                  <p className="mt-3 text-sm leading-6 text-[#806F64]">
                    {description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* READ-ONLY PRODUCT SHOWCASE */}
        <section id="demo" className="scroll-mt-20 px-5 py-24 sm:px-8 lg:py-28">
          <div className="mx-auto max-w-7xl">
            <div className="mb-12 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
              <div className="max-w-2xl">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#A77B5B]">
                  Get to know your workspace
                </p>
                <h2 className="mt-4 text-4xl font-semibold tracking-tight sm:text-5xl">
                  Everything has its little place.
                </h2>
                <p className="mt-5 max-w-xl leading-7 text-[#806F64]">
                  From your daily priorities to your personal reflections,
                  take a look at how PingList brings the different parts of
                  your everyday life together.
                </p>
              </div>
              <div className="flex items-center gap-2 text-sm text-[#806F64]">
                <span className="h-2 w-2 rounded-full bg-[#8BA78C]" />
                A glimpse inside PingList
              </div>
            </div>

            <DemoPreview />

            <div className="mt-8 text-center">
              <p className="mb-4 text-sm text-[#806F64]">
                Your own space is just a few clicks away.
              </p>
              <button
                onClick={getStarted}
                className="rounded-full bg-[#526F87] px-7 py-3.5 text-sm font-semibold text-white transition hover:bg-[#405D75]"
              >
                Create your PingList <ArrowRight size={16} className="ml-2 inline" />
              </button>
            </div>
          </div>
        </section>

        {/* WALKTHROUGH */}
        <section id="walkthrough" className="bg-[#E8EDF2] px-5 py-24 sm:px-8">
          <div className="mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-2">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#526F87]">
                A closer look
              </p>
              <h2 className="mt-4 text-4xl font-semibold tracking-tight sm:text-5xl">
                See how your days come together.
              </h2>
              <p className="mt-5 max-w-lg leading-7 text-[#6F716F]">
                A quick walkthrough of the PingList workspace, from your
                daily tasks to the little habits that make a difference.
              </p>
              <div className="mt-7 flex items-center gap-3 text-sm text-[#526F87]">
                <Play size={17} />
                <span>Product walkthrough</span>
              </div>
            </div>

            <div className="flex aspect-video items-center justify-center overflow-hidden rounded-[28px] border border-[#D2DDE5] bg-[#FFFCF7] shadow-xl shadow-[#49352C]/5">
              <div className="max-w-sm px-6 text-center">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#E8EDF2] text-[#526F87]">
                  <Play size={27} />
                </div>
                <h3 className="mt-5 text-lg font-semibold">
                  A little tour is on its way.
                </h3>
                <p className="mt-2 text-sm leading-6 text-[#806F64]">
                  The PingList walkthrough video will live here soon.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ABOUT THE CREATOR */}
        <section id="about" className="scroll-mt-20 bg-[#FFFCF7] px-5 py-24 sm:px-8 lg:py-32">
          <div className="mx-auto grid max-w-7xl items-center gap-14 lg:grid-cols-[0.9fr_1.1fr]">

            {/* PERSONAL INTRODUCTION VISUAL */}
            <div className="relative mx-auto w-full max-w-md">
              <div className="rounded-[32px] bg-[#E8EDF2] p-8 sm:p-12">
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#526F87]">
                  A little about me
                </p>

                <h3 className="mt-10 font-serif text-5xl leading-tight text-[#49352C] sm:text-6xl">
                  Curious about the world,
                  <span className="block italic text-[#526F87]">
                    always learning.
                  </span>
                </h3>

                <div className="mt-12 flex items-center justify-between border-t border-[#526F87]/20 pt-6">
                  <span className="font-serif text-xl italic text-[#526F87]">
                    Anukriti Verma
                  </span>
                  <Heart size={20} className="text-[#A77B5B]" />
                </div>
              </div>

              <div className="absolute -bottom-5 -right-3 rounded-2xl border border-[#E5DCD0] bg-[#FFFCF7] px-5 py-4 shadow-lg">
                <p className="text-xs text-[#806F64]">Currently exploring</p>
                <p className="mt-1 text-sm font-semibold text-[#49352C]">
                  Ideas, code & stories.
                </p>
              </div>
            </div>

            {/* ABOUT ANUKRITI */}
            <div className="max-w-2xl lg:pl-8">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#A77B5B]">
                The person behind PingList
              </p>

              <h2 className="mt-5 text-4xl font-semibold tracking-tight text-[#49352C] sm:text-5xl">
                A little hello from me.
              </h2>

              <p className="mt-7 text-base leading-8 text-[#806F64]">
                Hi, I'm Anukriti — a BTech Computer Science student with
                a love for building things, exploring ideas and learning
                something new whenever I can.
              </p>

              <p className="mt-5 text-base leading-8 text-[#806F64]">
                I'm particularly interested in software development and
                machine learning. I enjoy the process of taking an idea,
                figuring out how it could work and slowly turning it into
                something real.
              </p>

              <p className="mt-5 text-base leading-8 text-[#806F64]">
                Outside the world of code, you'll probably find me with
                a book, discovering something interesting or simply
                collecting little ideas and inspirations along the way.
                I've always loved the feeling of being curious about
                something and having the opportunity to explore it.
              </p>

              <p className="mt-5 text-base leading-8 text-[#806F64]">
                PingList is one of the ideas I've had the joy of bringing
                to life. And this is just one little part of my journey
                of learning, creating and figuring things out.
              </p>

              <div className="mt-9 border-l-2 border-[#B7CCDB] pl-5">
                <p className="font-serif text-xl italic leading-relaxed text-[#526F87]">
                  "Always a work in progress, and always a little
                  curious about what's next."
                </p>
              </div>

              <div className="mt-9">
                <p className="font-serif text-2xl italic text-[#526F87]">
                  With love,
                </p>
                <p className="mt-1 text-sm font-semibold text-[#49352C]">
                  Anukriti Verma
                </p>
                <p className="mt-1 text-xs text-[#806F64]">
                  Creator of PingList
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* FINAL CTA */}
        <section className="px-5 pb-24 sm:px-8">
          <div className="mx-auto max-w-7xl overflow-hidden rounded-[32px] bg-[#526F87] px-7 py-16 text-center text-white sm:px-12">
            <Sparkles className="mx-auto mb-5 text-[#DDE8EF]" size={27} />
            <h2 className="mx-auto max-w-2xl text-4xl font-semibold tracking-tight sm:text-5xl">
              A fresh start can be a small thing.
            </h2>
            <p className="mx-auto mt-5 max-w-lg leading-7 text-white/75">
              Bring your everyday plans together. One little step at a time.
            </p>
            <button
              onClick={getStarted}
              className="mt-8 rounded-full bg-[#FFFCF7] px-7 py-3.5 text-sm font-semibold text-[#49352C] transition hover:-translate-y-0.5"
            >
              Get started with PingList <ArrowRight size={16} className="ml-2 inline" />
            </button>
          </div>
        </section>

      </main>

      {/* FOOTER */}
      <footer className="bg-[#49352C] px-5 pb-8 pt-16 text-[#FFFCF7] sm:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="grid gap-12 border-b border-white/15 pb-12 sm:grid-cols-2 lg:grid-cols-[1.7fr_1fr_1fr_1fr]">

            <div className="max-w-xs">
              <Brand light />
              <p className="mt-5 text-sm leading-7 text-white/60">
                A little more organised, a little less overwhelmed.
              </p>
              <p className="mt-5 text-xs text-white/40">
                A thoughtful space for all the things that make up your day.
              </p>
            </div>

            <div>
              <h4 className="mb-5 text-sm font-semibold">Product</h4>
              <div className="flex flex-col gap-3 text-sm text-white/60">
                <a href="#features" className="transition hover:text-white">Features</a>
                <a href="#demo" className="transition hover:text-white">Explore PingList</a>
                <button onClick={getStarted} className="text-left transition hover:text-white">
                  Get started
                </button>
              </div>
            </div>

            <div>
              <h4 className="mb-5 text-sm font-semibold">Discover</h4>
              <div className="flex flex-col gap-3 text-sm text-white/60">
                <a href="#walkthrough" className="transition hover:text-white">Walkthrough</a>
                <a href="#about" className="transition hover:text-white">About the creator</a>
                <a href="#demo" className="transition hover:text-white">Explore</a>
              </div>
            </div>

            <div>
              <h4 className="mb-5 text-sm font-semibold">Your space</h4>
              <div className="flex flex-col gap-3 text-sm text-white/60">
                {!isAuthenticated && (
                  <button
                    onClick={() => navigate('/login')}
                    className="text-left transition hover:text-white"
                  >
                    Log in
                  </button>
                )}
                <button
                  onClick={getStarted}
                  className="text-left transition hover:text-white"
                >
                  Create an account
                </button>
                <span className="text-white/35">Privacy & terms coming soon</span>
              </div>
            </div>

          </div>

          <div className="flex flex-col items-start justify-between gap-4 pt-7 text-xs text-white/45 sm:flex-row sm:items-center">
            <p>© {new Date().getFullYear()} PingList. Created by Anukriti Verma.</p>
            <p className="flex items-center gap-1.5">
              Made with <Heart size={12} className="text-[#D5A18D]" /> and a little intention.
            </p>
          </div>
        </div>
      </footer>

    </div>
  )
}
