import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import api from '../api/client'
import styles from './Detail.module.css'

export default function OrderDetail() {
  const { id } = useParams()
  const [order, setOrder] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false
    api.get(`/orders/${id}`)
      .then(({ data }) => { if (!cancelled) setOrder(data) })
      .catch((e) => { if (!cancelled) setError(e.response?.data?.message || 'Not found') })
      .finally(() => { if (!cancelled) setLoading(false) })
    return () => { cancelled = true }
  }, [id])

  if (loading) return <div className={styles.loading}>Loading…</div>
  if (error || !order) return <div className={styles.error}>{error || 'Order not found'}</div>

  const needsUpload = order.paymentMethod === 'EXTERNAL_TRANSACTION' && order.firstPaymentId

  return (
    <div className={styles.page}>
      <Link to="/orders" className={styles.back}>← Orders</Link>
      <div className={styles.outer}>
        <div className={styles.body}>
          <h1>Order {order.orderNumber}</h1>
          <p className={styles.meta}>Status: {order.status || 'PENDING'}</p>
          <p className={styles.price}>${Number(order.totalAmount).toFixed(2)}</p>
          <p className={styles.meta}>Item: {order.itemType} #{order.itemId}</p>
          <p className={styles.meta}>Payment: {order.paymentMethod}</p>
          {needsUpload && (
            <Link to={`/payments/${order.firstPaymentId}/upload`} className={styles.cta}>
              Upload payment proof
            </Link>
          )}
        </div>
      </div>
    </div>
  )
}
