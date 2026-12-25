import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import PatientLayout from '../../../components/layout/PatientLayout'
import { useSaveScore } from '../../../hooks/useSaveScore'
import { useAuth } from '../../../context/AuthContext'
import { useLanguage } from '../../../context/LanguageContext'
import { useSpeech } from '../../../hooks/useSpeech'
import styles from './Game.module.css'

const STORIES = {
  easy: [
    { id: 1, emoji: '🌅', text: 'The sun rises in the morning.' },
    { id: 2, emoji: '🥞', text: 'We eat breakfast together.' },
    { id: 3, emoji: '🚶', text: 'We go for a walk in the garden.' },
    { id: 4, emoji: '🌙', text: 'We rest when night comes.' },
  ],
  medium: [
    { id: 1, emoji: '🎂', text: 'It was a birthday morning, full of excitement.' },
    { id: 2, emoji: '🎁', text: 'The family brought presents and flowers.' },
    { id: 3, emoji: '🎵', text: 'Everyone sang the birthday song together.' },
    { id: 4, emoji: '🍰', text: 'We shared a delicious cake.' },
    { id: 5, emoji: '💕', text: 'It was a day full of love and memories.' },
  ],
  hard: [
    { id: 1, emoji: '🌻', text: 'A warm summer morning in the garden.' },
    { id: 2, emoji: '👨‍👩‍👧', text: 'The whole family arrived for a reunion.' },
    { id: 3, emoji: '📸', text: 'We took photos under the old oak tree.' },
    { id: 4, emoji: '🍖', text: 'A wonderful barbecue lunch followed.' },
    { id: 5, emoji: '🎶', text: 'Father played guitar and we all danced.' },
    { id: 6, emoji: '⭐', text: 'As night fell, we watched the stars together.' },
  ]
}

