import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { useLanguage } from '../../context/LanguageContext'
import api from '../../api/axios'
import FaceCamera from '../../components/FaceCamera'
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
  const [deviceToken, setDeviceToken] = useState(() => localStorage.getItem('deviceToken'))
  const [setup, setSetup] = useState({ email: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const deviceHeaders = { headers: { 'X-Device-Token': deviceToken } }

  const forgetDevice = () => {
    localStorage.removeItem('deviceToken')
    setDeviceToken(null)
    setPatients([])
    setSelected(null)
  }

  // Only the patients of the caregiver who set up this device
  useEffect(() => {
    if (!deviceToken) return
    api.get('/public/patients', deviceHeaders).then(r => {
      setPatients(r.data)
      if (r.data.length > 0) setSelected(r.data[0])
    }).catch(err => {
      if (err.response?.status === 403) forgetDevice()
      else setError('Cannot reach the server. Please try again.')
    })
  }, [deviceToken]) // eslint-disable-line react-hooks/exhaustive-deps

  const handleSetup = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const res = await api.post('/auth/login', setup)
      localStorage.setItem('deviceToken', res.data.deviceToken)
      setDeviceToken(res.data.deviceToken)
      setSetup({ email: '', password: '' })
    } catch (err) {
      setError(err.response?.data?.message || 'Setup failed')
    } finally {
      setLoading(false)
    }
  }

  const handlePasswordLogin = async (e) => {
    e.preventDefault()
    if (!selected) { setError('Please select a patient'); return }
    setError('')
    setLoading(true)
    try {
      const res = await api.post('/auth/patient-login', { patientId: selected._id, password }, deviceHeaders)
      login(res.data.token, res.data.user)
      setLanguage(res.data.user.language || 'en')
      navigate('/patient/dashboard')
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed')
    } finally {
      setLoading(false)
    }
  }

  const handleFaceLogin = async (descriptor) => {
    setError('')
    const res = await api.post('/auth/patient-login', { patientId: selected._id, descriptor }, deviceHeaders)
    login(res.data.token, res.data.user)
    setLanguage(res.data.user.language || 'en')
    navigate('/patient/dashboard')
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

        {!deviceToken ? (
          <form onSubmit={handleSetup}>
            <p style={{ marginBottom: 16, textAlign: 'center' }}>
              <strong>Caregiver:</strong> sign in once to set up this device for your patient.
            </p>
            <div className="form-group">
              <label className="form-label">Caregiver email</label>
              <input type="email" className="form-input" required value={setup.email}
                onChange={e => setSetup(s => ({ ...s, email: e.target.value }))} />
            </div>
            <div className="form-group">
              <label className="form-label">Caregiver password</label>
              <input type="password" className="form-input" required value={setup.password}
                onChange={e => setSetup(s => ({ ...s, password: e.target.value }))} />
            </div>
            <button type="submit" className="btn btn-primary btn-xl" style={{ width: '100%' }} disabled={loading}>
              {loading ? '⏳ Setting up...' : 'Set up this device'}
            </button>
          </form>
        ) : useFace && selected ? (
          <div>
            {selected.hasFace ? (
              <FaceCamera key={selected._id} buttonLabel="😊 Scan my face" onFace={handleFaceLogin} />
            ) : (
              <p style={{ textAlign: 'center', marginBottom: 16 }}>
                Face ID is not set up for {selected.name}. A caregiver can add it on the patient's profile page.
              </p>
            )}
            <button type="button" className="btn btn-outline btn-lg" style={{ width: '100%', marginTop: 10 }} onClick={() => setUseFace(false)}>
              🔑 Use PIN Instead
            </button>
          </div>
        ) : (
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
              style={{ width: '100%', marginBottom: 12 }}
              onClick={() => { setError(''); setUseFace(true) }}
              disabled={!selected}
            >
              😊 Use Face ID Instead
            </button>
            <button type="button" className="btn btn-ghost" style={{ width: '100%' }} onClick={forgetDevice}>
              Caregiver: remove patients from this device
            </button>
          </form>
        )}

        <p style={{ textAlign: 'center', marginTop: 16, fontSize: '1.1rem' }}>
          <Link to="/">← Back to start</Link>
        </p>
      </div>
    </div>
  )
}
