
import { useState } from 'react'
import { Link } from 'react-router-dom'
import axios from 'axios'
import { ArrowLeft, Mail, CheckCircle2 } from 'lucide-react'

const API_URL = `${import.meta.env.VITE_API_URL || 'http://localhost:5000/api'}/auth`

function ForgotPassword() {
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()

    setMessage('')
    setError('')
    setLoading(true)

    try {
      const response = await axios.post(
        `${API_URL}/forgot-password`,
        { email }
      )

      setMessage(response.data.message)
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Something went wrong. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-5 py-10"
      style={{ background: 'var(--background)', color: 'var(--text)' }}
    >
      <div className="w-full max-w-md">

        <Link
          to="/login"
          className="inline-flex items-center gap-2 mb-10 text-sm"
          style={{ color: 'var(--muted)' }}
        >
          <ArrowLeft size={17} />
          Back to login
        </Link>

        <div
          className="rounded-3xl p-8 sm:p-10 shadow-sm border"
          style={{
            background: 'var(--surface)',
            borderColor: 'var(--border)',
          }}
        >
          <div
            className="w-14 h-14 rounded-2xl flex items-center justify-center mb-7"
            style={{ background: 'var(--sidebar)', color: 'var(--primary)' }}
          >
            <Mail size={25} />
          </div>

          <p
            className="text-xs font-semibold tracking-[0.2em] mb-3"
            style={{ color: 'var(--primary)' }}
          >
            ACCOUNT RECOVERY
          </p>

          <h1 className="text-3xl font-bold mb-3">
            Forgot your password?
          </h1>

          <p className="text-sm leading-6 mb-8"
            style={{ color: 'var(--muted)' }}
          >
            It happens! Enter the email address associated with your
            PingList account and we'll send you a link to reset your password.
          </p>

          {message ? (
            <div
              className="rounded-xl p-5 border"
              style={{
                background: 'var(--sidebar)',
                borderColor: 'var(--border)',
              }}
            >
              <CheckCircle2
                size={25}
                className="mb-3"
                style={{ color: 'var(--primary)' }}
              />

              <p className="text-sm leading-6">{message}</p>

              <p
                className="text-xs mt-3"
                style={{ color: 'var(--muted)' }}
              >
                Check your inbox and spam folder.
              </p>
            </div>
          ) : (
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

              {error && (
                <p className="text-sm mb-4"
                  style={{ color: 'var(--terracotta)' }}
                >
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-xl py-3 font-semibold text-sm transition-opacity disabled:opacity-60"
                style={{
                  background: 'var(--primary)',
                  color: '#FFFFFF',
                }}
              >
                {loading ? 'Sending link...' : 'Send reset link'}
              </button>
            </form>
          )}

          <div
            className="mt-8 pt-6 border-t text-center text-sm"
            style={{ borderColor: 'var(--border)', color: 'var(--muted)' }}
          >
            Remember your password?{' '}
            <Link
              to="/login"
              className="font-semibold"
              style={{ color: 'var(--primary)' }}
            >
              Log in
            </Link>
          </div>
        </div>

        <p className="text-center text-xs mt-6"
          style={{ color: 'var(--muted)' }}
        >
          PingList · A little more organised, every day.
        </p>
      </div>
    </div>
  )
}

export default ForgotPassword
