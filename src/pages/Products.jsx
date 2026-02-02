import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import api from '../api/client'
import AuthImage from '../components/AuthImage'
import { formatRelativeDate } from '../utils/date'
import { EGYPTIAN_CITIES } from '../utils/egyptianCities'
import styles from './List.module.css'

export default function Products() {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [q, setQ] = useState('')
  const [category, setCategory] = useState('')
  const [location, setLocation] = useState('')
  const [categories, setCategories] = useState([])

  useEffect(() => {
    api.get('/products/categories').then(({ data }) => setCategories(Array.isArray(data) ? data : [])).catch(() => setCategories([]))
  }, [])

  useEffect(() => {
    let cancelled = false
    const fetchProducts = async () => {
      try {
        const params = new URLSearchParams()
        if (q?.trim()) params.set('q', q.trim())
        if (category?.trim()) params.set('category', category.trim())
        if (location?.trim()) params.set('location', location.trim())
        const url = params.toString() ? `/products?${params}` : '/products'
        const { data } = await api.get(url)
        if (!cancelled) setItems(data)
      } catch (e) {
        if (!cancelled) setError(e.response?.data?.message || 'Failed to load products')
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    fetchProducts()
    return () => { cancelled = true }
  }, [q, category, location])

  if (loading) return <div className={styles.loading}>Loading products…</div>
  if (error) return <div className={styles.error}>{error}</div>

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <h1>Products</h1>
        <Link to="/products/new" className={styles.primaryBtn}>Post your ad</Link>
      </div>
      <div className={styles.toolbar}>
        <input
          type="text"
          placeholder="Search (title, description)"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          className={`${styles.filter} ${styles.filterInput}`}
          aria-label="Search products"
        />
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className={`${styles.filter} ${styles.filterSelect} appSelect`}
          aria-label="Filter by category"
        >
          <option value="">All categories</option>
          {categories.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        <select
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          className={`${styles.filter} ${styles.filterSelect} appSelect`}
          aria-label="Filter by location"
        >
          <option value="">All locations</option>
          {EGYPTIAN_CITIES.map((city) => (
            <option key={city} value={city}>{city}</option>
          ))}
        </select>
      </div>
      <div className={styles.grid}>
        {items.length === 0 ? (
          <p className={styles.empty}>No products found.</p>
        ) : (
          items.map((p) => (
            <Link to={`/products/${p.id}`} key={p.id} className={styles.card}>
              {(p.imageUrls?.length > 0 || p.imageUrl) && <AuthImage src={`/api/products/${p.id}/images/0`} alt="" className={styles.cardImg} />}
              <div className={styles.cardBody}>
                <span className={styles.cardTitle}>{p.title}</span>
                <span className={styles.cardMeta}>{[p.location, p.category, p.createdAt && formatRelativeDate(p.createdAt)].filter(Boolean).join(' · ') || '—'} · ${Number(p.price).toFixed(2)}</span>
              </div>
            </Link>
          ))
        )}
      </div>
    </div>
  )
}
