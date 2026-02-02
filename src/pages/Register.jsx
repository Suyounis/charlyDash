import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import styles from './Auth.module.css'

export default function Register() {
  const [form, setForm] = useState({
    username: '',
    email: '',
    password: '',
    firstName: '',
    lastName: '',
    phoneNumber: '',
  })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { register } = useAuth()
  const navigate = useNavigate()

  const handleChange = (e) => {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await register(form)
      navigate('/')
    } catch (err) {
      const d = err.response?.data
      setError(d?.message || (d && typeof d === 'object' ? Object.values(d).flat().join(' ') : 'Registration failed'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className={styles.page}>
      <div className={styles.card}>
        <h1>Create account</h1>
        <p className={styles.sub}>Marketplace dashboard</p>
        <form onSubmit={handleSubmit} className={styles.form}>
          {error && <div className={styles.error}>{error}</div>}
          <label>
            Username
            <input name="username" value={form.username} onChange={handleChange} required minLength={3} />
          </label>
          <label>
            Email
            <input name="email" type="email" value={form.email} onChange={handleChange} required />
          </label>
          <label>
            Password
            <input name="password" type="password" value={form.password} onChange={handleChange} required minLength={6} />
          </label>
          <label>
            First name
            <input name="firstName" value={form.firstName} onChange={handleChange} required />
          </label>
          <label>
            Last name
            <input name="lastName" value={form.lastName} onChange={handleChange} required />
          </label>
          <label>
            Phone (optional)
            <input name="phoneNumber" value={form.phoneNumber} onChange={handleChange} />
          </label>
          <button type="submit" disabled={loading} className={styles.submit}>
            {loading ? 'Creating…' : 'Register'}
          </button>
        </form>
        <p className={styles.switch}>
          Already have an account? <Link to="/login">Sign in</Link>
        </p>
      </div>
    </div>
  )
}
