import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { Zap, Mail, Lock, Loader2, TrendingUp, Eye, EyeOff } from 'lucide-react'
import clsx from 'clsx'

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const from = location.state?.from?.pathname || '/'

  const [form, setForm] = useState({ email: '', password: '' })
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await login(form.email, form.password)
      navigate(from, { replace: true })
    } catch (err) {
      setError(err.response?.data?.error || 'Invalid email or password')
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Sign in to your CryptoTracker account"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="bg-loss-dim border border-loss/30 text-loss rounded-lg px-4 py-3 text-sm">
            {error}
          </div>
        )}

        <div>
          <label className="label">Email</label>
          <div className="relative">
            <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
            <input
              type="email"
              className="input-field pl-9"
              placeholder="you@example.com"
              value={form.email}
              onChange={e => setForm(p => ({ ...p, email: e.target.value }))}
              required
              autoComplete="email"
            />
          </div>
        </div>

        <div>
          <label className="label">Password</label>
          <div className="relative">
            <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
            <input
              type={showPassword ? 'text' : 'password'}
              className="input-field pl-9 pr-10"
              placeholder="••••••••"
              value={form.password}
              onChange={e => setForm(p => ({ ...p, password: e.target.value }))}
              required
              autoComplete="current-password"
            />
            <button
              type="button"
              onClick={() => setShowPassword(p => !p)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300"
            >
              {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
            </button>
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className={clsx(
            'w-full py-2.5 rounded-lg font-semibold text-sm flex items-center justify-center gap-2',
            'bg-accent-purple hover:bg-accent-purple-light text-white shadow-glow-purple',
            'transition-all duration-150',
            loading && 'opacity-60 cursor-not-allowed'
          )}
        >
          {loading && <Loader2 size={16} className="animate-spin" />}
          Sign In
        </button>

        <p className="text-center text-sm text-gray-500">
          Don't have an account?{' '}
          <Link to="/register" className="text-accent-purple-light hover:underline font-medium">
            Create one
          </Link>
        </p>
      </form>
    </AuthLayout>
  )
}

export function AuthLayout({ title, subtitle, children }) {
  return (
    <div className="min-h-screen bg-bg-primary flex flex-col items-center justify-center p-4">
      {/* Background glow */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-96 h-96 bg-accent-purple/10 rounded-full blur-3xl" />
      </div>

      <div className="w-full max-w-sm relative z-10">
        {/* Logo */}
        <div className="flex flex-col items-center mb-8">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-accent-purple to-accent-blue flex items-center justify-center shadow-glow-purple mb-3">
            <Zap size={26} className="text-white" />
          </div>
          <h1 className="text-2xl font-bold text-white">{title}</h1>
          <p className="text-sm text-gray-500 mt-1">{subtitle}</p>
        </div>

        {/* Stats preview pills */}
        <div className="flex justify-center gap-3 mb-6">
          {[
            { label: 'Portfolio Tracking', color: 'text-profit' },
            { label: 'Live Prices', color: 'text-accent-purple-light' },
            { label: 'P&L Analytics', color: 'text-blue-400' },
          ].map(({ label, color }) => (
            <span key={label} className={clsx('text-xs font-medium px-2.5 py-1 rounded-full bg-bg-card border border-border', color)}>
              {label}
            </span>
          ))}
        </div>

        {/* Card */}
        <div className="card p-6">
          {children}
        </div>
      </div>
    </div>
  )
}
