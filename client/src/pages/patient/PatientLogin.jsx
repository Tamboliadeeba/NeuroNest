import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { useLanguage } from '../../context/LanguageContext'
import api from '../../api/axios'
import NeuroNestLogo from '../../components/NeuroNestLogo'
import styles from './PatientLogin.module.css'

export default function PatientLogin() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const { setLanguage } = useLanguage()
  const [patients, setPatients] = useState([])
  const [selected, setSelected] = useState(null)
  const [password, setPassword] = useState('')
  const [useFace, setUseFace] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [faceScanning, setFaceScanning] = useState(false)

  // Fetch the list of patients from a public endpoint (no auth required)
  useEffect(() => {
    api.get('/public/patients').then(r => {
      setPatients(r.data)
      if (r.data.length > 0) setSelected(r.data[0])
    }).catch(() => {
      // Server not available — show empty state
    })
  }, [])

  const handlePasswordLogin = async (e) => {
    e.preventDefault()
    if (!selected) { setError('Please select a patient'); return }
    setError('')
    setLoading(true)
    try {
      const res = await api.post('/auth/patient-login', { patientId: selected._id, password })
      login(res.data.token, res.data.user)
      setLanguage(res.data.user.language || 'en')
      navigate('/patient/dashboard')
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed')
    } finally {
      setLoading(false)
    }
  }

  const handleFaceLogin = async () => {
    if (!selected) { setError('Please select a patient first'); return }
    setFaceScanning(true)
    setError('')
    try {
      // Simulate face scan
      await new Promise(r => setTimeout(r, 2000))
      const res = await api.post('/auth/patient-login', { patientId: selected._id, faceId: true })
      login(res.data.token, res.data.user)
      setLanguage(res.data.user.language || 'en')
      navigate('/patient/dashboard')
    } catch (err) {
      setError('Face recognition failed. Try password.')
    } finally {
      setFaceScanning(false)
    }
  }

  return (
    <div className={styles.page}>
      <div className={styles.card}>
        <div className={styles.brand}>
          <NeuroNestLogo size={72} />
          <h1 className={styles.brandName}>NeuroNest</h1>
          <p className={styles.brandSub}>Welcome! Please sign in.</p>
        </div>

        {error && <div className="alert alert-error" style={{ fontSize: '1.1rem' }}>{error}</div>}

        {patients.length > 0 && (
          <div className="form-group" style={{ marginBottom: 24 }}>
            <label className="form-label" style={{ fontSize: '1rem' }}>Who are you?</label>
            <div className={styles.patientGrid}>
              {patients.map(p => (
                <button
                  key={p._id}
                  type="button"
                  className={`${styles.patientBtn} ${selected?._id === p._id ? styles.selected : ''}`}
                  onClick={() => setSelected(p)}
                >
                  <div className={styles.patientAvatarLg}>
                    {p.photo ? <img src={p.photo} alt={p.name} /> : p.name[0]}
                  </div>
                  <span className={styles.patientBtnName}>{p.name}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {!useFace ? (
          <form onSubmit={handlePasswordLogin}>
            <div className="form-group">
              <label className="form-label" style={{ fontSize: '1rem' }}>Your PIN</label>
              <input
                type="password"
                className="form-input"
                style={{ fontSize: '1.4rem', textAlign: 'center', letterSpacing: '0.5em', padding: '16px' }}
                placeholder="• • • •"
                value={password}
                onChange={e => setPassword(e.target.value)}
                maxLength={8}
                required
              />
            </div>
            <button
              type="submit"
              className="btn btn-primary btn-xl"
              style={{ width: '100%', marginBottom: 12 }}
              disabled={loading || !selected}
            >
              {loading ? '⏳ Signing in...' : '🔑 Sign In'}
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-xl"
              style={{ width: '100%' }}
              onClick={() => setUseFace(true)}
            >
              😊 Use Face ID Instead
            </button>
          </form>
        ) : (
          <div style={{ textAlign: 'center' }}>
            <div
              className={`${styles.faceIdCircle} ${faceScanning ? styles.scanning : ''}`}
              onClick={handleFaceLogin}
              role="button"
              tabIndex={0}
              aria-label="Start face scan"
              onKeyDown={e => e.key === 'Enter' && handleFaceLogin()}
            >
              {faceScanning ? (
                <div>
                  <div style={{ fontSize: '2.5rem', marginBottom: 8 }}>📷</div>
                  <p style={{ fontSize: '1rem', color: 'var(--text-muted)' }}>Scanning...</p>
                </div>
              ) : (
                <div>
                  <div style={{ fontSize: '3rem', marginBottom: 8 }}>😊</div>
                  <p style={{ fontSize: '1.1rem', fontWeight: 700 }}>Tap to Scan</p>
                </div>
              )}
            </div>
            <p style={{ fontSize: '1.1rem', color: 'var(--text-muted)', margin: '16px 0' }}>
              Look at the camera and tap the button
            </p>
            <button
              type="button"
              className="btn btn-outline btn-lg"
              style={{ width: '100%' }}
              onClick={() => setUseFace(false)}
            >
              🔑 Use PIN Instead
            </button>
          </div>
        )}

        <p style={{ textAlign: 'center', marginTop: 16, fontSize: '1.1rem' }}>
          <Link to="/">← Back to start</Link>
        </p>

        <div className={styles.hint}>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
            Demo: Select Margaret → PIN: 1234 | Harold → PIN: 5678
          </p>
        </div>
      </div>
    </div>
  )
}
