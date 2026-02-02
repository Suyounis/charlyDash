import { useState, useEffect } from 'react'
import { useParams, Link, useNavigate, useLocation } from 'react-router-dom'
import api from '../api/client'
import ImagePreview from '../components/ImagePreview'
import styles from './Detail.module.css'

export default function ProductDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const location = useLocation()
  const [product, setProduct] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const successMessage = location.state?.message

  useEffect(() => {
    let cancelled = false
    api.get(`/products/${id}`)
      .then(({ data }) => { if (!cancelled) setProduct(data) })
      .catch((e) => { if (!cancelled) setError(e.response?.data?.message || 'Not found') })
      .finally(() => { if (!cancelled) setLoading(false) })
    return () => { cancelled = true }
  }, [id])

  if (loading) return <div className={styles.loading}>Loading…</div>
  if (error || !product) return <div className={styles.error}>{error || 'Product not found'}</div>

  const status = product.status || ''
  const canOrder = status === 'APPROVED'
  const isPending = status === 'PENDING_APPROVAL'
  const isRejected = status === 'REJECTED'

  return (
    <div className={styles.page}>
      <Link to="/products" className={styles.back}>← Products</Link>
      {successMessage && (
        <div className={styles.successBanner} role="alert">
          <span>{successMessage}</span>
          <button type="button" className={styles.successDismiss} onClick={() => navigate(`/products/${id}`, { replace: true })} aria-label="Dismiss">×</button>
        </div>
      )}
      <div className={styles.outer}>
        {(product.imageUrls?.length > 0 || product.imageUrl) && (
          <div className={styles.imageSection}>
            <ImagePreview
              imageUrls={Array.from({ length: product.imageUrls?.length || (product.imageUrl ? 1 : 0) }, (_, i) => `/api/products/${product.id}/images/${i}`)}
              alt={product.title}
            />
          </div>
        )}
        <div className={styles.body}>
          <h1>{product.title}</h1>
          <p className={styles.price}>${Number(product.price).toFixed(2)}</p>
          {product.location && <p className={styles.meta}>Location: {product.location}</p>}
          {product.category && <p className={styles.meta}>Category: {product.category}</p>}
          {product.status && (
            <p className={styles.meta}>
              Status: {product.status.replace(/_/g, ' ')}
              {isPending && ' (only you can see this listing until approved)'}
            </p>
          )}
          {product.adminNotes && (isRejected || isPending) && (
            <p className={styles.desc}><strong>Admin notes:</strong> {product.adminNotes}</p>
          )}
          {product.description && <p className={styles.desc}>{product.description}</p>}
          {canOrder && (
            <button
              type="button"
              className={styles.cta}
              onClick={() => navigate(`/orders/new?itemType=product&itemId=${product.id}&total=${product.price}`)}
            >
              Place order
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
