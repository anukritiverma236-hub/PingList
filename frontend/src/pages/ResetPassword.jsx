
import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import axios from 'axios'
import { LockKeyhole, Eye, EyeOff, CheckCircle2 } from 'lucide-react'

const API_URL = `${import.meta.env.VITE_API_URL || 'http://localhost:5000/api'}/auth`

function ResetPassword() {
  const { token } = useParams()
  const navigate = useNavigate()

  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()

    setError('')
    setSuccess('')

    if (password.length < 6) {
      setError('Your password must be at least 6 characters long.')
      return
    }

    if (password !== confirmPassword) {
      setError('Your passwords do not match.')
      return
    }

    setLoading(true)

    try {
      const response = await axios.post(
        `${API_URL}/reset-password/${token}`,
        { password }
      )

      setSuccess(response.data.message)

      setTimeout(() => {
        navigate('/login')
      }, 2500)
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to reset your password. Please try again.'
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
          <div
            className="w-14 h-14 rounded-2xl flex items-center justify-center mb-7"
            style={{
              background: 'var(--sidebar)',
              color: 'var(--primary)',
            }}
          >
            <LockKeyhole size={25} />
          </div>

          <p
            className="text-xs font-semibold tracking-[0.2em] mb-3"
            style={{ color: 'var(--primary)' }}
          >
            ACCOUNT RECOVERY
          </p>

          <h1 className="text-3xl font-bold mb-3">
            Create a new password
          </h1>

          <p
            className="text-sm leading-6 mb-8"
            style={{ color: 'var(--muted)' }}
          >
            Choose a new password for your PingList account.
            Make sure it's something you'll remember.
          </p>

          {success ? (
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

              <p className="text-sm leading-6">{success}</p>

              <p
                className="text-xs mt-3"
                style={{ color: 'var(--muted)' }}
              >
                Redirecting you to login...
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit}>
              <label className="block text-sm font-medium mb-2">
                New password
              </label>

              <div className="relative mb-5">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 6 characters"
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

              <label className="block text-sm font-medium mb-2">
                Confirm new password
              </label>

              <div className="relative mb-5">
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  required
                  minLength={6}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Enter your password again"
                  className="w-full rounded-xl px-4 py-3 pr-12 outline-none border"
                  style={{
                    background: 'var(--background)',
                    color: 'var(--text)',
                    borderColor: 'var(--border)',
                  }}
                />

                <button
                  type="button"
                  onClick={() =>
                    setShowConfirmPassword(!showConfirmPassword)
                  }
                  className="absolute right-4 top-1/2 -translate-y-1/2"
                  style={{ color: 'var(--muted)' }}
                >
                  {showConfirmPassword ? (
                    <EyeOff size={18} />
                  ) : (
                    <Eye size={18} />
                  )}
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
                {loading ? 'Updating password...' : 'Reset password'}
              </button>
            </form>
          )}

          <div
            className="mt-8 pt-6 border-t text-center text-sm"
            style={{
              borderColor: 'var(--border)',
              color: 'var(--muted)',
            }}
          >
            <Link
              to="/login"
              className="font-semibold"
              style={{ color: 'var(--primary)' }}
            >
              Back to login
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ResetPassword
