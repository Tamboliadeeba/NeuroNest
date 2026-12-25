import { useEffect, useRef } from 'react'
import api from '../api/axios'
import { useAuth } from '../context/AuthContext'

// Saves the session once each time a game reaches its result screen
export function useSaveScore(finished, session) {
  const { user, updateUser } = useAuth()
  const saved = useRef(false)

  useEffect(() => {
    if (!finished) { saved.current = false; return }
    if (saved.current) return
    saved.current = true
    api.post('/progress', { patientId: user.id, ...session })
      // The server may have changed the difficulty level
      .then(() => api.get('/patients/me'))
      .then(res => updateUser({ currentDifficulty: res.data.currentDifficulty }))
      .catch(console.error)
  }, [finished]) // eslint-disable-line react-hooks/exhaustive-deps
}
