import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import CaregiverLayout from '../../components/layout/CaregiverLayout'
import api from '../../api/axios'

export default function PatientList() {
  const [patients, setPatients] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')

  useEffect(() => {
    api.get('/patients').then(r => setPatients(r.data)).catch(console.error).finally(() => setLoading(false))
  }, [])

  const filtered = patients.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase())
  )

  const handleDelete = async (id) => {
    if (!confirm('Remove this patient?')) return
    try {
      await api.delete(`/patients/${id}`)
      setPatients(ps => ps.filter(p => p._id !== id))
    } catch (err) {
      alert('Failed to delete patient')
    }
  }

  if (loading) return (
    <CaregiverLayout>
      <div className="loading-center"><div className="spinner" /></div>
    </CaregiverLayout>
  )

  return (
    <CaregiverLayout>
      <div className="fade-in">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
          <div className="page-header" style={{ marginBottom: 0 }}>
            <h1 className="page-title">Patients</h1>
            <p className="page-subtitle">{patients.length} patient{patients.length !== 1 ? 's' : ''} registered</p>
          </div>
          <Link to="/patients/new" className="btn btn-primary">+ Add Patient</Link>
        </div>

        <div className="card" style={{ marginBottom: 24 }}>
          <input
            type="text"
            className="form-input"
            placeholder="🔍 Search patients by name..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>

        {filtered.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: '60px 24px' }}>
            <p style={{ fontSize: '3rem', marginBottom: 16 }}>👥</p>
            <p style={{ color: 'var(--text-muted)', marginBottom: 16 }}>
              {search ? 'No patients match your search.' : 'No patients added yet.'}
            </p>
            {!search && <Link to="/patients/new" className="btn btn-primary">Add First Patient</Link>}
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {filtered.map(p => (
              <div key={p._id} className="card" style={{ padding: '20px 24px', display: 'flex', alignItems: 'center', gap: 16 }}>
                <div style={{
                  width: 56, height: 56, borderRadius: '50%', background: 'var(--primary)',
                  color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontWeight: 700, fontSize: '1.3rem', flexShrink: 0, overflow: 'hidden'
                }}>
                  {p.photo ? <img src={p.photo} alt={p.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : p.name[0]}
                </div>
                <div style={{ flex: 1 }}>
                  <h3 style={{ fontWeight: 700, marginBottom: 4 }}>{p.name}</h3>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                    Age {p.age} · {p.diagnosisStage} stage · {p.language.toUpperCase()} · Difficulty: {p.currentDifficulty}
                  </p>
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <Link to={`/progress/${p._id}`} className="btn btn-ghost" style={{ fontSize: '0.88rem', padding: '8px 14px', minHeight: 38 }}>
                    📈 Progress
                  </Link>
                  <Link to={`/patients/${p._id}`} className="btn btn-outline" style={{ fontSize: '0.88rem', padding: '8px 14px', minHeight: 38 }}>
                    View
                  </Link>
                  <Link to={`/patients/${p._id}/edit`} className="btn btn-ghost" style={{ fontSize: '0.88rem', padding: '8px 14px', minHeight: 38 }}>
                    ✏️ Edit
                  </Link>
                  <button onClick={() => handleDelete(p._id)} className="btn btn-danger" style={{ fontSize: '0.88rem', padding: '8px 14px', minHeight: 38 }}>
                    🗑️
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </CaregiverLayout>
  )
}
