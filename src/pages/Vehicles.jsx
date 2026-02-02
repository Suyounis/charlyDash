import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import api from '../api/client'
import AuthImage from '../components/AuthImage'
import { formatRelativeDate } from '../utils/date'
import { EGYPTIAN_CITIES } from '../utils/egyptianCities'
import styles from './List.module.css'

export default function Vehicles() {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [q, setQ] = useState('')
  const [location, setLocation] = useState('')
  const [listingType, setListingType] = useState('')
  const [make, setMake] = useState('')
  const [makes, setMakes] = useState([])

  useEffect(() => {
    api.get('/vehicles/public/makes').then(({ data }) => setMakes(Array.isArray(data) ? data.slice(0, 12) : [])).catch(() => setMakes([]))
  }, [])

  useEffect(() => {
    let cancelled = false
    const params = new URLSearchParams()
    if (q?.trim()) params.set('q', q.trim())
    if (location?.trim()) params.set('location', location.trim())
    if (listingType) params.set('listingType', listingType)
    if (make) params.set('make', make)
    const url = params.toString() ? `/vehicles/public/approved?${params}` : '/vehicles/public/approved'
    api.get(url)
      .then(({ data }) => { if (!cancelled) setItems(data) })
      .catch((e) => { if (!cancelled) setError(e.response?.data?.message || 'Failed to load vehicles') })
      .finally(() => { if (!cancelled) setLoading(false) })
    return () => { cancelled = true }
  }, [q, location, listingType, make])

  if (loading) return <div className={styles.loading}>Loading vehicles…</div>
  if (error) return <div className={styles.error}>{error}</div>

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <h1>Vehicles</h1>
        <Link to="/vehicles/new" className={styles.primaryBtn}>Post your ad</Link>
      </div>
      <div className={styles.toolbar}>
        <input
          type="text"
          placeholder="Search (make, model)"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          className={`${styles.filter} ${styles.filterInput}`}
          aria-label="Search vehicles"
        />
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
        <select
          value={listingType}
          onChange={(e) => setListingType(e.target.value)}
          className={`${styles.filter} ${styles.filterSelect} appSelect`}
          aria-label="Filter by listing type"
        >
          <option value="">All listing types</option>
          <option value="BUY">Buy</option>
          <option value="RENT">Rent</option>
          <option value="BOTH">Rent & Buy</option>
        </select>
      </div>
      {makes.length > 0 && (
        <div className={styles.chips}>
          <span className={styles.chipsLabel}>Popular brands:</span>
          {makes.map((m) => (
            <button
              key={m.id}
              type="button"
              className={make === m.id ? styles.chipActive : styles.chip}
              onClick={() => setMake(make === m.id ? '' : m.id)}
            >
              {m.name}
            </button>
          ))}
        </div>
      )}
      <div className={styles.grid}>
        {items.length === 0 ? (
          <p className={styles.empty}>No approved vehicles yet.</p>
        ) : (
          items.map((v) => (
            <Link to={`/vehicles/${v.id}`} key={v.id} className={styles.card}>
              {(v.imageUrls?.length > 0 || v.imageUrl) && <AuthImage src={`/api/vehicles/${v.id}/images/0`} alt="" className={styles.cardImg} />}
              <div className={styles.cardBody}>
                <span className={styles.cardTitle}>{v.makeDisplayName || v.make} {v.model} ({v.year})</span>
                <span className={styles.cardMeta}>
                  {[v.location, v.mileage != null ? `${v.mileage} km` : null, v.year, v.createdAt && formatRelativeDate(v.createdAt)].filter(Boolean).join(' · ')} · ${Number(v.price).toFixed(2)}
                </span>
              </div>
            </Link>
          ))
        )}
      </div>
    </div>
  )
}
