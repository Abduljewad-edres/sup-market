import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { FiUploadCloud, FiCheck, FiX, FiFileText, FiMapPin, FiPhone, FiUser } from 'react-icons/fi'
import toast from 'react-hot-toast'
import { useApp } from '../context/AppContext'
import SectionHeader from '../components/SectionHeader'
import { placeOrder } from '../api/api'

const PAYMENT_METHODS = ['Cash on Delivery', 'Telebirr', 'CBE Birr', 'Bank Transfer', 'Credit Card']

export default function Checkout() {
  const { t } = useTranslation()
  const { cart, cartTotal, clearCart } = useApp()
  const [form, setForm] = useState({ name: '', phone: '', address: '', payment: 'Cash on Delivery', notes: '' })
  const [receipt, setReceipt] = useState('')
  const [receiptName, setReceiptName] = useState('')
  const [errors, setErrors] = useState({})
  const [placed, setPlaced] = useState(false)
  const [trackingNumber, setTrackingNumber] = useState('')
  const [loading, setLoading] = useState(false)

  const validate = () => {
    const e = {}
    if (!form.name.trim())    e.name    = t('common.required')
    if (!form.phone.trim())   e.phone   = t('common.required')
    if (!form.address.trim()) e.address = t('common.required')
    return e
  }

  const handleReceiptChange = (e) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (file.size > 5 * 1024 * 1024) {
      toast.error('Receipt file size must be less than 5MB')
      return
    }

    const reader = new FileReader()
    reader.onload = () => {
      setReceipt(reader.result)
      setReceiptName(file.name)
      toast.success('Payment receipt attached!')
    }
    reader.readAsDataURL(file)
  }

  const removeReceipt = () => {
    setReceipt('')
    setReceiptName('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const errs = validate()
    if (Object.keys(errs).length) { setErrors(errs); return }

    setLoading(true)
    try {
      const orderData = {
        customerName:   form.name,
        phone:          form.phone,
        address:        form.address,
        paymentMethod:  form.payment,
        paymentReceipt: receipt,
        notes:          form.notes,
        items: cart.map(i => ({
          productId: i._id || i.id,
          name:      i.name,
          qty:       i.qty,
          price:     i.price
        })),
        total: cartTotal
      }

      const result = await placeOrder(orderData)
      setTrackingNumber(result.trackingNumber)
      clearCart()
      setPlaced(true)
      toast.success('Order placed successfully!')
    } catch (err) {
      toast.error(err.message || 'Failed to place order')
    } finally {
      setLoading(false)
    }
  }

  if (cart.length === 0 && !placed) {
    return (
      <div className="section container text-center">
        <p>Your cart is empty. <Link to="/products" className="text-primary font-semibold">Continue shopping</Link></p>
      </div>
    )
  }

  if (placed) {
    return (
      <div className="section">
        <div className="container flex-center" style={{ flexDirection: 'column', minHeight: '50vh', gap: '1.5rem', textAlign: 'center' }}>
          <div style={{ fontSize: '4.5rem' }}>🎉</div>
          <h2>Order Placed Successfully!</h2>
          <p className="text-muted" style={{ maxWidth: '500px' }}>
            Thank you for shopping with SmartMart. Your order has been recorded and will be processed shortly.
          </p>

          {/* Tracking Number Card */}
          <div style={{
            background: 'var(--bg2)',
            border: '2px dashed var(--primary)',
            borderRadius: '1rem',
            padding: '1.75rem 2.5rem',
            textAlign: 'center',
            maxWidth: '480px',
            width: '100%'
          }}>
            <p className="text-muted text-xs uppercase" style={{ letterSpacing: '0.05em', fontWeight: 600, marginBottom: '0.4rem' }}>
              Your Unique Tracking Code
            </p>
            <h2 style={{ color: 'var(--primary)', letterSpacing: '0.12em', fontSize: '2.25rem', fontFamily: 'monospace' }}>
              {trackingNumber}
            </h2>
            <p className="text-xs text-muted" style={{ marginTop: '0.5rem' }}>
              Keep this unique number to monitor live preparation and delivery status.
            </p>
          </div>

          <div className="flex gap-2" style={{ marginTop: '0.75rem', flexWrap: 'wrap', justifyContent: 'center' }}>
            <Link to={`/track?number=${encodeURIComponent(trackingNumber)}`} className="btn btn-primary btn-lg">
              Track Order Now 📦
            </Link>
            <Link to="/products" className="btn btn-outline btn-lg">
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    )
  }

  const set = (field) => (e) => {
    setForm(f => ({ ...f, [field]: e.target.value }))
    if (errors[field]) setErrors(err => ({ ...err, [field]: '' }))
  }

  const isDigitalPayment = form.payment !== 'Cash on Delivery'

  return (
    <div className="section">
      <div className="container">
        <SectionHeader title="Checkout" subtitle="Complete your order and delivery details" />

        <div className="checkout-layout">
          {/* Form */}
          <form onSubmit={handleSubmit} className="checkout-form card" style={{ padding: '2rem' }}>
            <h3 style={{ marginBottom: '1.5rem' }}>Delivery Information</h3>

            <div className="form-group">
              <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                <FiUser /> Full Name *
              </label>
              <input
                className={`form-input ${errors.name ? 'input-error' : ''}`}
                value={form.name}
                onChange={set('name')}
                placeholder="e.g. Abebe Bikila"
              />
              {errors.name && <span className="error-msg">{errors.name}</span>}
            </div>

            <div className="form-group">
              <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                <FiPhone /> Phone Number *
              </label>
              <input
                className={`form-input ${errors.phone ? 'input-error' : ''}`}
                value={form.phone}
                onChange={set('phone')}
                placeholder="+251 9XX XXX XXX"
              />
              {errors.phone && <span className="error-msg">{errors.phone}</span>}
            </div>

            <div className="form-group">
              <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                <FiMapPin /> Delivery Address *
              </label>
              <textarea
                className={`form-input ${errors.address ? 'input-error' : ''}`}
                value={form.address}
                onChange={set('address')}
                rows={2}
                placeholder="Street name, house/building #, district, city"
              />
              {errors.address && <span className="error-msg">{errors.address}</span>}
            </div>

            {/* Payment Options */}
            <div className="form-group" style={{ marginTop: '1.5rem' }}>
              <label className="form-label" style={{ fontWeight: 700 }}>{t('common.paymentMethod')}</label>
              <div className="payment-options">
                {PAYMENT_METHODS.map(m => (
                  <label key={m} className={`payment-option ${form.payment === m ? 'selected' : ''}`}>
                    <input
                      type="radio"
                      name="payment"
                      value={m}
                      checked={form.payment === m}
                      onChange={set('payment')}
                    />
                    {m}
                  </label>
                ))}
              </div>
            </div>

            {/* Upload Payment Receipt Section */}
            <div className="form-group" style={{ marginTop: '1.5rem', background: 'var(--bg2)', padding: '1.25rem', borderRadius: 'var(--radius)', border: '1px solid var(--border)' }}>
              <label className="form-label" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem', fontWeight: 600 }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <FiFileText color="var(--primary)" /> Proof of Payment / Receipt
                </span>
                <span className="text-xs text-muted">
                  {isDigitalPayment ? '(Recommended for verification)' : '(Optional)'}
                </span>
              </label>
              <p className="text-xs text-muted" style={{ marginBottom: '0.75rem' }}>
                {isDigitalPayment
                  ? `Please upload a screenshot or photo of your ${form.payment} transfer confirmation.`
                  : 'If you have an advance receipt or note, you can upload it here.'}
              </p>

              {!receipt ? (
                <label style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  padding: '1.5rem 1rem',
                  border: '2px dashed var(--border)',
                  borderRadius: 'var(--radius-sm)',
                  cursor: 'pointer',
                  background: 'var(--card)',
                  transition: 'border-color var(--transition)'
                }}>
                  <FiUploadCloud style={{ fontSize: '2rem', color: 'var(--primary)', marginBottom: '0.4rem' }} />
                  <span style={{ fontSize: '0.875rem', fontWeight: 600 }}>Click to browse or drop payment receipt image</span>
                  <span className="text-muted text-xs" style={{ marginTop: '0.2rem' }}>PNG, JPG, JPEG up to 5MB</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleReceiptChange}
                    style={{ display: 'none' }}
                  />
                </label>
              ) : (
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '1rem',
                  padding: '0.75rem 1rem',
                  background: 'var(--card)',
                  border: '1px solid var(--border)',
                  borderRadius: 'var(--radius-sm)'
                }}>
                  <img
                    src={receipt}
                    alt="Receipt preview"
                    style={{
                      width: '56px',
                      height: '56px',
                      borderRadius: '6px',
                      objectFit: 'cover',
                      border: '1px solid var(--border)'
                    }}
                  />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', color: 'var(--primary)', fontWeight: 600, fontSize: '0.85rem' }}>
                      <FiCheck /> Receipt Attached
                    </div>
                    <div className="text-muted text-xs" style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {receiptName || 'receipt-image.jpg'}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={removeReceipt}
                    className="btn btn-ghost btn-sm"
                    style={{ color: '#ef4444' }}
                    title="Remove receipt"
                  >
                    <FiX /> Remove
                  </button>
                </div>
              )}
            </div>

            <div className="form-group" style={{ marginTop: '1rem' }}>
              <label className="form-label">Order Notes (optional)</label>
              <textarea
                className="form-input"
                value={form.notes}
                onChange={set('notes')}
                rows={2}
                placeholder="Any special requests or instructions..."
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-full btn-lg"
              style={{ marginTop: '1.25rem' }}
              disabled={loading}
            >
              {loading ? 'Processing Order...' : `Confirm & Place Order — ${cartTotal.toFixed(2)} ETB`}
            </button>
          </form>

          {/* Order Summary */}
          <div className="card" style={{ padding: '1.5rem', alignSelf: 'start' }}>
            <h3 style={{ marginBottom: '1.25rem' }}>Order Summary</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {cart.map(item => {
                const discounted = item.discount
                  ? (item.price * (1 - item.discount / 100))
                  : item.price
                return (
                  <div key={item._id || item.id} className="flex-between">
                    <span className="text-sm">{item.name} × {item.qty}</span>
                    <span className="text-sm font-semibold">{(discounted * item.qty).toFixed(2)} ETB</span>
                  </div>
                )
              })}
            </div>
            <div className="summary-divider" style={{ margin: '1rem 0' }} />
            <div className="summary-row summary-total">
              <strong>Total</strong>
              <strong>{cartTotal.toFixed(2)} ETB</strong>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
