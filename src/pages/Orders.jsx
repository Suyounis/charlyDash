import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import api from '../api/client'
import styles from './Orders.module.css'

export default function Orders() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false
    api.get('/orders')
      .then(({ data }) => { if (!cancelled) setOrders(data) })
      .catch((e) => { if (!cancelled) setError(e.response?.data?.message || 'Failed to load orders') })
      .finally(() => { if (!cancelled) setLoading(false) })
    return () => { cancelled = true }
  }, [])

  if (loading) return <div className={styles.loading}>Loading orders…</div>
  if (error) return <div className={styles.error}>{error}</div>

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <h1>My orders</h1>
        <Link to="/orders/new" className={styles.primaryBtn}>New order</Link>
      </div>
      {orders.length === 0 ? (
        <p className={styles.empty}>No orders yet. <Link to="/products">Browse products</Link> or <Link to="/vehicles">vehicles</Link> to place an order.</p>
      ) : (
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Order #</th>
                <th>Item</th>
                <th>Amount</th>
                <th>Payment</th>
                <th>Status</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.id}>
                  <td><code>{o.orderNumber}</code></td>
                  <td>{o.itemType} #{o.itemId}</td>
                  <td>${Number(o.totalAmount).toFixed(2)}</td>
                  <td>{o.paymentMethod}</td>
                  <td>
                    <span className={`${styles.status} ${(o.status || '').toUpperCase() === 'COMPLETED' ? styles.statusCompleted : (o.status || '').toUpperCase() === 'CANCELLED' ? styles.statusCancelled : styles.statusPending}`}>
                      {o.status || 'PENDING'}
                    </span>
                  </td>
                  <td><Link to={`/orders/${o.id}`}>View</Link></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
