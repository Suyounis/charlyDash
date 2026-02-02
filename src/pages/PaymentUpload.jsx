import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import api from '../api/client'
import styles from './Form.module.css'

export default function PaymentUpload() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [file, setFile] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!file) {
      setError('Choose a file')
      return
    }
    setError('')
    setLoading(true)
    const formData = new FormData()
    formData.append('file', file)
    try {
      await api.post(`/payments/${id}/upload-document`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      navigate('/orders')
    } catch (e) {
      setError(e.response?.data?.message || 'Upload failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className={styles.page}>
      <h1>Upload payment proof</h1>
      <p className={styles.hint}>For external transactions. PDF or image, max 10MB.</p>
      <form onSubmit={handleSubmit} className={styles.form}>
        {error && <div className={styles.error}>{error}</div>}
        <label>
          File *
          <input
            type="file"
            accept=".pdf,image/*"
            onChange={(e) => setFile(e.target.files?.[0] || null)}
            required
          />
        </label>
        <div className={styles.actions}>
          <button type="submit" disabled={loading}>{loading ? 'Uploading…' : 'Upload'}</button>
          <button type="button" onClick={() => navigate(-1)}>Cancel</button>
        </div>
      </form>
    </div>
  )
}
