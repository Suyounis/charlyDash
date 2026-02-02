import { useState, useEffect } from 'react'
import api from '../../api/client'
import styles from './Admin.module.css'

export default function PendingPayments() {
  const [list, setList] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [acting, setActing] = useState(null)
  const [notes, setNotes] = useState({})

  const openDocument = (fileName) => {
    api.get(`/files/${fileName}`, { responseType: 'blob' })
      .then(({ data }) => {
        const url = URL.createObjectURL(data)
        window.open(url, '_blank')
      })
      .catch(() => setError('Could not open document'))
  }

  const load = () => {
    setLoading(true)
    api.get('/admin/payments/external/pending')
      .then(({ data }) => setList(data))
      .catch((e) => setError(e.response?.data?.message || 'Failed to load'))
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  const approve = async (id) => {
    setActing(id)
    try {
      await api.post(`/admin/payments/${id}/approve`, { adminNotes: notes[id] || undefined })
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
      await api.post(`/admin/payments/${id}/reject`, { adminNotes: notes[id] || undefined })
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
      <h1>Pending external payments</h1>
      {list.length === 0 ? (
        <p className={styles.empty}>No external payments pending approval.</p>
      ) : (
        <div className={styles.list}>
          {list.map((p) => (
            <div key={p.id} className={styles.card}>
              <div className={styles.cardMain}>
                <strong>Payment #{p.id}</strong> · ${Number(p.amount).toFixed(2)} · Order #{p.orderId ?? p.order?.id ?? '—'}
                {p.documentUrl && (
                  <button type="button" onClick={() => openDocument(p.documentUrl)} className={styles.docLink}>
                    View document
                  </button>
                )}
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
