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

export default function MyProducts() {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false
    api.get('/products/my')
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
        <h1>My products</h1>
        <Link to="/products/new" className={styles.primaryBtn}>New product</Link>
      </div>
      <p className={styles.hint}>Only approved products are visible to other customers. You can see all your listings here with their status.</p>
      <div className={styles.grid}>
        {items.length === 0 ? (
          <p className={styles.empty}>You have no products. <Link to="/products/new">Create one</Link>.</p>
        ) : (
          items.map((p) => (
            <Link to={`/products/${p.id}`} key={p.id} className={styles.card}>
              {(p.imageUrls?.length > 0 || p.imageUrl) && <AuthImage src={`/api/products/${p.id}/images/0`} alt="" className={styles.cardImg} />}
              <div className={styles.cardBody}>
                <span className={styles.cardTitle}>{p.title}</span>
                <span className={styles.cardMeta}>
                  {p.category || '—'} · ${Number(p.price).toFixed(2)} · <StatusBadge status={p.status} />
                </span>
              </div>
            </Link>
          ))
        )}
      </div>
    </div>
  )
}
