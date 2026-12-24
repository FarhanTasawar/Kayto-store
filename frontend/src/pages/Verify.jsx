import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import * as api from '../services/api'
import { useAuth } from '../context/AuthContext.jsx'

export default function Verify() {
  const [email, setEmail] = useState('')
  const [code, setCode] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const { logout } = useAuth()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()

  useEffect(() => {
    const pre = searchParams.get('email')
    if (pre) {
      setEmail(pre)
    }
  }, [searchParams])

  const send = async () => {
    setMessage('')
    setError('')
    if (!email) {
      setError('Please enter your email address.')
      return
    }
    try {
      const res = await api.sendVerification(email)
      setMessage(res.data.code ? `Code: ${res.data.code}` : 'Code sent to email')
    } catch (err) {
      setMessage(err.response?.data?.detail || 'Failed to send')
    }
  }

  const verify = async () => {
    setError('')
    if (!email || code.length !== 4) {
      setError('Enter your email and the 4-digit code.')
      return
    }
    setLoading(true)
    try {
      await api.verifyCode(email, code)
      logout()
      navigate('/login')
    } catch (err) {
      setError(err.response?.data?.detail || 'Verification failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="container-kayto py-16 max-w-md">
      <h1 className="font-display text-3xl font-semibold mb-6">Verify Email</h1>
      <div className="space-y-4">
        <div>
          <label className="text-sm block mb-1">Email</label>
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full border border-line rounded-xl px-4 py-3" />
        </div>
        <div>
          <button onClick={send} className="btn-outline">Send verification code</button>
          {message && <p className="text-sm text-ink/60 mt-2">{message}</p>}
        </div>
        <div>
          <label className="text-sm block mb-1">Code</label>
          <input inputMode="numeric" maxLength={4} value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))} className="w-full border border-line rounded-xl px-4 py-3" />
        </div>
        {error && <p className="text-sm text-red-500">{error}</p>}
        <div>
          <button onClick={verify} disabled={loading} className="btn-gold">{loading ? 'Verifying...' : 'Verify'}</button>
        </div>
      </div>
    </div>
  )
}
