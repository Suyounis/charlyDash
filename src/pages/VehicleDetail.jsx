import { useState, useEffect } from 'react'
import { useParams, Link, useNavigate, useLocation } from 'react-router-dom'
import api from '../api/client'
import ImagePreview from '../components/ImagePreview'
import styles from './Detail.module.css'

export default function VehicleDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const location = useLocation()
  const [vehicle, setVehicle] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const successMessage = location.state?.message

  useEffect(() => {
    let cancelled = false
    api.get(`/vehicles/public/${id}`)
      .then(({ data }) => { if (!cancelled) setVehicle(data) })
      .catch((e) => { if (!cancelled) setError(e.response?.data?.message || 'Not found') })
      .finally(() => { if (!cancelled) setLoading(false) })
    return () => { cancelled = true }
  }, [id])

  if (loading) return <div className={styles.loading}>Loading…</div>
  if (error || !vehicle) return <div className={styles.error}>{error || 'Vehicle not found'}</div>

  const canOrder = vehicle.status === 'APPROVED'
  const isPending = vehicle.status === 'PENDING_APPROVAL'
  const isRejected = vehicle.status === 'REJECTED'

  return (
    <div className={styles.page}>
      <Link to="/vehicles" className={styles.back}>← Vehicles</Link>
      {successMessage && (
        <div className={styles.successBanner} role="alert">
          <span>{successMessage}</span>
          <button type="button" className={styles.successDismiss} onClick={() => navigate(`/vehicles/${id}`, { replace: true })} aria-label="Dismiss">×</button>
        </div>
      )}
      <div className={styles.outer}>
        {(vehicle.imageUrls?.length > 0 || vehicle.imageUrl) && (
          <div className={styles.imageSection}>
            <ImagePreview
              imageUrls={Array.from({ length: vehicle.imageUrls?.length || (vehicle.imageUrl ? 1 : 0) }, (_, i) => `/api/vehicles/${vehicle.id}/images/${i}`)}
              alt={`${vehicle.makeDisplayName || vehicle.make} ${vehicle.model}`}
            />
          </div>
        )}
        <div className={styles.body}>
          <h1>{vehicle.makeDisplayName || vehicle.make} {vehicle.model} ({vehicle.year})</h1>
          <p className={styles.price}>${Number(vehicle.price).toFixed(2)}</p>
          {vehicle.location && <p className={styles.meta}>Location: {vehicle.location}</p>}
          <p className={styles.meta}>
            {(vehicle.listingType || vehicle.type) && <>Listing: {vehicle.listingType || vehicle.type} · </>}
            {vehicle.vehicleCategory && <>{vehicle.vehicleCategory} · </>}
            {vehicle.condition && <>{vehicle.condition} · </>}
            Status: {vehicle.status?.replace(/_/g, ' ')}{isPending && ' (only you can see this listing until approved)'}
          </p>
          {vehicle.adminNotes && (isRejected || isPending) && (
            <p className={styles.desc}><strong>Admin notes:</strong> {vehicle.adminNotes}</p>
          )}
          {vehicle.color && <p className={styles.meta}>Color: {vehicle.color}</p>}
          {vehicle.mileage != null && <p className={styles.meta}>Mileage: {vehicle.mileage} km</p>}
          {vehicle.engineCapacityCc != null && <p className={styles.meta}>Engine: {vehicle.engineCapacityCc} CC</p>}
          {(vehicle.fuelType || vehicle.transmissionType) && (
            <p className={styles.meta}>
              {vehicle.fuelType && <>Fuel: {vehicle.fuelType}</>}
              {vehicle.fuelType && vehicle.transmissionType && ' · '}
              {vehicle.transmissionType && <>Transmission: {vehicle.transmissionType}</>}
            </p>
          )}
          {vehicle.bodyType && <p className={styles.meta}>Body: {vehicle.bodyType}</p>}
          {vehicle.airConditioning && <p className={styles.meta}>Air conditioning: {vehicle.airConditioning}</p>}
          {vehicle.numberOfDoors != null && <p className={styles.meta}>Doors: {vehicle.numberOfDoors}</p>}
          {vehicle.source && <p className={styles.meta}>Source: {vehicle.source}</p>}
          {vehicle.description && <p className={styles.desc}>{vehicle.description}</p>}
          {canOrder && (
            <button
              type="button"
              className={styles.cta}
              onClick={() => navigate(`/orders/new?itemType=vehicle&itemId=${vehicle.id}&total=${vehicle.price}`)}
            >
              Place order
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
