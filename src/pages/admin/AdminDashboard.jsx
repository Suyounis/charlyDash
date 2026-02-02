import { Link } from 'react-router-dom'
import styles from '../Dashboard.module.css'

export default function AdminDashboard() {
  return (
    <div className={styles.page}>
      <h1>Admin</h1>
      <p className={styles.role}>Manage vehicles and payments</p>
      <div className={styles.grid}>
        <Link to="/admin/products" className={styles.tile}>
          <span className={styles.tileTitle}>Pending products</span>
          <span className={styles.tileDesc}>Approve or reject product listings</span>
        </Link>
        <Link to="/admin/vehicles" className={styles.tile}>
          <span className={styles.tileTitle}>Pending vehicles</span>
          <span className={styles.tileDesc}>Approve or reject vehicle listings</span>
        </Link>
        <Link to="/admin/payments" className={styles.tile}>
          <span className={styles.tileTitle}>Pending payments</span>
          <span className={styles.tileDesc}>Review external payment documents</span>
        </Link>
      </div>
    </div>
  )
}
