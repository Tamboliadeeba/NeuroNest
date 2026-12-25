import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import api from '../../api/axios'
import NeuroNestLogo from '../../components/NeuroNestLogo'
import styles from './Auth.module.css'

export default function CaregiverLogin() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ email: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const res = await api.post('/auth/login', form)
      login(res.data.token, res.data.user)
      localStorage.setItem('deviceToken', res.data.deviceToken)
      navigate('/dashboard')
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className={styles.page}>
      <div className={styles.card}>
        <div className={styles.logo}>
          <NeuroNestLogo size={72} />
          <h1 className={styles.logoName}>NeuroNest</h1>
          <p className={styles.logoSub}>Memory Care Platform</p>
        </div>

        <h2 className={styles.title}>Caregiver Login</h2>
        <p className={styles.subtitle}>Sign in to manage your patients</p>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input
              type="email"
              className="form-input"
              placeholder="you@example.com"
              value={form.email}
              onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">Password</label>
            <input
              type="password"
              className="form-input"
              placeholder="••••••••"
              value={form.password}
              onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
              required
            />
          </div>
          <button type="submit" className="btn btn-primary btn-lg" style={{ width: '100%', marginTop: 8 }} disabled={loading}>
            {loading ? '⏳ Signing in...' : '🔑 Sign In'}
          </button>
        </form>

        {import.meta.env.DEV && (
          <div className={styles.hint}>
            <span className={styles.hintBox}>
              <strong>Demo:</strong> demo@neuronest.com / Demo1234
            </span>
          </div>
        )}

        <p className={styles.switchLink}>
          New to NeuroNest? <Link to="/register">Create an account</Link>
        </p>
        <p className={styles.switchLink}>
          Patient? <Link to="/patient/login">Patient Login →</Link>
        </p>
        <p className={styles.switchLink}>
          <Link to="/">← Back to start</Link>
        </p>
      </div>
    </div>
  )
}
