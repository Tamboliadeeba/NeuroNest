import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import PatientLayout from '../../../components/layout/PatientLayout'
import { useSaveScore } from '../../../hooks/useSaveScore'
import { useAuth } from '../../../context/AuthContext'
import { useLanguage } from '../../../context/LanguageContext'
import { useSpeech } from '../../../hooks/useSpeech'
import styles from './Game.module.css'

const WORD_SETS = {
  easy: {
    words: ['apple', 'house', 'dog', 'sun'],
    distractors: ['car', 'book', 'fish', 'bird']
  },
  medium: {
    words: ['apple', 'house', 'dog', 'sun', 'garden', 'smile'],
    distractors: ['car', 'book', 'fish', 'bird', 'table', 'chair']
  },
  hard: {
    words: ['apple', 'house', 'dog', 'sun', 'garden', 'smile', 'music', 'river'],
    distractors: ['car', 'book', 'fish', 'bird', 'table', 'chair', 'cloud', 'flower']
  }
}

function shuffle(arr) {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

const MEMORIZE_TIME = { easy: 8, medium: 6, hard: 5 }

export default function WordRecallGame() {
  const { user } = useAuth()
  const { t } = useLanguage()
  const { speak } = useSpeech()
  const navigate = useNavigate()
  const [difficulty] = useState(() => user?.currentDifficulty || 'easy')
  const set = WORD_SETS[difficulty]

  const [phase, setPhase] = useState('memorize') // memorize | recall | result
  const [timeLeft, setTimeLeft] = useState(MEMORIZE_TIME[difficulty])
  const [allWords] = useState(() => shuffle([...set.words, ...set.distractors]))
  const [selected, setSelected] = useState([])
  const [revealed, setRevealed] = useState(false)
  const [startTime] = useState(Date.now())

  useEffect(() => {
    speak(`Word Recall game. Memorize these ${set.words.length} words carefully. ${set.words.join(', ')}`)
  }, [])

  useEffect(() => {
    if (phase !== 'memorize') return
    const timer = setInterval(() => {
      setTimeLeft(t => {
        if (t <= 1) {
          clearInterval(timer)
          setPhase('recall')
          speak('Time is up! Now select the words you remember.')
          return 0
        }
        return t - 1
      })
    }, 1000)
    return () => clearInterval(timer)
  }, [phase])

  const toggleWord = (word) => {
    setSelected(s => s.includes(word) ? s.filter(w => w !== word) : [...s, word])
  }

  const handleSubmit = () => {
    setRevealed(true)
    setPhase('result')
  }

  const correct = selected.filter(w => set.words.includes(w)).length
  const false_pos = selected.filter(w => !set.words.includes(w)).length
  const score = Math.round(Math.max(0, ((correct - false_pos * 0.5) / set.words.length) * 100))
  const duration = Math.round((Date.now() - startTime) / 1000)

  useSaveScore(phase === 'result', {
    gameType: 'word-recall',
    score: Math.min(100, score),
    difficulty,
    duration,
    correctAnswers: correct,
    totalQuestions: set.words.length
  })

  const handleFinish = () => navigate('/patient/dashboard')

  const restart = () => {
    navigate(0) // reload
  }

  if (phase === 'memorize') {
    const pct = (timeLeft / MEMORIZE_TIME[difficulty]) * 100
    return (
      <PatientLayout>
        <div className="fade-in" style={{ maxWidth: 600, margin: '0 auto' }}>
          <div className={styles.gameHeader}>
            <h1 className={styles.gameTitle}>📝 Word Recall</h1>
            <span className={`badge ${difficulty === 'easy' ? 'badge-success' : difficulty === 'medium' ? 'badge-warning' : 'badge-danger'}`}>{difficulty}</span>
          </div>
          <p className={styles.gameInstructions}>Memorize these words! You have {timeLeft} seconds.</p>
          <div className={styles.timerBar}>
            <div className={styles.timerFill} style={{ width: `${pct}%`, background: timeLeft <= 3 ? 'var(--danger)' : 'var(--primary)' }} />
          </div>
          <div className={styles.wordList}>
            {set.words.map(w => (
              <span key={w} className={styles.wordChip}>{w}</span>
            ))}
          </div>
          <p style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: '1.05rem' }}>
            🔊 Read them aloud to help remember!
          </p>
        </div>
      </PatientLayout>
    )
  }

  if (phase === 'recall' || phase === 'result') {
    const medal = score >= 80 ? '🥇' : score >= 60 ? '🥈' : '🥉'
    return (
      <PatientLayout>
        <div className="fade-in" style={{ maxWidth: 600, margin: '0 auto' }}>
          {phase === 'recall' && (
            <>
              <h1 className={styles.gameTitle} style={{ marginBottom: 8 }}>📝 Which words were on the list?</h1>
              <p className={styles.gameInstructions}>Tap the words you remember seeing.</p>
            </>
          )}
          {phase === 'result' && (
            <div className={styles.resultCard} style={{ marginBottom: 24 }}>
              <div className={styles.resultEmoji}>{medal}</div>
              <h1 className={styles.resultTitle}>{score >= 80 ? t('excellent') : score >= 60 ? t('wellDone') : t('keepTrying')}</h1>
              <div className={styles.scoreBig}>{Math.min(100, score)}%</div>
              <p className={styles.resultSub}>You got {correct} out of {set.words.length} words correct!</p>
              <div className={styles.resultBtns}>
                <button className="btn btn-primary btn-xl" onClick={restart}>{t('playAgain')}</button>
                <button className="btn btn-outline btn-xl" onClick={handleFinish}>← Back to Home</button>
              </div>
            </div>
          )}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10 }}>
            {allWords.map(w => {
              let cls = styles.answerBtn
              if (revealed) {
                if (set.words.includes(w) && selected.includes(w)) cls += ` ${styles.correct}`
                else if (!set.words.includes(w) && selected.includes(w)) cls += ` ${styles.wrong}`
                else if (set.words.includes(w) && !selected.includes(w)) cls += ` ${styles.missed}`
              } else if (selected.includes(w)) {
                cls += ` ${styles.correct}`
              }
              return (
                <button
                  key={w}
                  className={cls}
                  onClick={() => !revealed && toggleWord(w)}
                  disabled={revealed}
                >
                  {revealed && set.words.includes(w) && !selected.includes(w) && '✓ '}
                  {w}
                </button>
              )
            })}
          </div>
          {phase === 'recall' && (
            <div style={{ textAlign: 'center', marginTop: 24 }}>
              <button className="btn btn-primary btn-xl" onClick={handleSubmit} style={{ minWidth: 200 }}>
                ✅ Check My Answers
              </button>
            </div>
          )}
        </div>
      </PatientLayout>
    )
  }
}
