import { useState, useEffect, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../api/client'
import AuthImage from '../components/AuthImage'
import { EGYPTIAN_CITIES } from '../utils/egyptianCities'
import styles from './Form.module.css'

export default function CreateProduct() {
  const navigate = useNavigate()
  const [form, setForm] = useState({ title: '', description: '', price: '', category: '', location: '' })
  const [categories, setCategories] = useState([])
  const [imageFiles, setImageFiles] = useState([])
  const [uploadedImageUrls, setUploadedImageUrls] = useState([])
  const [createdProductId, setCreatedProductId] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    api.get('/products/categories').then(({ data }) => setCategories(Array.isArray(data) ? data : [])).catch(() => setCategories([]))
  }, [])

  const handleChange = (e) => {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }))
  }

  const handleFileChange = (e) => {
    const files = e.target.files ? Array.from(e.target.files) : []
    setImageFiles(files)
    setUploadedImageUrls([])
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    setUploadedImageUrls([])
    setCreatedProductId(null)
    try {
      const { data } = await api.post('/products', {
        ...form,
        price: form.price ? Number(form.price) : undefined,
      })
      if (imageFiles.length > 0) {
        const fd = new FormData()
        imageFiles.forEach((file) => fd.append('files', file))
        await api.post(`/products/${data.id}/images`, fd)
      }
      navigate(`/products/${data.id}`, {
        state: { message: 'Product created successfully. It is pending approval and only you can see it until an admin approves.' },
      })
    } catch (e) {
      const d = e.response?.data
      setError(d?.message || (d && typeof d === 'object' ? Object.values(d).flat().join(' ') : 'Failed to create'))
    } finally {
      setLoading(false)
    }
  }

  const uploadedUrls = useMemo(
    () => (createdProductId && uploadedImageUrls.length > 0
      ? Array.from({ length: uploadedImageUrls.length }, (_, i) => `/api/products/${createdProductId}/images/${i}`)
      : []),
    [createdProductId, uploadedImageUrls.length]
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

  return (
    <div className={styles.page}>
      <h1>New product</h1>
      <form onSubmit={handleSubmit} className={styles.form}>
        {error && <div className={styles.error}>{error}</div>}
        <label>Title * <input name="title" value={form.title} onChange={handleChange} required /></label>
        <label>Description <textarea name="description" value={form.description} onChange={handleChange} rows={3} /></label>
        <label>Price * <input name="price" type="number" step="0.01" min="0" value={form.price} onChange={handleChange} required /></label>
        <label>Category
          <select name="category" value={form.category} onChange={handleChange} className={`${styles.select} appSelect`}>
            <option value="">Select category</option>
            {categories.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </label>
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
            onChange={handleFileChange}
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
            {createdProductId && uploadedImageUrls.length > 0 && (
              <div className={styles.previewActions}>
                <button type="button" className={styles.primaryBtn} onClick={() => navigate(`/products/${createdProductId}`, { state: { message: 'Product created. It is pending approval.' } })}>
                  View product
                </button>
              </div>
            )}
          </div>
        )}
        <div className={styles.actions}>
          <button type="submit" disabled={loading}>{loading ? 'Creating…' : 'Create'}</button>
          <button type="button" onClick={() => navigate('/products')}>Cancel</button>
        </div>
      </form>
    </div>
  )
}
