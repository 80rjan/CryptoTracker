import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { User, Mail, Lock, Loader2, Eye, EyeOff, Check } from 'lucide-react'
import { AuthLayout } from './Login'
import clsx from 'clsx'

export default function Register() {
  const { register } = useAuth()
  const navigate = useNavigate()

  const [form, setForm] = useState({ username: '', email: '', password: '', confirm: '' })
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const passwordStrength = () => {
    const p = form.password
    if (!p) return 0
    let score = 0
    if (p.length >= 8) score++
    if (/[A-Z]/.test(p)) score++
    if (/[0-9]/.test(p)) score++
    if (/[^a-zA-Z0-9]/.test(p)) score++
    return score
  }

  const strength = passwordStrength()
  const strengthLabel = ['', 'Weak', 'Fair', 'Good', 'Strong'][strength]
  const strengthColor = ['', 'bg-loss', 'bg-yellow-500', 'bg-blue-400', 'bg-profit'][strength]

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (form.password !== form.confirm) {
      setError('Passwords do not match')
      return
    }
    if (form.password.length < 6) {
      setError('Password must be at least 6 characters')
      return
    }

    setLoading(true)
    try {
      await register(form.username, form.email, form.password)
      navigate('/', { replace: true })
    } catch (err) {
      setError(err.response?.data?.error || 'Registration failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthLayout
      title="Create account"
      subtitle="Start tracking your crypto portfolio"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="bg-loss-dim border border-loss/30 text-loss rounded-lg px-4 py-3 text-sm">
            {error}
          </div>
        )}

        <div>
          <label className="label">Username</label>
          <div className="relative">
            <User size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
            <input
              type="text"
              className="input-field pl-9"
              placeholder="satoshi"
              value={form.username}
              onChange={e => setForm(p => ({ ...p, username: e.target.value }))}
              required
              minLength={3}
              maxLength={50}
              autoComplete="username"
            />
          </div>
        </div>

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
              minLength={6}
              autoComplete="new-password"
            />
            <button
              type="button"
              onClick={() => setShowPassword(p => !p)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300"
            >
              {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
            </button>
          </div>

          {form.password && (
            <div className="mt-1.5">
              <div className="flex gap-1 mb-1">
                {[1, 2, 3, 4].map(i => (
                  <div key={i} className={clsx('h-1 flex-1 rounded-full transition-all', i <= strength ? strengthColor : 'bg-bg-hover')} />
                ))}
              </div>
              <p className={clsx('text-xs', strength >= 3 ? 'text-profit' : strength >= 2 ? 'text-yellow-400' : 'text-loss')}>
                {strengthLabel}
              </p>
            </div>
          )}
        </div>

        <div>
          <label className="label">Confirm Password</label>
          <div className="relative">
            <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
            <input
              type={showPassword ? 'text' : 'password'}
              className={clsx(
                'input-field pl-9 pr-10',
                form.confirm && form.confirm !== form.password && 'border-loss'
              )}
              placeholder="••••••••"
              value={form.confirm}
              onChange={e => setForm(p => ({ ...p, confirm: e.target.value }))}
              required
              autoComplete="new-password"
            />
            {form.confirm && form.confirm === form.password && (
              <Check size={15} className="absolute right-3 top-1/2 -translate-y-1/2 text-profit" />
            )}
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
          Create Account
        </button>

        <p className="text-center text-sm text-gray-500">
          Already have an account?{' '}
          <Link to="/login" className="text-accent-purple-light hover:underline font-medium">
            Sign in
          </Link>
        </p>
      </form>
    </AuthLayout>
  )
}
