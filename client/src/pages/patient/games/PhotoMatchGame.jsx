import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import PatientLayout from '../../../components/layout/PatientLayout'
import api from '../../../api/axios'
import { useSaveScore } from '../../../hooks/useSaveScore'
import { useAuth } from '../../../context/AuthContext'
import { useLanguage } from '../../../context/LanguageContext'
import { useSpeech } from '../../../hooks/useSpeech'
import styles from './Game.module.css'

// Fallback emoji set used when the patient has fewer than 2 loved-one photos
const FALLBACK_SETS = {
  easy:   [
    { id: 1, emoji: '👩', label: 'Daughter' },
    { id: 2, emoji: '👦', label: 'Son' },
    { id: 3, emoji: '👴', label: 'Husband' },
    { id: 4, emoji: '🌸', label: 'Rose' },
  ],
  medium: [
    { id: 1, emoji: '👩', label: 'Daughter' },
    { id: 2, emoji: '👦', label: 'Son' },
    { id: 3, emoji: '👴', label: 'Husband' },
    { id: 4, emoji: '🌸', label: 'Rose' },
    { id: 5, emoji: '🐕', label: 'Dog' },
    { id: 6, emoji: '🏡', label: 'Home' },
  ],
  hard:   [
    { id: 1, emoji: '👩', label: 'Daughter' },
    { id: 2, emoji: '👦', label: 'Son' },
    { id: 3, emoji: '👴', label: 'Husband' },
    { id: 4, emoji: '🌸', label: 'Rose' },
    { id: 5, emoji: '🐕', label: 'Dog' },
    { id: 6, emoji: '🏡', label: 'Home' },
    { id: 7, emoji: '🎂', label: 'Birthday' },
    { id: 8, emoji: '⛺', label: 'Camping' },
  ],
}

// How many pairs to show per difficulty when using real photos
const PAIR_COUNT = { easy: 4, medium: 6, hard: 8 }

