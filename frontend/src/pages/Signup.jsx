import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { User, Store } from 'lucide-react'
import { useAuth } from '../context/AuthContext.jsx'

export default function Signup() {
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'customer' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { signup } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const user = await signup(form.name, form.email, form.password, form.role)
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
          <input
            type="password"
            required
            minLength={6}
            value={form.password}
            onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
            className="w-full border border-line rounded-xl px-4 py-3 outline-none focus:border-gold"
            placeholder="At least 6 characters"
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
