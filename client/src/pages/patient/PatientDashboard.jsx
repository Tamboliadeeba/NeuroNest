import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import PatientLayout from '../../components/layout/PatientLayout'
import api from '../../api/axios'
import { isDueToday } from '../../utils'
import { useAuth } from '../../context/AuthContext'
import { useLanguage } from '../../context/LanguageContext'
import { useSpeech } from '../../hooks/useSpeech'
import styles from './PatientDashboard.module.css'

export default function PatientDashboard() {
  const { user } = useAuth()
  const { t } = useLanguage()
  const { speak } = useSpeech()
  const [reminders, setReminders] = useState([])
  const [progress, setProgress] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const load = async () => {
      try {
        const [rRes, prRes] = await Promise.all([
          api.get('/reminders'),
          api.get(`/progress/${user.id}`)
        ])
        setReminders(rRes.data.filter(isDueToday))
        setProgress(prRes.data)
      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [user.id])

  const greeting = () => {
    const hour = new Date().getHours()
    if (hour < 12) return '🌅 Good Morning'
    if (hour < 17) return '☀️ Good Afternoon'
    return '🌙 Good Evening'
  }

  const GAMES = [
    {
      path: '/patient/games/photo-match',
      icon: '🖼️',
      title: 'Photo Match',
      desc: 'Match photos of your loved ones',
      color: '#5B8DEF',
      bg: '#EBF2FF'
    },
    {
      path: '/patient/games/word-recall',
      icon: '📝',
      title: 'Word Recall',
      desc: 'Remember and recall words',
      color: '#8B74D8',
      bg: '#F0EDFC'
    },
    {
      path: '/patient/games/story-sequence',
      icon: '📖',
      title: 'Story Sequence',
      desc: 'Put the story in order',
      color: '#4CAF7D',
      bg: '#E8F5EE'
    },
    {
      path: '/patient/story',
      icon: '💕',
      title: 'My Memory Story',
      desc: 'Read your personal story',
      color: '#F5A623',
      bg: '#FEF5E7'
    },
  ]

  const speakGreeting = () => {
    speak(`${greeting()}, ${user?.name}! You have ${reminders.length} reminders today. Your current score is ${progress?.overallAvg || 0} percent.`)
  }

  return (
    <PatientLayout>
      <div className="fade-in">
        {/* Greeting */}
        <div className={styles.greetingCard}>
          <div>
            <h1 className={styles.greetingTitle}>{greeting()}, {user?.name?.split(' ')[0]}!</h1>
            <p className={styles.greetingSubtitle}>
              {progress?.overallAvg !== undefined
                ? `Your score: ${progress.overallAvg}% · Keep it up! 🌟`
                : 'Welcome to your memory activities'}
            </p>
          </div>
          <button
            onClick={speakGreeting}
            className={styles.speakBtn}
            aria-label="Read greeting aloud"
          >
            🔊 Read Aloud
          </button>
        </div>

        {/* Today's reminders */}
        {!loading && reminders.length > 0 && (
          <div className={styles.remindersCard}>
            <h2 className={styles.sectionTitle}>⏰ {t('myReminders')}</h2>
            <div className={styles.reminderGrid}>
              {reminders.slice(0, 4).map(r => (
                <div key={r._id} className={styles.reminderItem}>
                  <span className={styles.reminderIcon}>
                    {r.type === 'medicine' ? '💊' : r.type === 'checkup' ? '🏥' : '📋'}
                  </span>
                  <div>
                    <p className={styles.reminderLabel}>{r.label}</p>
                    <p className={styles.reminderTime}>{r.time}</p>
                  </div>
                  <button
                    className={styles.speakSmall}
                    onClick={() => speak(`Reminder: ${r.label} at ${r.time}`)}
                    aria-label={`Read ${r.label} aloud`}
                  >🔊</button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Activity Cards */}
        <h2 className={styles.sectionTitle} style={{ marginBottom: 16 }}>🎮 Today's Activities</h2>
        <div className={styles.gamesGrid}>
          {GAMES.map(g => (
            <Link key={g.path} to={g.path} className={styles.gameCard} style={{ '--card-color': g.color, '--card-bg': g.bg }}>
              <span className={styles.gameIcon}>{g.icon}</span>
              <h3 className={styles.gameTitle}>{g.title}</h3>
              <p className={styles.gameDesc}>{g.desc}</p>
              <div className={styles.gameBtn}>Play →</div>
            </Link>
          ))}
        </div>

        {/* Score display */}
        {progress && (
          <div className={styles.scoreCard}>
            <div className={styles.scoreCircle}>
              <span className={styles.scoreNum}>{progress.overallAvg}%</span>
              <span className={styles.scoreLabel}>Your Score</span>
            </div>
            <div>
              <h3 style={{ fontSize: '1.3rem', fontWeight: 700, marginBottom: 8 }}>Your Progress</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '1rem' }}>
                You've completed {progress.totalSessions} game sessions.
              </p>
              <p style={{ color: 'var(--text-muted)', fontSize: '1rem', marginTop: 6 }}>
                {progress.trend > 0 ? '📈 Improving! Keep up the great work!' :
                 progress.trend < 0 ? '💪 Keep trying, you can do it!' :
                 '⭐ Steady progress — well done!'}
              </p>
            </div>
          </div>
        )}
      </div>
    </PatientLayout>
  )
}
