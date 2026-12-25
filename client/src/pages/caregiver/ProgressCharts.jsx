import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer
} from 'recharts'
import CaregiverLayout from '../../components/layout/CaregiverLayout'
import api from '../../api/axios'

export default function ProgressCharts() {
  const { patientId } = useParams()
  const [progress, setProgress] = useState(null)
  const [patient, setPatient] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const load = async () => {
      const [prRes, pRes] = await Promise.all([
        api.get(`/progress/${patientId}`),
        api.get(`/patients/${patientId}`)
      ])
      setProgress(prRes.data)
      setPatient(pRes.data)
    }
    load().catch(console.error).finally(() => setLoading(false))
  }, [patientId])

  if (loading) return (
    <CaregiverLayout>
      <div className="loading-center"><div className="spinner" /></div>
    </CaregiverLayout>
  )

  const trend = progress?.trend || 0
  const trendLabel = trend > 0 ? `+${trend} pts ↑ Improving` : trend < 0 ? `${trend} pts ↓ Declining` : '→ Stable'
  const trendColor = trend > 0 ? 'var(--success)' : trend < 0 ? 'var(--danger)' : 'var(--text-muted)'

  return (
    <CaregiverLayout>
      <div className="fade-in">
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 28 }}>
          <Link to={`/patients/${patientId}`} style={{ color: 'var(--text-muted)', textDecoration: 'none', fontSize: '1.2rem' }}>←</Link>
          <div>
            <h1 className="page-title">Progress Charts</h1>
            <p className="page-subtitle">{patient?.name}</p>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid-3" style={{ marginBottom: 28 }}>
          <div className="card" style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '2.4rem', fontWeight: 800, color: 'var(--primary)', fontFamily: 'Nunito' }}>
              {progress?.overallAvg ?? '--'}%
            </div>
            <div style={{ color: 'var(--text-muted)', fontWeight: 500, marginTop: 4 }}>Overall Avg Score</div>
          </div>
          <div className="card" style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '2.4rem', fontWeight: 800, color: trendColor, fontFamily: 'Nunito' }}>
              {trendLabel}
            </div>
            <div style={{ color: 'var(--text-muted)', fontWeight: 500, marginTop: 4 }}>Recovery Trend</div>
          </div>
          <div className="card" style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '2.4rem', fontWeight: 800, color: 'var(--secondary)', fontFamily: 'Nunito' }}>
              {progress?.totalSessions ?? 0}
            </div>
            <div style={{ color: 'var(--text-muted)', fontWeight: 500, marginTop: 4 }}>Total Sessions</div>
          </div>
        </div>

        {/* Overall Score Line Chart */}
        <div className="card" style={{ marginBottom: 24 }}>
          <h2 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: 20 }}>📈 Overall Score Over Time</h2>
          {progress?.timeline?.length > 0 ? (
            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={progress.timeline} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} />
                <Tooltip formatter={(v) => [`${v}%`, 'Score']} />
                <Line
                  type="monotone" dataKey="avgScore" stroke="var(--primary)"
                  strokeWidth={3} dot={{ r: 5, fill: 'var(--primary)' }} activeDot={{ r: 7 }}
                  name="Avg Score"
                />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
              No session data yet
            </div>
          )}
        </div>

        {/* Game-specific Bar Chart */}
        <div className="card">
          <h2 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: 20 }}>🎮 Score by Game Type</h2>
          {progress?.timeline?.length > 0 ? (
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={progress.timeline} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} />
                <Tooltip formatter={(v) => v !== null ? [`${v}%`, ''] : ['-', '']} />
                <Legend />
                <Bar dataKey="photoMatch" name="Photo Match" fill="#5B8DEF" radius={[4,4,0,0]} />
                <Bar dataKey="wordRecall" name="Word Recall" fill="#8B74D8" radius={[4,4,0,0]} />
                <Bar dataKey="storySequence" name="Story Sequence" fill="#4CAF7D" radius={[4,4,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
              No session data yet
            </div>
          )}
        </div>

        <div style={{ marginTop: 20, padding: 16, background: 'var(--warning-light)', borderRadius: 12, border: '1px solid #F5C57A' }}>
          <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>
            ⚠️ <strong>Disclaimer:</strong> This data is for care assistance purposes only and does not constitute a medical diagnosis. 
            Please consult a licensed healthcare professional for medical advice.
          </p>
        </div>
      </div>
    </CaregiverLayout>
  )
}
