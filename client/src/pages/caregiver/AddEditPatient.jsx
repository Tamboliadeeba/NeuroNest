import { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import CaregiverLayout from '../../components/layout/CaregiverLayout'
import api from '../../api/axios'

export default function AddEditPatient() {
  const { id } = useParams()
  const navigate = useNavigate()
  const isEdit = Boolean(id)
  const [form, setForm] = useState({
    name: '', age: '', language: 'en', diagnosisStage: 'mild', notes: '', password: '1234'
  })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (isEdit) {
      api.get(`/patients/${id}`).then(r => {
        const p = r.data
        setForm({ name: p.name, age: p.age, language: p.language, diagnosisStage: p.diagnosisStage, notes: p.notes || '', password: p.password || '1234' })
      }).catch(() => navigate('/patients'))
    }
  }, [id])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      if (isEdit) {
        await api.put(`/patients/${id}`, form)
        navigate(`/patients/${id}`)
      } else {
        const res = await api.post('/patients', form)
        navigate(`/patients/${res.data._id}`)
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save patient')
    } finally {
      setLoading(false)
    }
  }

  return (
    <CaregiverLayout>
      <div className="fade-in" style={{ maxWidth: 600, margin: '0 auto' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 28 }}>
          <Link to="/patients" style={{ color: 'var(--text-muted)', textDecoration: 'none', fontSize: '1.2rem' }}>←</Link>
          <h1 className="page-title" style={{ marginBottom: 0 }}>{isEdit ? 'Edit Patient' : 'Add New Patient'}</h1>
        </div>

        <div className="card card-lg">
          {error && <div className="alert alert-error">{error}</div>}
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Full Name *</label>
              <input className="form-input" type="text" required
                value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                placeholder="Patient's full name" />
            </div>
            <div className="form-group">
              <label className="form-label">Age *</label>
              <input className="form-input" type="number" min="1" max="120" required
                value={form.age} onChange={e => setForm(f => ({ ...f, age: e.target.value }))}
                placeholder="Patient's age" />
            </div>
            <div className="form-group">
              <label className="form-label">Preferred Language</label>
              <select className="form-input" value={form.language} onChange={e => setForm(f => ({ ...f, language: e.target.value }))}>
                <option value="en">English</option>
                <option value="es">Spanish</option>
                <option value="fr">French</option>
                <option value="ar">Arabic</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Diagnosis Stage</label>
              <select className="form-input" value={form.diagnosisStage} onChange={e => setForm(f => ({ ...f, diagnosisStage: e.target.value }))}>
                <option value="mild">Mild</option>
                <option value="moderate">Moderate</option>
                <option value="severe">Severe</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Patient Login PIN</label>
              <input className="form-input" type="text"
                value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                placeholder="Simple PIN (default: 1234)" maxLength="8" />
            </div>
            <div className="form-group">
              <label className="form-label">Notes (optional)</label>
              <textarea className="form-input" rows={3}
                value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))}
                placeholder="Any special notes about the patient..." />
            </div>
            <div style={{ display: 'flex', gap: 12, marginTop: 8 }}>
              <button type="submit" className="btn btn-primary btn-lg" style={{ flex: 1 }} disabled={loading}>
                {loading ? '⏳ Saving...' : isEdit ? '💾 Update Patient' : '✅ Add Patient'}
              </button>
              <Link to="/patients" className="btn btn-ghost btn-lg">Cancel</Link>
            </div>
          </form>
        </div>
      </div>
    </CaregiverLayout>
  )
}
