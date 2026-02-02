import { useState, useEffect } from 'react'
import api from '../../api/client'
import ImagePreview from '../../components/ImagePreview'
import styles from './Admin.module.css'

export default function PendingVehicles() {
  const [list, setList] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [acting, setActing] = useState(null)
  const [notes, setNotes] = useState({})

  const load = () => {
    setLoading(true)
    api.get('/admin/vehicles/pending')
      .then(({ data }) => setList(data))
      .catch((e) => setError(e.response?.data?.message || 'Failed to load'))
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  const approve = async (id) => {
    setActing(id)
    try {
      await api.post(`/admin/vehicles/${id}/approve`, { adminNotes: notes[id] || undefined })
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
      await api.post(`/admin/vehicles/${id}/reject`, { adminNotes: notes[id] || undefined })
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
      <h1>Pending vehicles</h1>
      {list.length === 0 ? (
        <p className={styles.empty}>No vehicles pending approval.</p>
      ) : (
        <div className={styles.list}>
          {list.map((v) => (
            <div key={v.id} className={styles.card}>
              {(v.imageUrls?.length > 0 || v.imageUrl) && (
                <div className={styles.cardImages}>
                  <ImagePreview
                    imageUrls={Array.from({ length: v.imageUrls?.length || (v.imageUrl ? 1 : 0) }, (_, i) => `/api/vehicles/${v.id}/images/${i}`)}
                    alt={`${v.make} ${v.model}`}
                  />
                </div>
              )}
              <div className={styles.cardMain}>
                <strong>{v.make} {v.model} ({v.year})</strong> · ${Number(v.price).toFixed(2)} · {v.type}
                {v.description && <p className={styles.desc}>{v.description}</p>}
              </div>
              <div className={styles.cardActions}>
                <input
                  type="text"
                  placeholder="Admin notes (optional)"
                  value={notes[v.id] || ''}
                  onChange={(e) => setNotes((n) => ({ ...n, [v.id]: e.target.value }))}
                  className={styles.notes}
                />
                <button type="button" onClick={() => approve(v.id)} disabled={acting === v.id} className={styles.approve}>
                  {acting === v.id ? '…' : 'Approve'}
                </button>
                <button type="button" onClick={() => reject(v.id)} disabled={acting === v.id} className={styles.reject}>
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
