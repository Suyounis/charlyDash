import { useState, useEffect } from 'react'
import api from '../../api/client'
import ImagePreview from '../../components/ImagePreview'
import styles from './Admin.module.css'

export default function PendingProducts() {
  const [list, setList] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [acting, setActing] = useState(null)
  const [notes, setNotes] = useState({})

  const load = () => {
    setLoading(true)
    api.get('/admin/products/pending')
      .then(({ data }) => setList(data))
      .catch((e) => setError(e.response?.data?.message || 'Failed to load'))
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  const approve = async (id) => {
    setActing(id)
    try {
      await api.post(`/admin/products/${id}/approve`, { adminNotes: notes[id] || undefined })
      setNotes((n) => ({ ...n, [id]: '' }))
      load()
    } catch (e) {
      setError(e.response?.data?.message || 'Failed')
    } finally {
      setActing(null)
    }
  }

  const reject = async (id) => {
    setActing(id)
    try {
      await api.post(`/admin/products/${id}/reject`, { adminNotes: notes[id] || undefined })
      setNotes((n) => ({ ...n, [id]: '' }))
      load()
    } catch (e) {
      setError(e.response?.data?.message || 'Failed')
    } finally {
      setActing(null)
    }
  }

  if (loading) return <div className={styles.loading}>Loading…</div>
  if (error) return <div className={styles.error}>{error}</div>

  return (
    <div className={styles.page}>
      <h1>Pending products</h1>
      {list.length === 0 ? (
        <p className={styles.empty}>No products pending approval.</p>
      ) : (
        <div className={styles.list}>
          {list.map((p) => (
            <div key={p.id} className={styles.card}>
              {(p.imageUrls?.length > 0 || p.imageUrl) && (
                <div className={styles.cardImages}>
                  <ImagePreview
                    imageUrls={Array.from({ length: p.imageUrls?.length || (p.imageUrl ? 1 : 0) }, (_, i) => `/api/products/${p.id}/images/${i}`)}
                    alt={p.title}
                  />
                </div>
              )}
              <div className={styles.cardMain}>
                <strong>{p.title}</strong> · ${Number(p.price).toFixed(2)}
                {p.category && <span> · {p.category}</span>}
                {p.description && <p className={styles.desc}>{p.description}</p>}
              </div>
              <div className={styles.cardActions}>
                <input
                  type="text"
                  placeholder="Admin notes (optional)"
                  value={notes[p.id] || ''}
                  onChange={(e) => setNotes((n) => ({ ...n, [p.id]: e.target.value }))}
                  className={styles.notes}
                />
                <button type="button" onClick={() => approve(p.id)} disabled={acting === p.id} className={styles.approve}>
                  {acting === p.id ? '…' : 'Approve'}
                </button>
                <button type="button" onClick={() => reject(p.id)} disabled={acting === p.id} className={styles.reject}>
                  Reject
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
