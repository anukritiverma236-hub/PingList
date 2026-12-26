
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Eye, EyeOff } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const { login } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      await login(email, password)
      navigate('/dashboard')
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to log in. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div
      className="min-h-screen flex items-center justify-center px-5 py-10"
      style={{ background: 'var(--background)', color: 'var(--text)' }}
    >
      <div className="w-full max-w-md">
        <div
          className="rounded-3xl p-8 sm:p-10 shadow-sm border"
          style={{
            background: 'var(--surface)',
            borderColor: 'var(--border)',
          }}
        >
          <p
            className="text-xs font-semibold tracking-[0.2em] mb-3"
            style={{ color: 'var(--primary)' }}
          >
            WELCOME BACK
          </p>

          <h1 className="text-3xl font-bold mb-3">
            Log in to PingList
          </h1>

          <p className="text-sm mb-8" style={{ color: 'var(--muted)' }}>
            Your day, a little more organised.
          </p>

          <form onSubmit={handleSubmit}>
            <label className="block text-sm font-medium mb-2">
              Email address
            </label>

            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-xl px-4 py-3 outline-none border mb-5"
              style={{
                background: 'var(--background)',
                color: 'var(--text)',
                borderColor: 'var(--border)',
              }}
            />

            <div className="flex items-center justify-between mb-2">
              <label className="text-sm font-medium">
                Password
              </label>

              <Link
                to="/forgot-password"
                className="text-xs font-semibold"
                style={{ color: 'var(--primary)' }}
              >
                Forgot password?
              </Link>
            </div>

            <div className="relative mb-5">
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full rounded-xl px-4 py-3 pr-12 outline-none border"
                style={{
                  background: 'var(--background)',
                  color: 'var(--text)',
                  borderColor: 'var(--border)',
                }}
              />

              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2"
                style={{ color: 'var(--muted)' }}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>

            {error && (
              <p
                className="text-sm mb-4"
                style={{ color: 'var(--terracotta)' }}
              >
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl py-3 font-semibold text-sm disabled:opacity-60"
              style={{
                background: 'var(--primary)',
                color: '#FFFFFF',
              }}
            >
              {loading ? 'Logging in...' : 'Log in'}
            </button>
          </form>

          <div
            className="mt-8 pt-6 border-t text-center text-sm"
            style={{
              borderColor: 'var(--border)',
              color: 'var(--muted)',
            }}
          >
            Don't have an account?{' '}
            <Link
              to="/register"
              className="font-semibold"
              style={{ color: 'var(--primary)' }}
            >
              Sign up
            </Link>
          </div>
        </div>

        <p
          className="text-center text-xs mt-6"
          style={{ color: 'var(--muted)' }}
        >
          PingList · A little more organised, every day.
        </p>
      </div>
    </div>
  )
}

export default Login
