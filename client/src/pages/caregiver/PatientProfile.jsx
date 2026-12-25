import { useState, useEffect, useRef } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import CaregiverLayout from '../../components/layout/CaregiverLayout'
import api from '../../api/axios'
import FaceIdSetup from '../../components/FaceIdSetup'
import styles from './PatientProfile.module.css'

export default function PatientProfile() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [patient, setPatient] = useState(null)
  const [reminders, setReminders] = useState([])
  const [alerts, setAlerts] = useState([])
  const [loading, setLoading] = useState(true)
  const fileRef = useRef()
  const lovedOneRef = useRef()
  const updateLovedOneRef = useRef()
  const [uploading, setUploading] = useState(false)
  const [lovedOneLabel, setLovedOneLabel] = useState('')
  const [updatingPhotoId, setUpdatingPhotoId] = useState(null) // id of entry being updated

  useEffect(() => {
    const load = async () => {
      try {
        const [pRes, rRes, aRes] = await Promise.all([
          api.get(`/patients/${id}`),
          api.get(`/reminders?patientId=${id}`),
          api.get(`/progress/${id}/alerts`)
        ])
        setPatient(pRes.data)
        setReminders(rRes.data)
        setAlerts(aRes.data)
      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [id])

  const handlePhotoUpload = async (e) => {
    const file = e.target.files[0]
    if (!file) return
    setUploading(true)
    const fd = new FormData()
    fd.append('photo', file)
    try {
      const res = await api.post(`/patients/${id}/photo`, fd, { headers: { 'Content-Type': 'multipart/form-data' } })
      setPatient(res.data.patient)
    } catch { alert('Upload failed') }
    finally { setUploading(false) }
  }

  const handleLovedOneUpload = async (e) => {
    const file = e.target.files[0]
    if (!file) return
    setUploading(true)
    const fd = new FormData()
    fd.append('photo', file)
    fd.append('label', lovedOneLabel || 'Loved One')
    try {
      const res = await api.post(`/patients/${id}/loved-ones`, fd, { headers: { 'Content-Type': 'multipart/form-data' } })
      setPatient(res.data.patient)
      setLovedOneLabel('')
    } catch { alert('Upload failed') }
    finally { setUploading(false) }
  }

  // Called when the caregiver clicks an existing entry to update its photo
  const handleUpdateLovedOne = async (e) => {
    const file = e.target.files[0]
    if (!file || !updatingPhotoId) return
    setUploading(true)
    const fd = new FormData()
    fd.append('photo', file)
    try {
      const res = await api.put(`/patients/${id}/loved-ones/${updatingPhotoId}`, fd, { headers: { 'Content-Type': 'multipart/form-data' } })
      setPatient(res.data.patient)
    } catch { alert('Upload failed') }
    finally { setUploading(false); setUpdatingPhotoId(null); e.target.value = '' }
  }

  const handleDeleteLovedOne = async (photoId) => {
    if (!window.confirm('Remove this photo?')) return
    setUploading(true)
    try {
      const res = await api.delete(`/patients/${id}/loved-ones/${photoId}`)
      setPatient(res.data.patient)
    } catch { alert('Delete failed') }
    finally { setUploading(false) }
  }

  if (loading) return (
    <CaregiverLayout>
      <div className="loading-center"><div className="spinner" /></div>
    </CaregiverLayout>
  )

  if (!patient) return (
    <CaregiverLayout>
      <div className="card" style={{ textAlign: 'center', padding: 60 }}>
        <p>Patient not found.</p>
        <Link to="/patients" className="btn btn-primary" style={{ marginTop: 16 }}>Back to Patients</Link>
      </div>
    </CaregiverLayout>
  )

  return (
    <CaregiverLayout>
      <div className="fade-in">
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 28 }}>
          <div className={styles.profileHeader}>
            <div className={styles.profileAvatar} onClick={() => fileRef.current?.click()}>
              {patient.photo
                ? <img src={patient.photo} alt={patient.name} />
                : <span>{patient.name[0]}</span>
              }
              <div className={styles.photoOverlay}>📷</div>
            </div>
            <input ref={fileRef} type="file" accept="image/*" hidden onChange={handlePhotoUpload} />
            <div>
              <h1 style={{ fontSize: '1.8rem', fontWeight: 800, marginBottom: 4 }}>{patient.name}</h1>
              <p style={{ color: 'var(--text-muted)', fontSize: '1rem' }}>
                Age {patient.age} · {patient.language.toUpperCase()} · 
                <span className={`badge ${patient.diagnosisStage === 'mild' ? 'badge-success' : patient.diagnosisStage === 'moderate' ? 'badge-warning' : 'badge-danger'}`} style={{ marginLeft: 8 }}>
                  {patient.diagnosisStage} stage
                </span>
              </p>
              {patient.notes && <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: 8, maxWidth: 500 }}>{patient.notes}</p>}
            </div>
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <Link to={`/progress/${id}`} className="btn btn-secondary">📈 View Progress</Link>
            <Link to={`/patients/${id}/edit`} className="btn btn-outline">✏️ Edit</Link>
          </div>
        </div>

        <div className={styles.grid}>
          {/* Loved Ones Photos */}
          <div className="card">
            <h2 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: 16 }}>💕 Loved Ones Gallery</h2>
            <div className={styles.photoGrid}>
              {patient.lovedOnesPhotos?.map((lp) => (
                <div key={lp._id} className={styles.lovedOneCard}>
                  <div
                    className={styles.lovedOnePhoto}
                    title="Click to change photo"
                    style={{ cursor: 'pointer', position: 'relative' }}
                    onClick={() => { setUpdatingPhotoId(lp._id); updateLovedOneRef.current?.click() }}
                  >
                    {lp.url
                      ? <img src={lp.url} alt={lp.label} />
                      : <span style={{ fontSize: '2.5rem' }}>👤</span>
                    }
                    <div style={{
                      position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.35)',
                      borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center',
                      opacity: 0, transition: 'opacity 0.2s',
                    }}
                      className={styles.photoHoverOverlay}
                    >
                      <span style={{ color: '#fff', fontSize: '1.3rem' }}>📷</span>
                    </div>
                  </div>
                  <p className={styles.lovedOneLabel}>{lp.label}</p>
                  <button
                    onClick={() => handleDeleteLovedOne(lp._id)}
                    disabled={uploading}
                    style={{ fontSize: '0.7rem', color: 'var(--danger)', background: 'none', border: 'none', cursor: 'pointer', marginTop: 2 }}
                    title="Remove"
                  >✕ Remove</button>
                </div>
              ))}
              <div className={styles.addPhotoCard} onClick={() => lovedOneRef.current?.click()}>
                <span>+</span>
                <p>Add Photo</p>
              </div>
            </div>
            {/* Hidden input for updating an existing entry */}
            <input ref={updateLovedOneRef} type="file" accept="image/*" hidden onChange={handleUpdateLovedOne} />
            <div style={{ marginTop: 12 }}>
              <input
                type="text"
                className="form-input"
                placeholder="Label (e.g. Daughter Emily)"
                value={lovedOneLabel}
                onChange={e => setLovedOneLabel(e.target.value)}
                style={{ marginBottom: 8 }}
              />
              <input ref={lovedOneRef} type="file" accept="image/*" hidden onChange={handleLovedOneUpload} />
              <button
                className="btn btn-outline"
                style={{ width: '100%' }}
                onClick={() => lovedOneRef.current?.click()}
                disabled={uploading}
              >
                {uploading ? '⏳ Uploading...' : '📷 Upload Loved One Photo'}
              </button>
            </div>
          </div>

          {/* Reminders */}
          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <h2 style={{ fontSize: '1.1rem', fontWeight: 700 }}>⏰ Reminders</h2>
              <Link to="/reminders" className="btn btn-outline" style={{ fontSize: '0.88rem', padding: '6px 14px', minHeight: 36 }}>Manage</Link>
            </div>
            {reminders.length === 0 ? (
              <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '20px 0' }}>No reminders set</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {reminders.map(r => (
                  <div key={r._id} className={styles.reminderItem}>
                    <span style={{ fontSize: '1.2rem' }}>{r.type === 'medicine' ? '💊' : r.type === 'checkup' ? '🏥' : '📋'}</span>
                    <div style={{ flex: 1 }}>
                      <p style={{ fontWeight: 600, fontSize: '0.95rem' }}>{r.label}</p>
                      <p style={{ fontSize: '0.83rem', color: 'var(--text-muted)' }}>{r.time} · {r.days?.join(', ')}</p>
                    </div>
                    <span className={`badge ${r.active ? 'badge-success' : 'badge-secondary'}`}>{r.active ? 'Active' : 'Off'}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Recent Activity */}
          <div className="card">
            <h2 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: 16 }}>🎮 Recent Activity</h2>
            {alerts.length === 0 ? (
              <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '20px 0' }}>No activity recorded</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {alerts.slice(0, 8).map((a, i) => (
                  <div key={i} style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                    <span style={{ fontSize: '1.1rem' }}>🎯</span>
                    <div>
                      <p style={{ fontSize: '0.92rem', fontWeight: 500 }}>{a.message}</p>
                      <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{new Date(a.timestamp).toLocaleString()}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <FaceIdSetup patient={patient} onChange={setPatient} />

          {/* Quick info */}
          <div className="card">
            <h2 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: 16 }}>📋 Patient Info</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {[
                { label: 'Current Difficulty', value: patient.currentDifficulty },
                { label: 'Diagnosis Stage', value: patient.diagnosisStage },
                { label: 'Preferred Language', value: patient.language.toUpperCase() },
                { label: 'Loved Ones Added', value: `${patient.lovedOnesPhotos?.length || 0} photos` },
                { label: 'Patient PIN', value: patient.password || '1234' },
              ].map(item => (
                <div key={item.label} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid var(--border)' }}>
                  <span style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>{item.label}</span>
                  <span style={{ fontWeight: 600, fontSize: '0.9rem' }}>{item.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </CaregiverLayout>
  )
}