function shuffle(arr) {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

export default function StorySequenceGame() {
  const { user } = useAuth()
  const { t } = useLanguage()
  const { speak } = useSpeech()
  const navigate = useNavigate()
  const [difficulty] = useState(() => user?.currentDifficulty || 'easy')
  const story = STORIES[difficulty]

  const [shuffled] = useState(() => shuffle(story))
  const [placed, setPlaced] = useState([]) // array of ids in order
  const [remaining, setRemaining] = useState(() => shuffle(story))
  const [phase, setPhase] = useState('preview') // preview | play | result
  const [startTime] = useState(Date.now())

  useEffect(() => {
    speak('Story Sequence game. First read the story in order. Then put the cards in the right order.')
    const timer = setTimeout(() => setPhase('play'), 3000)
    return () => clearTimeout(timer)
  }, [])

  const handlePlace = (card) => {
    setPlaced(p => [...p, card])
    setRemaining(r => r.filter(c => c.id !== card.id))
  }

  const handleUnplace = (id) => {
    const card = placed.find(c => c.id === id)
    setPlaced(p => p.filter(c => c.id !== id))
    setRemaining(r => [...r, card])
  }

  // Score: count cards in correct position
  const correctCount = placed.reduce((acc, card, idx) => acc + (card.id === idx + 1 ? 1 : 0), 0)
  const score = Math.round((correctCount / story.length) * 100)
  const duration = Math.round((Date.now() - startTime) / 1000)

  useSaveScore(phase === 'result', {
    gameType: 'story-sequence',
    score,
    difficulty,
    duration,
    correctAnswers: correctCount,
    totalQuestions: story.length
  })

  const handleFinish = () => navigate('/patient/dashboard')

  const restart = () => navigate(0)

  const medal = score >= 80 ? '🥇' : score >= 60 ? '🥈' : '🥉'

  if (phase === 'preview') {
    return (
      <PatientLayout>
        <div className="fade-in" style={{ maxWidth: 600, margin: '0 auto' }}>
          <h1 className={styles.gameTitle} style={{ marginBottom: 8 }}>📖 Story Sequence</h1>
          <p className={styles.gameInstructions}>Read the story carefully. Then you'll arrange the cards in order!</p>
          <div className={styles.storyGrid}>
            {story.map((card, i) => (
              <div key={card.id} className={styles.storyCard} style={{ borderColor: 'var(--primary)', background: 'var(--primary-light)' }}>
                <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--primary)', marginBottom: 6 }}>Step {i + 1}</div>
                <div className={styles.storyEmoji}>{card.emoji}</div>
                <p className={styles.storyText}>{card.text}</p>
              </div>
            ))}
          </div>
          <p style={{ textAlign: 'center', color: 'var(--text-muted)' }}>Game starting soon...</p>
        </div>
      </PatientLayout>
    )
  }

  if (phase === 'result') {
    return (
      <PatientLayout>
        <div className={styles.resultPage}>
          <div className={styles.resultCard}>
            <div className={styles.resultEmoji}>{medal}</div>
            <h1 className={styles.resultTitle}>{score >= 80 ? t('excellent') : score >= 60 ? t('wellDone') : t('keepTrying')}</h1>
            <div className={styles.scoreBig}>{score}%</div>
            <p className={styles.resultSub}>{correctCount} out of {story.length} cards in the right order!</p>
            <div style={{ margin: '16px 0', display: 'flex', flexDirection: 'column', gap: 8 }}>
              {placed.map((card, idx) => (
                <div key={card.id} style={{
                  padding: '10px 16px', borderRadius: 12,
                  background: card.id === idx + 1 ? 'var(--success-light)' : 'var(--danger-light)',
                  border: `2px solid ${card.id === idx + 1 ? 'var(--success)' : 'var(--danger)'}`,
                  display: 'flex', gap: 10, alignItems: 'center', fontSize: '0.95rem'
                }}>
                  <span>{card.id === idx + 1 ? '✅' : '❌'}</span>
                  <span>{card.emoji} {card.text}</span>
                </div>
              ))}
            </div>
            <div className={styles.resultBtns}>
              <button className="btn btn-primary btn-xl" onClick={restart}>{t('playAgain')}</button>
              <button className="btn btn-outline btn-xl" onClick={handleFinish}>← Back to Home</button>
            </div>
          </div>
        </div>
      </PatientLayout>
    )
  }

  return (
    <PatientLayout>
      <div className="fade-in" style={{ maxWidth: 700, margin: '0 auto' }}>
        <h1 className={styles.gameTitle} style={{ marginBottom: 4 }}>📖 Story Sequence</h1>
        <p className={styles.gameInstructions}>Put the story in the correct order — tap cards to add them!</p>

        {/* Placed sequence */}
        <div className="card" style={{ marginBottom: 20 }}>
          <p style={{ fontWeight: 700, fontSize: '1rem', marginBottom: 12, color: 'var(--text-muted)' }}>
            Your sequence ({placed.length}/{story.length}):
          </p>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', minHeight: 60 }}>
            {placed.map((card, idx) => (
              <button
                key={card.id}
                onClick={() => handleUnplace(card.id)}
                style={{
                  display: 'flex', alignItems: 'center', gap: 6,
                  background: 'var(--primary-light)', border: '2px solid var(--primary)',
                  borderRadius: 12, padding: '8px 14px', cursor: 'pointer',
                  fontSize: '1rem', fontWeight: 600
                }}
                title="Tap to remove"
              >
                <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>{idx + 1}.</span>
                <span>{card.emoji}</span>
              </button>
            ))}
            {placed.length === 0 && <p style={{ color: 'var(--text-light)', fontStyle: 'italic' }}>Tap cards below to add them here</p>}
          </div>
        </div>

        {/* Remaining cards */}
        <div className={styles.storyGrid}>
          {remaining.map(card => (
            <button
              key={card.id}
              className={styles.storyCard}
              onClick={() => handlePlace(card)}
            >
              <div className={styles.storyEmoji}>{card.emoji}</div>
              <p className={styles.storyText}>{card.text}</p>
            </button>
          ))}
        </div>

        {placed.length === story.length && (
          <div style={{ textAlign: 'center', marginTop: 20 }}>
            <button className="btn btn-primary btn-xl" onClick={() => setPhase('result')} style={{ minWidth: 200 }}>
              ✅ Check My Order
            </button>
          </div>
        )}
      </div>
    </PatientLayout>
  )
}
