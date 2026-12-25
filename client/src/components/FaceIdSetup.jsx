import { useState } from 'react'
import api from '../api/axios'
import FaceCamera from './FaceCamera'

// Caregiver registers or removes the patient's face
export default function FaceIdSetup({ patient, onChange }) {
  const [open, setOpen] = useState(false)

  const save = async (descriptor) => {
    const res = await api.put(`/patients/${patient._id}/face`, { descriptor })
    onChange(res.data)
    setOpen(false)
  }

  const remove = async () => {
    if (!window.confirm('Remove Face ID for this patient?')) return
    try {
      const res = await api.delete(`/patients/${patient._id}/face`)
      onChange(res.data)
    } catch { alert('Could not remove Face ID') }
  }

  return (
    <div className="card">
      <h2 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: 8 }}>😊 Face ID</h2>
      <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: 12 }}>
        {patient.hasFace ? 'Face ID is set up.' : 'Not set up yet.'} Ask permission before registering a face.
        The photo is not saved, only numbers describing the face.
      </p>
      {open ? (
        <>
          <FaceCamera buttonLabel="📸 Save this face" onFace={save} />
          <button type="button" className="btn btn-ghost" style={{ width: '100%', marginTop: 8 }} onClick={() => setOpen(false)}>Cancel</button>
        </>
      ) : (
        <div style={{ display: 'flex', gap: 8 }}>
          <button type="button" className="btn btn-outline" style={{ flex: 1 }} onClick={() => setOpen(true)}>
            {patient.hasFace ? 'Register again' : 'Register face'}
          </button>
          {patient.hasFace && <button type="button" className="btn btn-ghost" onClick={remove}>Remove</button>}
        </div>
      )}
    </div>
  )
}
