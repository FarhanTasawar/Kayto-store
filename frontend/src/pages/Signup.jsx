import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { User, Store, Eye, EyeOff, Check } from 'lucide-react'
import { useAuth } from '../context/AuthContext.jsx'

export default function Signup() {
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm_password: '', role: 'customer' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const { signup } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    if (form.password !== form.confirm_password) {
      setError('Passwords do not match.')
      setLoading(false)
      return
    }
    try {
      const user = await signup(form.name, form.email, form.password, form.role, form.confirm_password)
      if (!user.is_verified) {
        navigate(`/verify?email=${encodeURIComponent(user.email)}`)
        return
      }
      navigate(user.role === 'admin' ? '/admin' : '/')
    } catch (err) {
      setError(err.response?.data?.detail || 'Signup failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="container-kayto py-16 max-w-md">
      <p className="eyebrow mb-2">Join Kayto</p>
      <h1 className="font-display text-3xl font-semibold mb-8">Create Your Account</h1>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="text-sm font-medium block mb-1.5">Full Name</label>
          <input
            required
            value={form.name}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            className="w-full border border-line rounded-xl px-4 py-3 outline-none focus:border-gold"
            placeholder="Malik Ahmed"
          />
        </div>
        <div>
          <label className="text-sm font-medium block mb-1.5">Email</label>
          <input
            type="email"
            required
            value={form.email}
            onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
            className="w-full border border-line rounded-xl px-4 py-3 outline-none focus:border-gold"
            placeholder="you@example.com"
          />
        </div>
        <div>
          <label className="text-sm font-medium block mb-1.5">Password</label>
          <div className="relative">
            <input
              type={showPassword ? 'text' : 'password'}
              required
              minLength={8}
              value={form.password}
              onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
              className="w-full border border-line rounded-xl px-4 py-3 pr-12 outline-none focus:border-gold"
              placeholder="Minimum 8 characters"
            />
            <button type="button" onClick={() => setShowPassword((v) => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-ink/50" aria-label="Toggle password visibility">
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
          <div className="grid grid-cols-2 gap-2 mt-2 text-xs text-ink/50">
            <span className={form.password.length >= 8 ? 'text-emerald-600' : ''}>{form.password.length >= 8 ? <Check size={12} className="inline mr-1" /> : null}8+ characters</span>
            <span className={/[A-Z]/.test(form.password) && /[a-z]/.test(form.password) ? 'text-emerald-600' : ''}>{/[A-Z]/.test(form.password) && /[a-z]/.test(form.password) ? <Check size={12} className="inline mr-1" /> : null}Upper & lowercase</span>
            <span className={/\d/.test(form.password) ? 'text-emerald-600' : ''}>{/\d/.test(form.password) ? <Check size={12} className="inline mr-1" /> : null}One number</span>
          </div>
        </div>
        <div>
          <label className="text-sm font-medium block mb-1.5">Confirm Password</label>
          <input
            type={showPassword ? 'text' : 'password'}
            required
            minLength={8}
            value={form.confirm_password}
            onChange={(e) => setForm((f) => ({ ...f, confirm_password: e.target.value }))}
            className="w-full border border-line rounded-xl px-4 py-3 outline-none focus:border-gold"
            placeholder="Enter password again"
          />
        </div>

        <div>
          <label className="text-sm font-medium block mb-2">I want to sign up as</label>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setForm((f) => ({ ...f, role: 'customer' }))}
              className={`flex flex-col items-center gap-2 border rounded-xl py-4 transition-colors ${
                form.role === 'customer' ? 'border-gold bg-gold/10' : 'border-line'
              }`}
            >
              <User size={20} />
              <span className="text-sm font-medium">Customer</span>
            </button>
            <button
              type="button"
              onClick={() => setForm((f) => ({ ...f, role: 'vendor' }))}
              className={`flex flex-col items-center gap-2 border rounded-xl py-4 transition-colors ${
                form.role === 'vendor' ? 'border-gold bg-gold/10' : 'border-line'
              }`}
            >
              <Store size={20} />
              <span className="text-sm font-medium">Seller</span>
            </button>
          </div>
        </div>

        {error && <p className="text-sm text-red-500">{error}</p>}
        <button type="submit" disabled={loading} className="btn-gold w-full disabled:opacity-60">
          {loading ? 'Creating account...' : 'Create Account'}
        </button>
      </form>

      <p className="text-sm text-ink/60 mt-6">
        Already have an account?{' '}
        <Link to="/login" className="text-gold-dark font-medium hover:underline">
          Sign in
        </Link>
      </p>
    </div>
  )
}
