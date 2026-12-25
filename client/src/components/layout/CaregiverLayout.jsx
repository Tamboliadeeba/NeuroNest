import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { useLanguage } from '../../context/LanguageContext'
import NeuroNestLogo from '../NeuroNestLogo'
import styles from './CaregiverLayout.module.css'

const NAV_ITEMS = [
  { path: '/dashboard', icon: '🏠', labelKey: 'dashboard' },
  { path: '/patients', icon: '👥', labelKey: 'patients' },
  { path: '/reminders', icon: '⏰', labelKey: 'reminders' },
]

export default function CaregiverLayout({ children }) {
  const { user, logout } = useAuth()
  const { t, language, setLanguage } = useLanguage()
  const location = useLocation()
  const navigate = useNavigate()
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const initials = user?.name?.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2) || 'CG'

  return (
    <div className={styles.layout}>
      {/* Sidebar */}
      <aside className={`${styles.sidebar} ${sidebarOpen ? styles.open : ''}`}>
        <div className={styles.brand}>
          <NeuroNestLogo size={34} />
          <span className={styles.brandName}>{t('appName')}</span>
        </div>

        <nav className={styles.nav}>
          {NAV_ITEMS.map(item => (
            <Link
              key={item.path}
              to={item.path}
              className={`${styles.navItem} ${location.pathname.startsWith(item.path) ? styles.active : ''}`}
              onClick={() => setSidebarOpen(false)}
            >
              <span className={styles.navIcon}>{item.icon}</span>
              <span>{t(item.labelKey)}</span>
            </Link>
          ))}
        </nav>

        <div className={styles.sidebarBottom}>
          <select
            value={language}
            onChange={e => setLanguage(e.target.value)}
            className={styles.langSelect}
            aria-label="Language"
          >
            <option value="en">🌐 English</option>
            <option value="es">🌐 Español</option>
            <option value="fr">🌐 Français</option>
            <option value="ar">🌐 العربية</option>
          </select>
        </div>
      </aside>

      {/* Mobile overlay */}
      {sidebarOpen && <div className={styles.overlay} onClick={() => setSidebarOpen(false)} />}

      {/* Main content */}
      <div className={styles.main}>
        {/* Top bar */}
        <header className={styles.topbar}>
          <button
            className={styles.menuBtn}
            onClick={() => setSidebarOpen(!sidebarOpen)}
            aria-label="Toggle menu"
          >
            ☰
          </button>
          <div className={styles.topbarRight}>
            <span className={styles.userInfo}>
              <span className={styles.avatarCircle}>{initials}</span>
              <span className={styles.userName}>{user?.name}</span>
            </span>
            <button onClick={handleLogout} className="btn btn-ghost" style={{ fontSize: '0.9rem', minHeight: '40px', padding: '8px 16px' }}>
              {t('logout')}
            </button>
          </div>
        </header>

        <main className={styles.content}>
          {children}
        </main>
      </div>
    </div>
  )
}
