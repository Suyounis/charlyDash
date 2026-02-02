import { useAuth } from '../context/AuthContext'
import styles from './Profile.module.css'

export default function Profile() {
  const { user } = useAuth()

  return (
    <div className={styles.page}>
      <h1>Profile</h1>
      <div className={styles.card}>
        <p><strong>Username</strong> {user?.username}</p>
        <p><strong>Email</strong> {user?.email}</p>
        <p><strong>Role</strong> {user?.role}</p>
      </div>
    </div>
  )
}
