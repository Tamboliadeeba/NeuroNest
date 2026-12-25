import { Link } from 'react-router-dom'
import NeuroNestLogo from '../components/NeuroNestLogo'
import styles from './Welcome.module.css'

export default function Welcome() {
  return (
    <div className={styles.page}>
      <div className={styles.card}>
        <NeuroNestLogo size={80} />
        <h1 className={styles.brand}>NeuroNest</h1>
        <h2 className={styles.question}>Are you a patient or a caregiver?</h2>

        <div className={styles.choices}>
          <Link to="/patient/login" className={styles.choice}>
            <span className={styles.icon} aria-hidden="true">🧓</span>
            <span className={styles.title}>I am a Patient</span>
            <span className={styles.desc}>Play games and see my reminders</span>
          </Link>
          <Link to="/login" className={styles.choice}>
            <span className={styles.icon} aria-hidden="true">🤝</span>
            <span className={styles.title}>I am a Caregiver</span>
            <span className={styles.desc}>Manage patients and track progress</span>
          </Link>
        </div>
      </div>
    </div>
  )
}
