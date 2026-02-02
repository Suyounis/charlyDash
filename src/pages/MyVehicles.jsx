import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import api from '../api/client'
import AuthImage from '../components/AuthImage'
import styles from './List.module.css'

function StatusBadge({ status }) {
  const s = (status || '').toLowerCase()
  const cls = s === 'approved' ? styles.badgeApproved : s === 'rejected' ? styles.badgeRejected : styles.badgePending
  const label = status === 'PENDING_APPROVAL' ? 'Pending' : (status || '').replace(/_/g, ' ')
  return <span className={`${styles.badge} ${cls}`}>{label}</span>
}

export default function MyVehicles() {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false
    api.get('/vehicles/my')
      .then(({ data }) => { if (!cancelled) setItems(data) })
      .catch((e) => { if (!cancelled) setError(e.response?.data?.message || 'Failed to load') })
      .finally(() => { if (!cancelled) setLoading(false) })
    return () => { cancelled = true }
  }, [])

  if (loading) return <div className={styles.loading}>Loading…</div>
  if (error) return <div className={styles.error}>{error}</div>

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <h1>My vehicles</h1>
        <Link to="/vehicles/new" className={styles.primaryBtn}>New vehicle</Link>
      </div>
      <p className={styles.hint}>Only approved vehicles are visible to other customers. You can see all your listings here with their status.</p>
      <div className={styles.grid}>
        {items.length === 0 ? (
          <p className={styles.empty}>You have no vehicles. <Link to="/vehicles/new">Create one</Link>.</p>
        ) : (
          items.map((v) => (
            <Link to={`/vehicles/${v.id}`} key={v.id} className={styles.card}>
              {(v.imageUrls?.length > 0 || v.imageUrl) && <AuthImage src={`/api/vehicles/${v.id}/images/0`} alt="" className={styles.cardImg} />}
              <div className={styles.cardBody}>
                <span className={styles.cardTitle}>{v.make} {v.model} ({v.year})</span>
                <span className={styles.cardMeta}>
                  {v.type} · ${Number(v.price).toFixed(2)} · <StatusBadge status={v.status} />
                </span>
              </div>
            </Link>
          ))
        )}
      </div>
    </div>
  )
}
