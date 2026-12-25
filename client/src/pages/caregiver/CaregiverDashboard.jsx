import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import CaregiverLayout from '../../components/layout/CaregiverLayout'
import api from '../../api/axios'
import { isDueToday } from '../../utils'
import { useAuth } from '../../context/AuthContext'
import styles from './CaregiverDashboard.module.css'

export default function CaregiverDashboard() {
  const { user } = useAuth()
  const [patients, setPatients] = useState([])
  const [reminders, setReminders] = useState([])
  const [alerts, setAlerts] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [pRes, rRes] = await Promise.all([
          api.get('/patients'),
          api.get('/reminders')
        ])
        setPatients(pRes.data)
        setReminders(rRes.data)

        // Fetch alerts for all patients
        const alertPromises = pRes.data.slice(0, 3).map(p =>
          api.get(`/progress/${p._id}/alerts`).then(r => r.data.slice(0, 2)).catch(() => [])
        )
        const allAlerts = (await Promise.all(alertPromises)).flat()
        setAlerts(allAlerts.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp)).slice(0, 6))
      } catch (err) {
        console.error('Dashboard fetch error:', err)
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [])

  const activeReminders = reminders.filter(r => r.active)
  const todayReminders = reminders.filter(isDueToday)
  const today = new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })

  if (loading) return (
    <CaregiverLayout>
      <div className="loading-center"><div className="spinner" /><p>Loading dashboard...</p></div>
    </CaregiverLayout>
  )

  return (
    <CaregiverLayout>
      <div className="fade-in">
        <div className="page-header">
          <h1 className="page-title">Welcome back, {user?.name?.split(' ')[0]} 👋</h1>
          <p className="page-subtitle">{today}</p>
        </div>

        {/* Stats */}
        <div className="grid-4" style={{ marginBottom: 32 }}>
          <div className={styles.statCard} style={{ '--accent': '#5B8DEF', '--accent-light': '#EBF2FF' }}>
            <div className={styles.statIcon}>👥</div>
            <div className={styles.statValue}>{patients.length}</div>
            <div className={styles.statLabel}>Patients</div>
          </div>
          <div className={styles.statCard} style={{ '--accent': '#8B74D8', '--accent-light': '#F0EDFC' }}>
            <div className={styles.statIcon}>⏰</div>
            <div className={styles.statValue}>{activeReminders.length}</div>
            <div className={styles.statLabel}>Active Reminders</div>
          </div>
          <div className={styles.statCard} style={{ '--accent': '#4CAF7D', '--accent-light': '#E8F5EE' }}>
            <div className={styles.statIcon}>🎮</div>
            <div className={styles.statValue}>{alerts.length}</div>
            <div className={styles.statLabel}>Recent Activities</div>
          </div>
          <div className={styles.statCard} style={{ '--accent': '#F5A623', '--accent-light': '#FEF5E7' }}>
            <div className={styles.statIcon}>📈</div>
            <div className={styles.statValue}>
              {patients.length > 0 ? 'Active' : 'None'}
            </div>
            <div className={styles.statLabel}>Monitoring Status</div>
          </div>
        </div>

        <div className={styles.grid2}>
          {/* Patients section */}
          <div className="card">
            <div className={styles.sectionHeader}>
              <h2 className={styles.sectionTitle}>My Patients</h2>
              <Link to="/patients/new" className="btn btn-primary" style={{ padding: '8px 16px', fontSize: '0.9rem', minHeight: '36px' }}>+ Add</Link>
            </div>
            {patients.length === 0 ? (
              <div className={styles.empty}>
                <p>No patients added yet.</p>
                <Link to="/patients/new" className="btn btn-primary" style={{ marginTop: 12 }}>Add First Patient</Link>
              </div>
            ) : (
              <div className={styles.patientList}>
                {patients.map(p => (
                  <Link key={p._id} to={`/patients/${p._id}`} className={styles.patientRow}>
                    <div className={styles.patientAvatar}>
                      {p.photo ? <img src={p.photo} alt={p.name} /> : p.name[0]}
                    </div>
                    <div className={styles.patientInfo}>
                      <span className={styles.patientName}>{p.name}</span>
                      <span className={styles.patientMeta}>Age {p.age} · {p.diagnosisStage} stage</span>
                    </div>
                    <span className={`badge ${p.diagnosisStage === 'mild' ? 'badge-success' : p.diagnosisStage === 'moderate' ? 'badge-warning' : 'badge-danger'}`}>
                      {p.diagnosisStage}
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Recent Alerts */}
          <div className="card">
            <div className={styles.sectionHeader}>
              <h2 className={styles.sectionTitle}>Recent Activity</h2>
            </div>
            {alerts.length === 0 ? (
              <div className={styles.empty}><p>No recent activity yet.</p></div>
            ) : (
              <div className={styles.alertList}>
                {alerts.map((a, i) => (
                  <div key={i} className={styles.alertRow}>
                    <span className={styles.alertIcon}>🎮</span>
                    <div>
                      <p className={styles.alertMsg}>{a.message}</p>
                      <p className={styles.alertTime}>{new Date(a.timestamp).toLocaleString()}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Upcoming reminders */}
        {todayReminders.length > 0 && (
          <div className="card" style={{ marginTop: 24 }}>
            <div className={styles.sectionHeader}>
              <h2 className={styles.sectionTitle}>Today's Reminders</h2>
              <Link to="/reminders" className="btn btn-ghost" style={{ padding: '6px 14px', fontSize: '0.9rem', minHeight: '36px' }}>View all</Link>
            </div>
            <div className={styles.reminderGrid}>
              {todayReminders.slice(0, 6).map(r => (
                <div key={r._id} className={styles.reminderChip}>
                  <span>{r.type === 'medicine' ? '💊' : r.type === 'checkup' ? '🏥' : '📋'}</span>
                  <div>
                    <span className={styles.reminderLabel}>{r.label}</span>
                    <span className={styles.reminderTime}>{r.time} · {r.patientId?.name}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </CaregiverLayout>
  )
}
