import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { useLanguage } from '../../context/LanguageContext'
import NeuroNestLogo from '../NeuroNestLogo'
import styles from './PatientLayout.module.css'

export default function PatientLayout({ children }) {
  const { user, logout } = useAuth()
  const { t, language, setLanguage } = useLanguage()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/patient/login')
  }

  return (
    <div className={`${styles.layout} patient-mode`}>
      <header className={styles.header}>
        <div className={styles.brand}>
          <NeuroNestLogo size={36} />
          <span className={styles.brandName}>{t('appName')}</span>
        </div>
        <div className={styles.headerRight}>
          <span className={styles.greeting}>👋 {user?.name}</span>
          <select
            value={language}
            onChange={e => setLanguage(e.target.value)}
            className={styles.langSelect}
            aria-label="Language"
          >
            <option value="en">EN</option>
            <option value="es">ES</option>
            <option value="fr">FR</option>
            <option value="ar">AR</option>
          </select>
          <button onClick={handleLogout} className={styles.logoutBtn} aria-label="Logout">
            🚪 {t('logout')}
          </button>
        </div>
      </header>

      <main className={styles.content}>
        {children}
      </main>
    </div>
  )
}
