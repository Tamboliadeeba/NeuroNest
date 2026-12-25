import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import CaregiverLayout from '../../components/layout/CaregiverLayout'
import api from '../../api/axios'

export default function RemindersPage() {
  const [reminders, setReminders] = useState([])
  const [patients, setPatients] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({
    patientId: '', type: 'medicine', label: '', time: '08:00',
    days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], notes: ''
  })
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    const load = async () => {
      const [rRes, pRes] = await Promise.all([api.get('/reminders'), api.get('/patients')])
      setReminders(rRes.data)
      setPatients(pRes.data)
      if (pRes.data.length > 0) setForm(f => ({ ...f, patientId: pRes.data[0]._id }))
    }
    load().catch(console.error).finally(() => setLoading(false))
  }, [])

  const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

  const toggleDay = (day) => {
    setForm(f => ({
      ...f,
      days: f.days.includes(day) ? f.days.filter(d => d !== day) : [...f.days, day]
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (!form.patientId) { setError('Please select a patient'); return }
    setSaving(true)
    try {
      const res = await api.post('/reminders', form)
      setReminders(r => [res.data, ...r])
      setShowForm(false)
      setForm(f => ({ ...f, label: '', notes: '' }))
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add reminder')
    } finally {
      setSaving(false)
    }
  }

  const toggleActive = async (r) => {
    try {
      const res = await api.put(`/reminders/${r._id}`, { ...r, active: !r.active })
      setReminders(rs => rs.map(x => x._id === r._id ? res.data : x))
    } catch { alert('Failed to update') }
  }

  const handleDelete = async (id) => {
    if (!confirm('Delete this reminder?')) return
    await api.delete(`/reminders/${id}`)
    setReminders(rs => rs.filter(r => r._id !== id))
  }

  if (loading) return (
    <CaregiverLayout>
      <div className="loading-center"><div className="spinner" /></div>
    </CaregiverLayout>
  )

  const typeIcon = { medicine: '💊', checkup: '🏥', activity: '📋', other: '📌' }

  return (
    <CaregiverLayout>
      <div className="fade-in">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
          <div>
            <h1 className="page-title">Reminders</h1>
            <p className="page-subtitle">{reminders.length} reminder{reminders.length !== 1 ? 's' : ''} configured</p>
          </div>
          <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
            {showForm ? '✕ Cancel' : '+ Add Reminder'}
          </button>
        </div>

        {showForm && (
          <div className="card card-lg" style={{ marginBottom: 24 }}>
            <h2 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: 20 }}>New Reminder</h2>
            {error && <div className="alert alert-error">{error}</div>}
            <form onSubmit={handleSubmit}>
              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">Patient *</label>
                  <select className="form-input" value={form.patientId} onChange={e => setForm(f => ({ ...f, patientId: e.target.value }))} required>
                    {patients.map(p => <option key={p._id} value={p._id}>{p.name}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Type *</label>
                  <select className="form-input" value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value }))}>
                    <option value="medicine">💊 Medicine</option>
                    <option value="checkup">🏥 Check-up</option>
                    <option value="activity">📋 Activity</option>
                    <option value="other">📌 Other</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Label *</label>
                  <input className="form-input" required value={form.label}
                    onChange={e => setForm(f => ({ ...f, label: e.target.value }))}
                    placeholder="e.g. Donepezil 10mg" />
                </div>
                <div className="form-group">
                  <label className="form-label">Time *</label>
                  <input type="time" className="form-input" value={form.time}
                    onChange={e => setForm(f => ({ ...f, time: e.target.value }))} required />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Days</label>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  {DAYS.map(d => (
                    <button type="button" key={d} onClick={() => toggleDay(d)}
                      className={form.days.includes(d) ? 'btn btn-primary' : 'btn btn-ghost'}
                      style={{ padding: '6px 14px', minHeight: 38, fontSize: '0.88rem' }}>
                      {d}
                    </button>
                  ))}
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Notes</label>
                <input className="form-input" value={form.notes}
                  onChange={e => setForm(f => ({ ...f, notes: e.target.value }))}
                  placeholder="Any additional notes..." />
              </div>
              <button type="submit" className="btn btn-primary btn-lg" disabled={saving}>
                {saving ? '⏳ Saving...' : '💾 Save Reminder'}
              </button>
            </form>
          </div>
        )}

        {reminders.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: '60px 24px' }}>
            <p style={{ fontSize: '3rem', marginBottom: 16 }}>⏰</p>
            <p style={{ color: 'var(--text-muted)' }}>No reminders set yet. Add one above!</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {reminders.map(r => (
              <div key={r._id} className="card" style={{ padding: '16px 20px', display: 'flex', alignItems: 'center', gap: 14 }}>
                <span style={{ fontSize: '1.5rem' }}>{typeIcon[r.type] || '📌'}</span>
                <div style={{ flex: 1 }}>
                  <p style={{ fontWeight: 700, fontSize: '1rem' }}>{r.label}</p>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                    {r.time} · {r.days?.join(', ')} · {r.patientId?.name}
                  </p>
                  {r.notes && <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginTop: 2 }}>{r.notes}</p>}
                </div>
                <span className={`badge ${r.active ? 'badge-success' : 'badge-secondary'}`}>{r.active ? 'Active' : 'Paused'}</span>
                <button onClick={() => toggleActive(r)} className="btn btn-ghost" style={{ fontSize: '0.85rem', padding: '6px 12px', minHeight: 36 }}>
                  {r.active ? '⏸ Pause' : '▶ Resume'}
                </button>
                <button onClick={() => handleDelete(r._id)} className="btn btn-danger" style={{ fontSize: '0.85rem', padding: '6px 12px', minHeight: 36 }}>🗑️</button>
              </div>
            ))}
          </div>
        )}
      </div>
    </CaregiverLayout>
  )
}
