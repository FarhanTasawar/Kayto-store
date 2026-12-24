import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import * as api from '../services/api'

export default function ForgotPassword() {
  const [step, setStep] = useState(1)
  const [email, setEmail] = useState('')
  const [code, setCode] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const sendCode = async (event) => {
    event.preventDefault()
    setError('')
    setLoading(true)
    try {
      await api.forgotPassword(email)
      setStep(2)
      setMessage('If the email is registered, a reset code has been sent.')
    } catch (err) {
      setError(err.response?.data?.detail || 'Could not send reset code.')
    } finally {
      setLoading(false)
    }
  }

  const resetPassword = async (event) => {
    event.preventDefault()
    setError('')
    setMessage('')
    if (password !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }
    setLoading(true)
    try {
      await api.resetPassword({ email, code, password, confirm_password: confirmPassword })
      setMessage('Password updated successfully.')
      setTimeout(() => navigate('/login'), 800)
    } catch (err) {
      setError(err.response?.data?.detail || 'Could not reset password.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="container-kayto py-16 max-w-md">
      <p className="eyebrow mb-2">Account Recovery</p>
      <h1 className="font-display text-3xl font-semibold mb-8">Reset Your Password</h1>
      {step === 1 ? (
        <form onSubmit={sendCode} className="space-y-4">
          <div>
            <label className="text-sm font-medium block mb-1.5">Email address</label>
            <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="w-full border border-line rounded-xl px-4 py-3 outline-none focus:border-gold" placeholder="you@example.com" />
          </div>
          {error && <p className="text-sm text-red-500">{error}</p>}
          <button type="submit" disabled={loading} className="btn-gold w-full disabled:opacity-60">{loading ? 'Sending...' : 'Send Reset Code'}</button>
        </form>
      ) : (
        <form onSubmit={resetPassword} className="space-y-4">
          {message && <p className="text-sm text-emerald-700 bg-emerald-50 border border-emerald-100 rounded-xl px-4 py-3">{message}</p>}
          <div>
            <label className="text-sm font-medium block mb-1.5">Reset code</label>
            <input required value={code} onChange={(e) => setCode(e.target.value)} className="w-full border border-line rounded-xl px-4 py-3 outline-none focus:border-gold" placeholder="4-digit code" />
          </div>
          <div>
            <label className="text-sm font-medium block mb-1.5">New password</label>
            <input type="password" required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} className="w-full border border-line rounded-xl px-4 py-3 outline-none focus:border-gold" placeholder="8+ characters" />
          </div>
          <div>
            <label className="text-sm font-medium block mb-1.5">Confirm password</label>
            <input type="password" required minLength={8} value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} className="w-full border border-line rounded-xl px-4 py-3 outline-none focus:border-gold" />
          </div>
          {error && <p className="text-sm text-red-500">{error}</p>}
          <button type="submit" disabled={loading} className="btn-gold w-full disabled:opacity-60">{loading ? 'Updating...' : 'Update Password'}</button>
        </form>
      )}
      <p className="text-sm text-ink/60 mt-6"><Link to="/login" className="text-gold-dark font-medium hover:underline">Back to sign in</Link></p>
    </div>
  )
}
