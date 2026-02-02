import { useState, useEffect, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../api/client'
import AuthImage from '../components/AuthImage'
import { EGYPTIAN_CITIES } from '../utils/egyptianCities'
import styles from './Form.module.css'

export default function CreateVehicle() {
  const navigate = useNavigate()
  const [makes, setMakes] = useState([])  // { id, name, models } from API
  const [options, setOptions] = useState(null)  // { listingTypes, vehicleCategories, conditions, fuelTypes, ... } from API
  const [imageFiles, setImageFiles] = useState([])
  const [uploadedImageUrls, setUploadedImageUrls] = useState([])
  const [createdVehicleId, setCreatedVehicleId] = useState(null)
  const [form, setForm] = useState({
    make: '',
    model: '',
    year: '',
    price: '',
    listingType: 'BUY',
    vehicleCategory: 'SEDAN',
    condition: 'USED',
    description: '',
    mileage: '',
    engineCapacityCc: '',
    fuelType: '',
    transmissionType: '',
    bodyType: '',
    airConditioning: '',
    color: '',
    numberOfDoors: '',
    source: '',
    paymentOptions: 'CASH',
    location: '',
  })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    Promise.all([
      api.get('/vehicles/public/makes').then(({ data }) => data || []),
      api.get('/vehicles/public/options').then(({ data }) => data),
    ])
      .then(([makesData, optionsData]) => {
        setMakes(makesData)
        setOptions(optionsData || {})
      })
      .catch(() => {
        setMakes([])
        setOptions({})
      })
  }, [])

  const selectedMake = makes.find((m) => m.id === form.make)
  const modelOptions = selectedMake?.models ?? []
  const opts = options || {}

  const yearOptions = useMemo(() => {
    const currentYear = new Date().getFullYear()
    const years = []
    for (let y = currentYear + 1; y >= 1900; y--) years.push(y)
    return years
  }, [])

  const handleChange = (e) => {
    const name = e.target.name
    let v = e.target.value
    if (['mileage', 'engineCapacityCc', 'numberOfDoors'].includes(name)) {
      v = v === '' ? '' : Number(v)
    }
    if (name === 'year') {
      v = v === '' ? '' : parseInt(v, 10)
    }
    setForm((f) => {
      const next = { ...f, [name]: v }
      if (name === 'make') next.model = ''
      return next
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    setUploadedImageUrls([])
    setCreatedVehicleId(null)
    try {
      const payload = {
        ...form,
        location: form.location || undefined,
        year: form.year || undefined,
        price: form.price ? Number(form.price) : undefined,
        mileage: form.mileage === '' ? undefined : form.mileage,
        engineCapacityCc: form.engineCapacityCc === '' ? undefined : form.engineCapacityCc,
        numberOfDoors: form.numberOfDoors === '' ? undefined : form.numberOfDoors,
        fuelType: form.fuelType || undefined,
        transmissionType: form.transmissionType || undefined,
        bodyType: form.bodyType || undefined,
        airConditioning: form.airConditioning || undefined,
        source: form.source || undefined,
      }
      const { data } = await api.post('/vehicles', payload)
      if (imageFiles.length > 0) {
        const fd = new FormData()
        imageFiles.forEach((file) => fd.append('files', file))
        await api.post(`/vehicles/${data.id}/images`, fd)
      }
      navigate(`/vehicles/${data.id}`, {
        state: { message: 'Vehicle created successfully. It is pending approval and only you can see it until an admin approves.' },
      })
    } catch (e) {
      const d = e.response?.data
      setError(d?.message || (d && typeof d === 'object' ? Object.values(d).flat().join(' ') : 'Failed to create'))
    } finally {
      setLoading(false)
    }
  }

  const uploadedUrls = useMemo(
    () => (createdVehicleId && uploadedImageUrls.length > 0
      ? Array.from({ length: uploadedImageUrls.length }, (_, i) => `/api/vehicles/${createdVehicleId}/images/${i}`)
      : []),
    [createdVehicleId, uploadedImageUrls.length]
  )
  const blobUrls = useMemo(() => {
    if (imageFiles.length === 0) return []
    return imageFiles.map((f) => URL.createObjectURL(f))
  }, [imageFiles])
  useEffect(() => {
    return () => blobUrls.forEach((url) => URL.revokeObjectURL(url))
  }, [blobUrls])
  const imagePreviewUrls = uploadedUrls.length > 0 ? uploadedUrls : blobUrls
  const showPreview = imagePreviewUrls.length > 0
  const isBlob = (url) => typeof url === 'string' && url.startsWith('blob:')

  const renderSelect = (name, list, required = false, placeholder = '—') => {
    const listArr = Array.isArray(list) ? list : []
    return (
      <select name={name} value={form[name]} onChange={handleChange} required={required} disabled={listArr.length === 0}>
        <option value="">{placeholder}</option>
        {listArr.map((o) => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </select>
    )
  }

  return (
    <div className={styles.page}>
      <h1>New vehicle</h1>
      <p className={styles.hint}>Vehicles need admin approval before they appear in the public list. All vehicle types (cars, trucks, motorcycles, etc.) are supported.</p>
      <form onSubmit={handleSubmit} className={styles.form}>
        {error && <div className={styles.error}>{error}</div>}

        <label>Make (Brand) *
          <select name="make" value={form.make} onChange={handleChange} required className={`${styles.select} appSelect`}>
            <option value="">Select make</option>
            {makes.map((m) => (
              <option key={m.id} value={m.id}>{m.name}</option>
            ))}
          </select>
        </label>
        <label>Model *
          <select name="model" value={form.model} onChange={handleChange} required disabled={!form.make} className={`${styles.select} appSelect`}>
            <option value="">Select model</option>
            {modelOptions.map((m) => (
              <option key={m} value={m}>{m}</option>
            ))}
          </select>
        </label>
        <label>Year *
          <select name="year" value={form.year === '' ? '' : String(form.year)} onChange={handleChange} required className={`${styles.select} appSelect`}>
            <option value="">Select year</option>
            {yearOptions.map((y) => (
              <option key={y} value={y}>{y}</option>
            ))}
          </select>
        </label>
        <label>Price * <input name="price" type="number" step="0.01" min="0" value={form.price} onChange={handleChange} required /></label>

        <label>Listing type * {renderSelect('listingType', opts.listingTypes, true, 'Select')}</label>
        <label>Vehicle category * {renderSelect('vehicleCategory', opts.vehicleCategories, true, 'Select')}</label>
        <label>Condition * {renderSelect('condition', opts.conditions, true, 'Select')}</label>

        <label>Description <textarea name="description" value={form.description} onChange={handleChange} rows={3} /></label>
        <label>Location (city)
          <select name="location" value={form.location} onChange={handleChange} className={`${styles.select} appSelect`}>
            <option value="">Select city</option>
            {EGYPTIAN_CITIES.map((city) => (
              <option key={city} value={city}>{city}</option>
            ))}
          </select>
        </label>
        <label>Images
          <input
            name="files"
            type="file"
            accept="image/*"
            multiple
            onChange={(e) => {
              setImageFiles(e.target.files ? Array.from(e.target.files) : [])
              setUploadedImageUrls([])
            }}
            style={{ marginTop: '0.25rem' }}
          />
          {imageFiles.length > 0 && !uploadedImageUrls.length && (
            <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginLeft: '0.5rem' }}>{imageFiles.length} file(s) selected</span>
          )}
        </label>
        {showPreview && (
          <div className={styles.preview} aria-label="Image preview">
            <span className={styles.previewLabel}>{uploadedImageUrls.length > 0 ? 'Uploaded (saved to listing):' : 'Selected (will upload on create):'}</span>
            <div className={styles.previewThumbs}>
              {imagePreviewUrls.map((url, i) =>
                isBlob(url) ? (
                  <img key={i} src={url} alt="" className={styles.previewThumb} />
                ) : (
                  <AuthImage key={i} src={url} alt="" className={styles.previewThumb} />
                )
              )}
            </div>
            {createdVehicleId && uploadedImageUrls.length > 0 && (
              <div className={styles.previewActions}>
                <button type="button" className={styles.primaryBtn} onClick={() => navigate(`/vehicles/${createdVehicleId}`)}>
                  View vehicle
                </button>
              </div>
            )}
          </div>
        )}

        <h3 style={{ marginTop: '1rem', marginBottom: '0.5rem', fontSize: '1rem' }}>Details</h3>
        <label>Mileage (km) <input name="mileage" type="number" min="0" value={form.mileage} onChange={handleChange} /></label>
        <label>Engine capacity (CC) <input name="engineCapacityCc" type="number" min="0" value={form.engineCapacityCc} onChange={handleChange} /></label>
        <label>Fuel type {renderSelect('fuelType', opts.fuelTypes)}</label>
        <label>Transmission {renderSelect('transmissionType', opts.transmissionTypes)}</label>
        <label>Body type {renderSelect('bodyType', opts.bodyTypes)}</label>
        <label>Air conditioning {renderSelect('airConditioning', opts.airConditioning)}</label>
        <label>Color
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
            <input
              name="color"
              type="color"
              value={form.color || '#808080'}
              onChange={(e) => setForm((f) => ({ ...f, color: e.target.value }))}
              style={{ width: 48, height: 36, padding: 0, border: '1px solid var(--border)', borderRadius: 4, cursor: 'pointer' }}
            />
            <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>{form.color || 'Pick a color'}</span>
          </div>
        </label>
        <label>Number of doors <input name="numberOfDoors" type="number" min="0" max="9" value={form.numberOfDoors} onChange={handleChange} placeholder="e.g. 4" /></label>
        <label>Source (market) {renderSelect('source', opts.sources)}</label>
        <label>Payment options <input name="paymentOptions" value={form.paymentOptions} onChange={handleChange} placeholder="e.g. CASH or CASH,INSTALLMENT" /></label>

        <div className={styles.actions}>
          <button type="submit" disabled={loading}>{loading ? 'Creating…' : 'Create'}</button>
          <button type="button" onClick={() => navigate('/vehicles')}>Cancel</button>
        </div>
      </form>
    </div>
  )
}
