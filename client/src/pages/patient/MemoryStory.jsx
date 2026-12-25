import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import PatientLayout from '../../components/layout/PatientLayout'
import api from '../../api/axios'
import { useAuth } from '../../context/AuthContext'
import { useLanguage } from '../../context/LanguageContext'
import { useSpeech } from '../../hooks/useSpeech'
import styles from './MemoryStory.module.css'

export default function MemoryStory() {
  const { user } = useAuth()
  const { language, t } = useLanguage()
  const { speak, stop } = useSpeech()
  const [patient, setPatient] = useState(null)
  const [story, setStory] = useState('')
  const [loading, setLoading] = useState(false)
  const [generated, setGenerated] = useState(false)
  const [videoStatus, setVideoStatus] = useState(null)
  const [videoLoading, setVideoLoading] = useState(false)

  useEffect(() => {
    // Get patient data for story personalization
    api.get(`/auth/me`).then(r => setPatient(r.data)).catch(console.error)
  }, [])

  const generateStory = async () => {
    setLoading(true)
    try {
      const res = await api.post('/ai/story', {
        patientName: user.name,
        memories: ['morning walks in the garden', 'family dinners', 'birthday celebrations', 'holidays at the beach'],
        lovedOnes: patient?.lovedOnesPhotos?.filter(p => p.label).map(p => p.label) || ['family members'],
        language
      })
      setStory(res.data.story)
      setGenerated(true)
      speak(res.data.story)
    } catch (err) {
      setStory('Once upon a time, there was a wonderful person full of love and cherished memories. Every day brought new moments of joy with family and friends. The garden was always in bloom, and laughter filled every room.')
      setGenerated(true)
    } finally {
      setLoading(false)
    }
  }

  const generateVideo = async () => {
    setVideoLoading(true)
    try {
      const res = await api.post('/ai/video-preview', {
        patientId: user.id
      })
      setVideoStatus(res.data)
    } catch {}
    finally { setVideoLoading(false) }
  }

  const lovedOnes = patient?.lovedOnesPhotos || []

  return (
    <PatientLayout>
      <div className="fade-in" style={{ maxWidth: 700, margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <h1 style={{ fontSize: '2rem', fontWeight: 800, marginBottom: 8 }}>💕 My Memory Story</h1>
          <p style={{ fontSize: '1.1rem', color: 'var(--text-muted)' }}>
            A special story just for you, {user?.name?.split(' ')[0]}
          </p>
        </div>

        {/* Loved Ones Gallery */}
        {lovedOnes.length > 0 && (
          <div className="card" style={{ marginBottom: 24 }}>
            <h2 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: 16 }}>👨‍👩‍👧 Your Loved Ones</h2>
            <div className={styles.lovedGrid}>
              {lovedOnes.map((p, i) => (
                <div key={i} className={styles.lovedCard}>
                  <div className={styles.lovedPhoto}>
                    {p.url ? <img src={p.url} alt={p.label} /> : <span style={{ fontSize: '2.5rem' }}>👤</span>}
                  </div>
                  <p className={styles.lovedLabel}>{p.label}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Story Generation */}
        <div className="card" style={{ marginBottom: 24 }}>
          {!generated ? (
            <div style={{ textAlign: 'center', padding: '20px 0' }}>
              <div style={{ fontSize: '4rem', marginBottom: 12 }}>📖</div>
              <h2 style={{ fontSize: '1.3rem', fontWeight: 700, marginBottom: 8 }}>Generate Your Memory Story</h2>
              <p style={{ color: 'var(--text-muted)', fontSize: '1rem', marginBottom: 24 }}>
                AI will create a warm, personal story using your memories and loved ones.
              </p>
              <button
                className="btn btn-primary btn-xl"
                style={{ minWidth: 260 }}
                onClick={generateStory}
                disabled={loading}
              >
                {loading ? '✨ Creating your story...' : '✨ Generate My Story'}
              </button>
            </div>
          ) : (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                <h2 style={{ fontSize: '1.2rem', fontWeight: 700 }}>📖 Your Story</h2>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button
                    className="btn btn-outline"
                    onClick={() => speak(story)}
                    style={{ padding: '8px 16px', minHeight: 40, fontSize: '0.95rem' }}
                  >
                    🔊 Read Aloud
                  </button>
                  <button
                    className="btn btn-ghost"
                    onClick={stop}
                    style={{ padding: '8px 16px', minHeight: 40, fontSize: '0.95rem' }}
                  >
                    ⏹ Stop
                  </button>
                  <button
                    className="btn btn-ghost"
                    onClick={generateStory}
                    style={{ padding: '8px 16px', minHeight: 40, fontSize: '0.95rem' }}
                  >
                    🔄 New
                  </button>
                </div>
              </div>
              <div className={styles.storyText}>
                {story.split('\n').map((para, i) => para.trim() && (
                  <p key={i} style={{ marginBottom: 14, lineHeight: 1.8, fontSize: '1.05rem' }}>{para}</p>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Memory Video */}
        <div className="card" style={{ marginBottom: 24 }}>
          <h2 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: 8 }}>🎥 Memory Video</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '1rem', marginBottom: 16 }}>
            A slideshow of your loved ones' photos compiled into a memory video.
          </p>
          {!videoStatus ? (
            <button
              className="btn btn-secondary btn-lg"
              onClick={generateVideo}
              disabled={videoLoading}
              style={{ width: '100%' }}
            >
              {videoLoading ? '⏳ Compiling photos...' : '🎬 Create Memory Slideshow'}
            </button>
          ) : (
            <div className={styles.videoBox}>
              <div className={styles.videoPlaceholder}>
                <span style={{ fontSize: '4rem' }}>🎬</span>
                <p style={{ fontWeight: 700, fontSize: '1.1rem', marginTop: 8 }}>Memory Slideshow Ready!</p>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>{videoStatus.message}</p>
                <div className={styles.slideshowFrames}>
                  {lovedOnes.slice(0, 3).map((p, i) => (
                    <div key={i} className={styles.slideFrame}>
                      {p.url ? <img src={p.url} alt={p.label} /> : <span style={{ fontSize: '2rem' }}>👤</span>}
                      <p style={{ fontSize: '0.75rem', marginTop: 4, fontWeight: 600 }}>{p.label}</p>
                    </div>
                  ))}
                  {lovedOnes.length === 0 && <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Upload photos to see your slideshow!</p>}
                </div>
              </div>
            </div>
          )}
        </div>

        <div style={{ textAlign: 'center' }}>
          <Link to="/patient/dashboard" className="btn btn-ghost btn-lg">← Back to Dashboard</Link>
        </div>
      </div>
    </PatientLayout>
  )
}
