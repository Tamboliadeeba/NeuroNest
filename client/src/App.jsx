import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import { LanguageProvider } from './context/LanguageContext'

import Welcome from './pages/Welcome'

// Caregiver pages
import CaregiverLogin from './pages/caregiver/CaregiverLogin'
import CaregiverRegister from './pages/caregiver/CaregiverRegister'
import CaregiverDashboard from './pages/caregiver/CaregiverDashboard'
import PatientList from './pages/caregiver/PatientList'
import PatientProfile from './pages/caregiver/PatientProfile'
import AddEditPatient from './pages/caregiver/AddEditPatient'
import RemindersPage from './pages/caregiver/RemindersPage'
import ProgressCharts from './pages/caregiver/ProgressCharts'

// Patient pages
import PatientLogin from './pages/patient/PatientLogin'
import PatientDashboard from './pages/patient/PatientDashboard'
import GameHub from './pages/patient/GameHub'
import PhotoMatchGame from './pages/patient/games/PhotoMatchGame'
import WordRecallGame from './pages/patient/games/WordRecallGame'
import StorySequenceGame from './pages/patient/games/StorySequenceGame'
import MemoryStory from './pages/patient/MemoryStory'

function ProtectedCaregiverRoute({ children }) {
  const { user } = useAuth()
  if (!user) return <Navigate to="/login" replace />
  if (user.role !== 'caregiver') return <Navigate to="/patient/dashboard" replace />
  return children
}

function ProtectedPatientRoute({ children }) {
  const { user } = useAuth()
  if (!user) return <Navigate to="/patient/login" replace />
  if (user.role !== 'patient') return <Navigate to="/dashboard" replace />
  return children
}

function AppRoutes() {
  const { user } = useAuth()
  return (
    <Routes>
      {/* Front page; logged-in users go straight to their dashboard */}
      <Route path="/" element={
        user?.role === 'caregiver' ? <Navigate to="/dashboard" replace /> :
        user?.role === 'patient' ? <Navigate to="/patient/dashboard" replace /> :
        <Welcome />
      } />

      {/* Caregiver Auth */}
      <Route path="/login" element={<CaregiverLogin />} />
      <Route path="/register" element={<CaregiverRegister />} />

      {/* Patient Auth */}
      <Route path="/patient/login" element={<PatientLogin />} />

      {/* Caregiver Protected Routes */}
      <Route path="/dashboard" element={<ProtectedCaregiverRoute><CaregiverDashboard /></ProtectedCaregiverRoute>} />
      <Route path="/patients" element={<ProtectedCaregiverRoute><PatientList /></ProtectedCaregiverRoute>} />
      <Route path="/patients/new" element={<ProtectedCaregiverRoute><AddEditPatient /></ProtectedCaregiverRoute>} />
      <Route path="/patients/:id" element={<ProtectedCaregiverRoute><PatientProfile /></ProtectedCaregiverRoute>} />
      <Route path="/patients/:id/edit" element={<ProtectedCaregiverRoute><AddEditPatient /></ProtectedCaregiverRoute>} />
      <Route path="/reminders" element={<ProtectedCaregiverRoute><RemindersPage /></ProtectedCaregiverRoute>} />
      <Route path="/progress/:patientId" element={<ProtectedCaregiverRoute><ProgressCharts /></ProtectedCaregiverRoute>} />

      {/* Patient Protected Routes */}
      <Route path="/patient/dashboard" element={<ProtectedPatientRoute><PatientDashboard /></ProtectedPatientRoute>} />
      <Route path="/patient/games" element={<ProtectedPatientRoute><GameHub /></ProtectedPatientRoute>} />
      <Route path="/patient/games/photo-match" element={<ProtectedPatientRoute><PhotoMatchGame /></ProtectedPatientRoute>} />
      <Route path="/patient/games/word-recall" element={<ProtectedPatientRoute><WordRecallGame /></ProtectedPatientRoute>} />
      <Route path="/patient/games/story-sequence" element={<ProtectedPatientRoute><StorySequenceGame /></ProtectedPatientRoute>} />
      <Route path="/patient/story" element={<ProtectedPatientRoute><MemoryStory /></ProtectedPatientRoute>} />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <LanguageProvider>
          <AppRoutes />
        </LanguageProvider>
      </AuthProvider>
    </BrowserRouter>
  )
}