function shuffle(arr) {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

/**
 * Build the card deck.
 * Each "pair" shares the same pairId so the match check works correctly.
 */
function buildCards(difficulty, lovedOnes) {
  let pairs // array of { pairId, url?, emoji?, label }

  if (lovedOnes && lovedOnes.length >= 2) {
    const count = PAIR_COUNT[difficulty]
    pairs = lovedOnes.slice(0, count).map((lp, i) => ({
      pairId: i + 1,        // unique per pair — both copies share this
      url:    lp.url,
      label:  lp.label || 'Loved One',
      emoji:  null,
    }))
    // Not enough photos: fill the rest with picture cards
    FALLBACK_SETS[difficulty].slice(0, count - pairs.length).forEach(p => {
      pairs.push({ pairId: pairs.length + 1, url: null, label: p.label, emoji: p.emoji })
    })
  } else {
    pairs = FALLBACK_SETS[difficulty].map(p => ({
      pairId: p.id,
      url:    null,
      label:  p.label,
      emoji:  p.emoji,
    }))
  }

  // Double every pair entry and assign a unique cardId per physical card
  const deck = []
  pairs.forEach(pair => {
    deck.push({ ...pair, cardId: deck.length, flipped: false, matched: false })
    deck.push({ ...pair, cardId: deck.length, flipped: false, matched: false })
  })
  return shuffle(deck)
}

export default function PhotoMatchGame() {
  const { user } = useAuth()
  const { t } = useLanguage()
  const { speak } = useSpeech()
  const navigate = useNavigate()

  const [difficulty, setDifficulty]   = useState(user?.currentDifficulty || 'easy')
  const [lovedOnes, setLovedOnes]     = useState(null)   // null = still loading
  const [cards, setCards]             = useState([])
  const [phase, setPhase]             = useState('loading') // loading | playing | result
  const [moves, setMoves]             = useState(0)
  const [matches, setMatches]         = useState(0)
  const [startTime, setStartTime]     = useState(null)

  // Use refs for values needed inside setTimeout callbacks to avoid stale closures
  const lockedRef  = useRef(false)   // true while the "wrong pair" flip-back delay is running
  const cardsRef   = useRef([])      // always mirrors cards state

  useEffect(() => { cardsRef.current = cards }, [cards])

  // ── Load patient profile ──────────────────────────────────────────────────
  useEffect(() => {
    api.get('/patients/me')
      .then(res => {
        const photos = (res.data.lovedOnesPhotos || []).filter(lp => lp.url)
        setLovedOnes(photos)
        const diff = res.data.currentDifficulty || difficulty
        setDifficulty(diff)
        const deck = buildCards(diff, photos)
        setCards(deck)
        cardsRef.current = deck
        setPhase('playing')
        setStartTime(Date.now())
      })
      .catch(() => {
        const deck = buildCards(difficulty, [])
        setLovedOnes([])
        setCards(deck)
        cardsRef.current = deck
        setPhase('playing')
        setStartTime(Date.now())
      })
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  // ── Card click ────────────────────────────────────────────────────────────
  const handleFlip = (cardId) => {
    if (lockedRef.current) return

    const current = cardsRef.current
    const card = current.find(c => c.cardId === cardId)
    if (!card || card.flipped || card.matched) return

    // Count how many are currently flipped-but-not-matched
    const flippedUp = current.filter(c => c.flipped && !c.matched)
    if (flippedUp.length >= 2) return

    // Flip this card
    const next = current.map(c => c.cardId === cardId ? { ...c, flipped: true } : c)
    setCards(next)
    cardsRef.current = next

    const nowFlipped = next.filter(c => c.flipped && !c.matched)

    if (nowFlipped.length === 2) {
      setMoves(m => m + 1)
      const [a, b] = nowFlipped

      if (a.pairId === b.pairId) {
        // ✅ Match
        setTimeout(() => {
          const afterMatch = cardsRef.current.map(c =>
            c.cardId === a.cardId || c.cardId === b.cardId
              ? { ...c, matched: true, flipped: false }
              : c
          )
          setCards(afterMatch)
          cardsRef.current = afterMatch
          setMatches(prev => {
            const newMatches = prev + 1
            speak(`Great! You matched ${a.label}!`)
            const totalPairs = afterMatch.length / 2
            if (newMatches >= totalPairs) {
              setTimeout(() => setPhase('result'), 400)
            }
            return newMatches
          })
        }, 600)
      } else {
        // ❌ No match — lock board and flip back after delay
        lockedRef.current = true
        setTimeout(() => {
          const afterFlipBack = cardsRef.current.map(c =>
            c.cardId === a.cardId || c.cardId === b.cardId
              ? { ...c, flipped: false }
              : c
          )
          setCards(afterFlipBack)
          cardsRef.current = afterFlipBack
          lockedRef.current = false
        }, 1000)
      }
    }
  }

  // ── Restart ───────────────────────────────────────────────────────────────
  const restart = () => {
    lockedRef.current = false
    const deck = buildCards(difficulty, lovedOnes)
    setCards(deck)
    cardsRef.current = deck
    setMoves(0)
    setMatches(0)
    setPhase('playing')
    setStartTime(Date.now())
    speak('New game started! Find the matching pairs.')
  }

  // ── Submit score ──────────────────────────────────────────────────────────
  const totalPairs = cards.length / 2
  const score    = totalPairs > 0 ? Math.max(0, Math.round(100 - (moves - totalPairs) * 5)) : 0
  const duration = startTime ? Math.round((Date.now() - startTime) / 1000) : 0

  useSaveScore(phase === 'result', {
    gameType: 'photo-match',
    score: Math.min(100, score),
    difficulty,
    duration,
    correctAnswers: matches,
    totalQuestions: totalPairs,
  })

  const handleFinish = () => navigate('/patient/dashboard')

  useEffect(() => {
    if (phase === 'playing') {
      speak('Photo Match game. Tap two cards to flip them. Find the matching pairs of loved ones.')
    }
  }, [phase]) // eslint-disable-line react-hooks/exhaustive-deps

  // ── Loading ───────────────────────────────────────────────────────────────
  if (phase === 'loading') {
    return (
      <PatientLayout>
        <div className="loading-center"><div className="spinner" /></div>
      </PatientLayout>
    )
  }

  // ── Result ────────────────────────────────────────────────────────────────
  if (phase === 'result') {
    const finalScore = Math.min(100, score)
    const medal = finalScore >= 80 ? '🥇' : finalScore >= 60 ? '🥈' : '🥉'
    return (
      <PatientLayout>
        <div className={styles.resultPage}>
          <div className={styles.resultCard}>
            <div className={styles.resultEmoji}>{medal}</div>
            <h1 className={styles.resultTitle}>
              {finalScore >= 80 ? t('excellent') : finalScore >= 60 ? t('wellDone') : t('keepTrying')}
            </h1>
            <div className={styles.scoreBig}>{finalScore}%</div>
            <p className={styles.resultSub}>You matched all {totalPairs} pairs in {moves} moves!</p>
            <div className={styles.resultBtns}>
              <button className="btn btn-primary btn-xl" onClick={restart}>{t('playAgain')}</button>
              <button className="btn btn-outline btn-xl" onClick={handleFinish}>← Back to Home</button>
            </div>
          </div>
        </div>
      </PatientLayout>
    )
  }

  // ── Game board ────────────────────────────────────────────────────────────
  const usingRealPhotos = lovedOnes && lovedOnes.length >= 2

  return (
    <PatientLayout>
      <div className="fade-in" style={{ maxWidth: 700, margin: '0 auto' }}>
        <div className={styles.gameHeader}>
          <h1 className={styles.gameTitle}>🖼️ Photo Match</h1>
          <div className={styles.gameStats}>
            <span>Pairs: {matches}/{totalPairs}</span>
            <span>Moves: {moves}</span>
            <span className={`badge ${difficulty === 'easy' ? 'badge-success' : difficulty === 'medium' ? 'badge-warning' : 'badge-danger'}`}>
              {difficulty}
            </span>
          </div>
        </div>

        <p className={styles.gameInstructions}>
          {usingRealPhotos
            ? 'Tap two cards to flip them. Match the photos of your loved ones! 💕'
            : 'Tap two cards to flip them. Find matching pairs! 🎯'}
        </p>

        <div className={styles.cardGrid} style={{ gridTemplateColumns: 'repeat(4, 1fr)' }}>
          {cards.map(card => (
            <button
              key={card.cardId}
              className={[
                styles.memCard,
                card.flipped ? styles.flipped : '',
                card.matched ? styles.matched : '',
              ].join(' ')}
              onClick={() => handleFlip(card.cardId)}
              disabled={card.matched}
              aria-label={card.flipped || card.matched ? card.label : 'Hidden card'}
            >
              <div className={styles.cardInner}>
                <div className={styles.cardBack}>🧩</div>
                <div className={styles.cardFront}>
                  {card.url ? (
                    <>
                      <img src={card.url} alt={card.label} className={styles.cardPhoto} />
                      <span className={styles.cardPhotoLabel}>{card.label}</span>
                    </>
                  ) : (
                    <>
                      <span className={styles.cardEmoji}>{card.emoji}</span>
                      <span className={styles.cardLabel}>{card.label}</span>
                    </>
                  )}
                </div>
              </div>
            </button>
          ))}
        </div>

        <div style={{ textAlign: 'center', marginTop: 24 }}>
          <button onClick={() => navigate('/patient/games')} className="btn btn-ghost btn-lg" style={{ marginRight: 12 }}>
            ← Games
          </button>
          <button onClick={restart} className="btn btn-outline btn-lg">🔄 Restart</button>
        </div>
      </div>
    </PatientLayout>
  )
}
