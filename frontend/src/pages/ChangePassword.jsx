
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import axios from 'axios'
import { ArrowLeft, LockKeyhole, Eye, EyeOff, CheckCircle2 } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

const API_URL = `${import.meta.env.VITE_API_URL || 'http://localhost:5000/api'}/users`

function ChangePassword() {
  const { token } = useAuth()
  const navigate = useNavigate()

  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')

  const [showCurrent, setShowCurrent] = useState(false)
  const [showNew, setShowNew] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)

  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()

    setError('')
    setSuccess('')

    if (newPassword.length < 6) {
      setError('Your new password must be at least 6 characters long.')
      return
    }

    if (newPassword !== confirmPassword) {
      setError('Your new passwords do not match.')
      return
    }

    if (currentPassword === newPassword) {
      setError('Your new password must be different from your current password.')
      return
    }

    setLoading(true)

    try {
      const response = await axios.post(
        `${API_URL}/change-password`,
        {
          currentPassword,
          newPassword,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      )

      setSuccess(response.data.message)

      setTimeout(() => {
        navigate('/dashboard')
      }, 2500)
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to change your password. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  const inputStyle = {
    background: 'var(--background)',
    color: 'var(--text)',
    borderColor: 'var(--border)',
  }

  return (
    <div
      className="min-h-screen flex items-center justify-center px-5 py-10"
      style={{ background: 'var(--background)', color: 'var(--text)' }}
    >
      <div className="w-full max-w-md">

        <Link
          to="/dashboard"
          className="inline-flex items-center gap-2 mb-10 text-sm"
          style={{ color: 'var(--muted)' }}
        >
          <ArrowLeft size={17} />
          Back to dashboard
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
            ACCOUNT SECURITY
          </p>

          <h1 className="text-3xl font-bold mb-3">
            Change password
          </h1>

          <p
            className="text-sm leading-6 mb-8"
            style={{ color: 'var(--muted)' }}
          >
            Update your password to keep your PingList account secure.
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
                Returning to your dashboard...
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit}>

              <label className="block text-sm font-medium mb-2">
                Current password
              </label>

              <div className="relative mb-5">
                <input
                  type={showCurrent ? 'text' : 'password'}
                  required
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="Enter current password"
                  className="w-full rounded-xl px-4 py-3 pr-12 outline-none border"
                  style={inputStyle}
                />

                <button
                  type="button"
                  onClick={() => setShowCurrent(!showCurrent)}
                  className="absolute right-4 top-1/2 -translate-y-1/2"
                  style={{ color: 'var(--muted)' }}
                >
                  {showCurrent ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>

              <label className="block text-sm font-medium mb-2">
                New password
              </label>

              <div className="relative mb-5">
                <input
                  type={showNew ? 'text' : 'password'}
                  required
                  minLength={6}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="At least 6 characters"
                  className="w-full rounded-xl px-4 py-3 pr-12 outline-none border"
                  style={inputStyle}
                />

                <button
                  type="button"
                  onClick={() => setShowNew(!showNew)}
                  className="absolute right-4 top-1/2 -translate-y-1/2"
                  style={{ color: 'var(--muted)' }}
                >
                  {showNew ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>

              <label className="block text-sm font-medium mb-2">
                Confirm new password
              </label>

              <div className="relative mb-5">
                <input
                  type={showConfirm ? 'text' : 'password'}
                  required
                  minLength={6}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Enter new password again"
                  className="w-full rounded-xl px-4 py-3 pr-12 outline-none border"
                  style={inputStyle}
                />

                <button
                  type="button"
                  onClick={() => setShowConfirm(!showConfirm)}
                  className="absolute right-4 top-1/2 -translate-y-1/2"
                  style={{ color: 'var(--muted)' }}
                >
                  {showConfirm ? <EyeOff size={18} /> : <Eye size={18} />}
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
                {loading ? 'Updating password...' : 'Update password'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}

export default ChangePassword
