
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Leaf,
  Mail,
  Lock,
  User,
  Eye,
  EyeOff,
  ArrowRight,
  Sparkles,
  CheckCircle2,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'

function Register() {
  const navigate = useNavigate()
  const { register } = useAuth()

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')

    if (password.length < 6) {
      setError('Password must contain at least 6 characters.')
      return
    }

    if (password !== confirmPassword) {
      setError('Your passwords do not match.')
      return
    }

    setLoading(true)

    try {
      await register(name, email, password)
      navigate('/dashboard')
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to create your account. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div
      className="min-h-screen grid lg:grid-cols-2"
      style={{
        background: 'var(--background)',
        color: 'var(--text)',
      }}
    >
      {/* Left branding section */}
      <section
        className="hidden lg:flex flex-col justify-between p-12 xl:p-16 relative overflow-hidden"
        style={{ background: 'var(--sidebar)' }}
      >
        <div
          className="absolute -right-28 top-32 w-96 h-96 rounded-full opacity-30"
          style={{ background: 'var(--sage)' }}
        />

        <div className="relative z-10 flex items-center gap-3">
          <div
            className="w-11 h-11 rounded-2xl flex items-center justify-center"
            style={{ background: 'var(--primary)', color: '#fff' }}
          >
            <Leaf size={23} />
          </div>

          <span className="text-xl font-extrabold tracking-tight">
            pinglist<span style={{ color: 'var(--primary)' }}>.</span>
          </span>
        </div>

        <div className="relative z-10 max-w-lg">
          <div
            className="inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold mb-7"
            style={{
              background: 'rgba(163,184,153,0.25)',
              color: 'var(--primary)',
            }}
          >
            <Sparkles size={14} />
            Your next chapter starts here
          </div>

          <h1
            className="text-5xl xl:text-6xl font-extrabold leading-tight tracking-tight mb-6"
            style={{ fontFamily: 'Plus Jakarta Sans' }}
          >
            A little
            <br />
            progress,
            <br />
            <span style={{ color: 'var(--primary)' }}>
              every day.
            </span>
          </h1>

          <p
            className="text-base leading-8 max-w-md"
            style={{ color: 'var(--muted)' }}
          >
            Create a space for your goals, organise your everyday
            and celebrate the little things along the way.
          </p>

          <div
            className="mt-10 rounded-3xl p-6 max-w-md border"
            style={{
              background: 'var(--surface)',
              borderColor: 'var(--border)',
            }}
          >
            <div className="flex items-center gap-3 mb-4">
              <CheckCircle2
                size={20}
                style={{ color: 'var(--primary)' }}
              />
              <span className="text-sm font-semibold">
                Everything starts with one step.
              </span>
            </div>

            <p
              className="text-sm leading-6"
              style={{ color: 'var(--muted)' }}
            >
              Bring your plans together and give your
              everyday a little more direction.
            </p>
          </div>
        </div>

        <p
          className="relative z-10 text-xs"
          style={{ color: 'var(--muted)' }}
        >
          © 2026 PingList. Made for your everyday.
        </p>
      </section>

      {/* Right registration section */}
      <section className="flex items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-md">

          {/* Mobile logo */}
          <div className="flex lg:hidden items-center gap-3 mb-10">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center"
              style={{ background: 'var(--primary)', color: '#fff' }}
            >
              <Leaf size={21} />
            </div>

            <span className="text-xl font-extrabold">
              pinglist<span style={{ color: 'var(--primary)' }}>.</span>
            </span>
          </div>

          <div className="mb-7">
            <p
              className="text-sm font-semibold mb-3"
              style={{ color: 'var(--primary)' }}
            >
              GET STARTED
            </p>

            <h2
              className="text-3xl sm:text-4xl font-bold tracking-tight mb-3"
              style={{ fontFamily: 'Plus Jakarta Sans' }}
            >
              Create your account.
            </h2>

            <p className="text-sm" style={{ color: 'var(--muted)' }}>
              Let's make room for what matters.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">

            {/* Full name */}
            <div>
              <label className="block text-sm font-semibold mb-2">
                Full name
              </label>

              <div
                className="flex items-center gap-3 px-4 rounded-xl border"
                style={{
                  background: 'var(--surface)',
                  borderColor: 'var(--border)',
                }}
              >
                <User size={18} style={{ color: 'var(--muted)' }} />

                <input
                  type="text"
                  required
                  value={name}
                  onChange={event => setName(event.target.value)}
                  placeholder="Your name"
                  className="w-full py-3.5 text-sm outline-none bg-transparent"
                />
              </div>
            </div>

            {/* Email */}
            <div>
              <label className="block text-sm font-semibold mb-2">
                Email address
              </label>

              <div
                className="flex items-center gap-3 px-4 rounded-xl border"
                style={{
                  background: 'var(--surface)',
                  borderColor: 'var(--border)',
                }}
              >
                <Mail size={18} style={{ color: 'var(--muted)' }} />

                <input
                  type="email"
                  required
                  value={email}
                  onChange={event => setEmail(event.target.value)}
                  placeholder="you@example.com"
                  className="w-full py-3.5 text-sm outline-none bg-transparent"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="block text-sm font-semibold mb-2">
                Password
              </label>

              <div
                className="flex items-center gap-3 px-4 rounded-xl border"
                style={{
                  background: 'var(--surface)',
                  borderColor: 'var(--border)',
                }}
              >
                <Lock size={18} style={{ color: 'var(--muted)' }} />

                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={6}
                  value={password}
                  onChange={event => setPassword(event.target.value)}
                  placeholder="At least 6 characters"
                  className="w-full py-3.5 text-sm outline-none bg-transparent"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label="Toggle password visibility"
                  style={{ color: 'var(--muted)' }}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {/* Confirm password */}
            <div>
              <label className="block text-sm font-semibold mb-2">
                Confirm password
              </label>

              <div
                className="flex items-center gap-3 px-4 rounded-xl border"
                style={{
                  background: 'var(--surface)',
                  borderColor: 'var(--border)',
                }}
              >
                <Lock size={18} style={{ color: 'var(--muted)' }} />

                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  required
                  value={confirmPassword}
                  onChange={event => setConfirmPassword(event.target.value)}
                  placeholder="Enter your password again"
                  className="w-full py-3.5 text-sm outline-none bg-transparent"
                />

                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  aria-label="Toggle confirm password visibility"
                  style={{ color: 'var(--muted)' }}
                >
                  {showConfirmPassword
                    ? <EyeOff size={18} />
                    : <Eye size={18} />}
                </button>
              </div>
            </div>

            {/* Error message */}
            {error && (
              <div
                className="rounded-xl p-3 text-sm"
                style={{
                  background: 'rgba(168,67,47,0.1)',
                  color: 'var(--terracotta)',
                }}
              >
                {error}
              </div>
            )}

            {/* Register button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 rounded-xl py-4 text-sm font-semibold transition hover:opacity-90 disabled:opacity-60"
              style={{
                background: 'var(--primary)',
                color: '#fff',
              }}
            >
              {loading ? 'Creating account...' : 'Create account'}

              {!loading && <ArrowRight size={18} />}
            </button>
          </form>

          <p
            className="text-center text-sm mt-7"
            style={{ color: 'var(--muted)' }}
          >
            Already have an account?{' '}
            <Link
              to="/login"
              className="font-semibold"
              style={{ color: 'var(--primary)' }}
            >
              Sign in
            </Link>
          </p>
        </div>
      </section>
    </div>
  )
}

export default Register
