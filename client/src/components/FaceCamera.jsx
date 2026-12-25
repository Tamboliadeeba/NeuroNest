import { useEffect, useRef, useState } from 'react'

// Load the face recognition library and models only when a camera is first needed
let loading
function loadFaceApi() {
  if (!loading) {
    loading = import('@vladmandic/face-api').then(async faceapi => {
      await Promise.all([
        faceapi.nets.tinyFaceDetector.loadFromUri('/models'),
        faceapi.nets.faceLandmark68Net.loadFromUri('/models'),
        faceapi.nets.faceRecognitionNet.loadFromUri('/models')
      ])
      return faceapi
    }).catch(err => { loading = null; throw err })
  }
  return loading
}

// Shows the camera. On button press, sends 128 numbers describing the face to onFace.
export default function FaceCamera({ buttonLabel, onFace }) {
  const videoRef = useRef(null)
  const [ready, setReady] = useState(false)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('Starting camera...')

  useEffect(() => {
    let stream
    let closed = false
    const start = async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' } })
        if (closed) return stream.getTracks().forEach(t => t.stop())
        videoRef.current.srcObject = stream
        await loadFaceApi()
        if (closed) return
        setReady(true)
        setMessage('Look straight at the camera')
      } catch (err) {
        console.error(err)
        setMessage(err.name === 'NotAllowedError'
          ? 'Camera is blocked. Please allow camera access in the browser.'
          : 'Could not start the camera.')
      }
    }
    start()
    return () => { closed = true; stream?.getTracks().forEach(t => t.stop()) }
  }, [])

  const capture = async () => {
    setBusy(true)
    setMessage('Checking...')
    try {
      const faceapi = await loadFaceApi()
      const faces = await faceapi
        .detectAllFaces(videoRef.current, new faceapi.TinyFaceDetectorOptions())
        .withFaceLandmarks()
        .withFaceDescriptors()
      if (faces.length !== 1) {
        setMessage(faces.length ? 'Only one person in the picture, please' : 'No face found. Move closer, in good light.')
        return
      }
      setMessage((await onFace(Array.from(faces[0].descriptor))) || '')
    } catch (err) {
      setMessage(err.response?.data?.message || 'Something went wrong. Try again.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div style={{ textAlign: 'center' }}>
      <video ref={videoRef} autoPlay muted playsInline
        style={{ width: '100%', maxWidth: 320, borderRadius: 16, background: '#000', transform: 'scaleX(-1)' }} />
      <p role="status" style={{ margin: '10px 0', color: 'var(--text-muted)' }}>{message}</p>
      <button type="button" className="btn btn-primary btn-lg" style={{ width: '100%' }} onClick={capture} disabled={!ready || busy}>
        {busy ? '⏳ Please wait...' : buttonLabel}
      </button>
    </div>
  )
}
