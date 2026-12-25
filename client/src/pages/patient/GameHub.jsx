import { Link } from 'react-router-dom'
import PatientLayout from '../../components/layout/PatientLayout'
import { useAuth } from '../../context/AuthContext'
import { useLanguage } from '../../context/LanguageContext'
import { useSpeech } from '../../hooks/useSpeech'

const GAMES = [
  {
    path: '/patient/games/photo-match',
    icon: '🖼️',
    title: 'Photo Match',
    desc: 'Find matching photos of your loved ones. Touch two cards to flip them over!',
    color: '#5B8DEF',
    bg: '#EBF2FF',
    badge: 'Memory'
  },
  {
    path: '/patient/games/word-recall',
    icon: '📝',
    title: 'Word Recall',
    desc: 'Remember a list of words, then pick them from a bigger list.',
    color: '#8B74D8',
    bg: '#F0EDFC',
    badge: 'Language'
  },
  {
    path: '/patient/games/story-sequence',
    icon: '📖',
    title: 'Story Sequence',
    desc: 'Put the story pictures in the right order to tell a story.',
    color: '#4CAF7D',
    bg: '#E8F5EE',
    badge: 'Narrative'
  },
]

export default function GameHub() {
  const { user } = useAuth()
  const { t } = useLanguage()
  const { speak } = useSpeech()

  return (
    <PatientLayout>
      <div className="fade-in" style={{ maxWidth: 700, margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: 36 }}>
          <h1 style={{ fontSize: '2rem', fontWeight: 800, marginBottom: 8 }}>🎮 Memory Games</h1>
          <p style={{ fontSize: '1.1rem', color: 'var(--text-muted)' }}>
            Choose a game to play. These activities help keep your mind sharp!
          </p>
          <button
            className="btn btn-outline"
            style={{ marginTop: 12 }}
            onClick={() => speak('Choose a memory game to play. Photo Match, Word Recall, or Story Sequence. These activities help keep your mind sharp!')}
          >
            🔊 Read Instructions
          </button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {GAMES.map(g => (
            <Link
              key={g.path}
              to={g.path}
              style={{
                background: g.bg,
                borderRadius: 20,
                padding: '28px 32px',
                textDecoration: 'none',
                display: 'flex',
                alignItems: 'center',
                gap: 24,
                border: `2px solid transparent`,
                transition: 'all 0.2s',
              }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = g.color; e.currentTarget.style.transform = 'translateX(4px)' }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = 'transparent'; e.currentTarget.style.transform = 'none' }}
            >
              <span style={{ fontSize: '3rem', flexShrink: 0 }}>{g.icon}</span>
              <div style={{ flex: 1 }}>
                <h2 style={{ fontSize: '1.4rem', fontWeight: 800, color: g.color, marginBottom: 6 }}>{g.title}</h2>
                <p style={{ fontSize: '1rem', color: 'var(--text-muted)', lineHeight: 1.5 }}>{g.desc}</p>
              </div>
              <div style={{
                background: g.color, color: 'white', padding: '14px 24px',
                borderRadius: 14, fontWeight: 700, fontSize: '1.1rem', flexShrink: 0,
                minHeight: 52, display: 'flex', alignItems: 'center'
              }}>
                Play →
              </div>
            </Link>
          ))}
        </div>

        <div style={{ textAlign: 'center', marginTop: 28 }}>
          <Link to="/patient/dashboard" className="btn btn-ghost btn-lg">
            ← Back to Dashboard
          </Link>
        </div>
      </div>
    </PatientLayout>
  )
}
