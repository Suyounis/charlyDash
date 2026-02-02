import { useState, useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import api from '../api/client'
import styles from './Form.module.css'

const PAYMENT_METHODS = [
  { value: 'CASH', label: 'Cash' },
  { value: 'INSTALLMENT', label: 'Installment' },
  { value: 'EXTERNAL_TRANSACTION', label: 'External transaction' },
]

export default function Checkout() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const itemType = searchParams.get('itemType') || 'product'
  const itemId = searchParams.get('itemId')
  const total = searchParams.get('total')

  const [form, setForm] = useState({
    itemId: itemId ? Number(itemId) : '',
    itemType: itemType,
    totalAmount: total || '',
    paymentMethod: 'CASH',
    installments: 3,
  })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (itemId) setForm((f) => ({ ...f, itemId: Number(itemId), itemType, totalAmount: total || f.totalAmount }))
  }, [itemId, itemType, total])

  const handleChange = (e) => {
    const name = e.target.name
    const value = e.target.value
    setForm((f) => ({
      ...f,
      [name]: name === 'itemId' || name === 'installments' ? (value === '' ? '' : Number(value)) : value,
      ...(name === 'paymentMethod' && value !== 'INSTALLMENT' ? { installments: undefined } : {}),
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const payload = {
        itemId: form.itemId,
        itemType: form.itemType,
        totalAmount: Number(form.totalAmount),
        paymentMethod: form.paymentMethod,
      }
      if (form.paymentMethod === 'INSTALLMENT' && form.installments) payload.installments = form.installments
      const { data } = await api.post('/orders', payload)
      navigate(`/orders/${data.id}`)
    } catch (e) {
      const d = e.response?.data
      setError(d?.message || (d && typeof d === 'object' ? Object.values(d).flat().join(' ') : 'Failed to create order'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className={styles.page}>
      <h1>New order</h1>
      <form onSubmit={handleSubmit} className={styles.form}>
        {error && <div className={styles.error}>{error}</div>}
        <label>Item type *
          <select name="itemType" value={form.itemType} onChange={handleChange} className="appSelect">
            <option value="product">Product</option>
            <option value="vehicle">Vehicle</option>
          </select>
        </label>
        <label>Item ID * <input name="itemId" type="number" min="1" value={form.itemId} onChange={handleChange} required /></label>
        <label>Total amount * <input name="totalAmount" type="number" step="0.01" min="0" value={form.totalAmount} onChange={handleChange} required /></label>
        <label>Payment method *
          <select name="paymentMethod" value={form.paymentMethod} onChange={handleChange} className="appSelect">
            {PAYMENT_METHODS.map((m) => <option key={m.value} value={m.value}>{m.label}</option>)}
          </select>
        </label>
        {form.paymentMethod === 'INSTALLMENT' && (
          <label>Installments <input name="installments" type="number" min="2" value={form.installments || ''} onChange={handleChange} /></label>
        )}
        <div className={styles.actions}>
          <button type="submit" disabled={loading}>{loading ? 'Creating…' : 'Create order'}</button>
          <button type="button" onClick={() => navigate('/orders')}>Cancel</button>
        </div>
      </form>
    </div>
  )
}
