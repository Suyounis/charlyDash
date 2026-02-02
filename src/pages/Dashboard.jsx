import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import api from '../api/client'
import AuthImage from '../components/AuthImage'
import styles from './Dashboard.module.css'
import listStyles from './List.module.css'

export default function Dashboard() {
  const { user, isAdmin } = useAuth()
  const [products, setProducts] = useState([])
  const [vehicles, setVehicles] = useState([])

  useEffect(() => {
    let cancelled = false
    Promise.all([
      api.get('/products').then(({ data }) => data).catch(() => []),
      api.get('/vehicles/public/approved').then(({ data }) => data).catch(() => []),
    ]).then(([prods, vehs]) => {
      if (!cancelled) {
        setProducts(Array.isArray(prods) ? prods.slice(0, 6) : [])
        setVehicles(Array.isArray(vehs) ? vehs.slice(0, 6) : [])
      }
    })
    return () => { cancelled = true }
  }, [])

  return (
    <div className={styles.page}>
      <h1>Welcome, {user?.username}</h1>
      <p className={styles.role}>{isAdmin ? 'Admin' : 'User'} · Marketplace dashboard</p>

      <div className={styles.postAd}>
        <Link to="/products/new" className={styles.postAdBtn}>Post product</Link>
        <Link to="/vehicles/new" className={styles.postAdBtn}>Post vehicle</Link>
      </div>

      {products.length > 0 && (
        <section className={styles.featured}>
          <h2 className={styles.featuredTitle}>Recent products</h2>
          <div className={listStyles.grid}>
            {products.map((p) => (
              <Link to={`/products/${p.id}`} key={p.id} className={listStyles.card}>
                {(p.imageUrls?.length > 0 || p.imageUrl) && <AuthImage src={`/api/products/${p.id}/images/0`} alt="" className={listStyles.cardImg} />}
                <div className={listStyles.cardBody}>
                  <span className={listStyles.cardTitle}>{p.title}</span>
                  <span className={listStyles.cardMeta}>{[p.location, p.category].filter(Boolean).join(' · ') || '—'} · ${Number(p.price).toFixed(2)}</span>
                </div>
              </Link>
            ))}
          </div>
          <Link to="/products" className={styles.featuredLink}>View all products →</Link>
        </section>
      )}

      {vehicles.length > 0 && (
        <section className={styles.featured}>
          <h2 className={styles.featuredTitle}>Recent vehicles</h2>
          <div className={listStyles.grid}>
            {vehicles.map((v) => (
              <Link to={`/vehicles/${v.id}`} key={v.id} className={listStyles.card}>
                {(v.imageUrls?.length > 0 || v.imageUrl) && <AuthImage src={`/api/vehicles/${v.id}/images/0`} alt="" className={listStyles.cardImg} />}
                <div className={listStyles.cardBody}>
                  <span className={listStyles.cardTitle}>{v.makeDisplayName || v.make} {v.model} ({v.year})</span>
                  <span className={listStyles.cardMeta}>{[v.location, v.listingType || v.type].filter(Boolean).join(' · ')} · ${Number(v.price).toFixed(2)}</span>
                </div>
              </Link>
            ))}
          </div>
          <Link to="/vehicles" className={styles.featuredLink}>View all vehicles →</Link>
        </section>
      )}

      <div className={styles.grid}>
        <Link to="/products" className={styles.tile}>
          <span className={styles.tileTitle}>Products</span>
          <span className={styles.tileDesc}>Browse and create product listings</span>
        </Link>
        <Link to="/vehicles" className={styles.tile}>
          <span className={styles.tileTitle}>Vehicles</span>
          <span className={styles.tileDesc}>Browse and list vehicles (rent/buy)</span>
        </Link>
        <Link to="/orders" className={styles.tile}>
          <span className={styles.tileTitle}>Orders</span>
          <span className={styles.tileDesc}>View orders and checkout</span>
        </Link>
        {isAdmin && (
          <>
            <Link to="/admin/vehicles" className={styles.tile}>
              <span className={styles.tileTitle}>Pending vehicles</span>
              <span className={styles.tileDesc}>Approve or reject vehicle listings</span>
            </Link>
            <Link to="/admin/payments" className={styles.tile}>
              <span className={styles.tileTitle}>Pending payments</span>
              <span className={styles.tileDesc}>Review external payment documents</span>
            </Link>
          </>
        )}
      </div>
    </div>
  )
}
