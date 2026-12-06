import { useState, useEffect } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import {
  FiSearch,
  FiCheckCircle,
  FiClock,
  FiTruck,
  FiPackage,
  FiAlertCircle,
  FiFileText,
  FiArrowRight,
  FiX
} from 'react-icons/fi'
import toast from 'react-hot-toast'
import SectionHeader from '../components/SectionHeader'
import { trackOrder } from '../api/api'

const STATUS_STEPS = [
  { key: 'pending', label: 'Order Placed', icon: <FiPackage /> },
  { key: 'processing', label: 'Processing', icon: <FiClock /> },
  { key: 'shipped', label: 'On The Way', icon: <FiTruck /> },
  { key: 'delivered', label: 'Delivered', icon: <FiCheckCircle /> }
]

export default function TrackOrder() {
  const [searchParams, setSearchParams] = useSearchParams()
  const initialNum = searchParams.get('number') || ''
  const [trackingInput, setTrackingInput] = useState(initialNum)
  const [order, setOrder] = useState(null)
  const [loading, setLoading] = useState(false)
  const [searched, setSearched] = useState(false)
  const [receiptModal, setReceiptModal] = useState(false)

  const handleSearch = async (numToSearch) => {
    const num = (numToSearch || trackingInput).trim()
    if (!num) {
      toast.error('Please enter your unique tracking number')
      return
    }

    setLoading(true)
    setSearched(true)
    try {
      const data = await trackOrder(num)
      setOrder(data)
      setSearchParams({ number: num })
    } catch (err) {
      setOrder(null)
      toast.error(err.message || 'Order not found. Please verify your tracking number.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (initialNum) {
      handleSearch(initialNum)
    }
  }, [initialNum])

  const getStepIndex = (status) => {
    const s = String(status || '').toLowerCase()
    if (s === 'delivered') return 3
    if (s === 'shipped') return 2
    if (s === 'processing') return 1
    return 0 // pending
  }

  const isCancelled = String(order?.status || '').toLowerCase() === 'cancelled'
  const currentStep = getStepIndex(order?.status)

  const formatDate = (dateStr) => {
    if (!dateStr) return 'N/A'
    try {
      const d = new Date(dateStr)
      if (isNaN(d.getTime())) return String(dateStr)
      return d.toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      })
    } catch {
      return String(dateStr)
    }
  }

  return (
    <div className="section">
      <div className="container" style={{ maxWidth: '850px' }}>
        <SectionHeader
          title="Track Your Order"
          subtitle="Enter your unique tracking code to view live order progress and delivery details"
        />

        {/* Tracking Input Card */}
        <div className="card" style={{ padding: '2rem', marginBottom: '2rem' }}>
          <form
            onSubmit={(e) => {
              e.preventDefault()
              handleSearch()
            }}
            style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}
          >
            <div style={{ flex: 1, minWidth: '240px', position: 'relative' }}>
              <input
                type="text"
                className="form-input"
                style={{ fontSize: '1.05rem', padding: '0.85rem 1rem 0.85rem 2.75rem' }}
                value={trackingInput}
                onChange={(e) => setTrackingInput(e.target.value)}
                placeholder="Enter tracking code (e.g. SM-12345 or ORD-001)"
                required
              />
              <FiSearch
                style={{
                  position: 'absolute',
                  left: '1rem',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: 'var(--text3)',
                  fontSize: '1.25rem'
                }}
              />
            </div>
            <button
              type="submit"
              className="btn btn-primary btn-lg"
              disabled={loading}
              style={{ minWidth: '150px' }}
            >
              {loading ? 'Tracking...' : 'Track Order'}
            </button>
          </form>
        </div>

        {/* Result Area */}
        {order && (
          <div className="card" style={{ padding: '2rem', animation: 'fadeIn 0.3s ease' }}>
            {/* Header with Tracking and Status */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem', borderBottom: '1px solid var(--border)', paddingBottom: '1.5rem', marginBottom: '1.5rem' }}>
              <div>
                <span className="text-muted text-xs uppercase" style={{ letterSpacing: '0.05em', fontWeight: 600 }}>
                  Order Tracking Code
                </span>
                <h2 style={{ fontSize: '1.75rem', color: 'var(--primary)', fontFamily: 'monospace', margin: '0.2rem 0' }}>
                  {order.trackingNumber || order.id}
                </h2>
                <p className="text-muted text-xs">Placed on {formatDate(order.createdAt || order.date)}</p>
              </div>
              <div>
                <span
                  className={`badge ${
                    isCancelled
                      ? 'badge-red'
                      : order.status === 'delivered'
                      ? 'badge-green'
                      : 'badge-blue'
                  }`}
                  style={{ fontSize: '0.9rem', padding: '0.4rem 1rem', textTransform: 'capitalize' }}
                >
                  Status: {order.status || 'Pending'}
                </span>
              </div>
            </div>

            {/* Stepper Progress */}
            {isCancelled ? (
              <div style={{ background: '#fef2f2', color: '#ef4444', padding: '1rem 1.5rem', borderRadius: 'var(--radius)', display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '2rem' }}>
                <FiAlertCircle style={{ fontSize: '1.5rem', flexShrink: 0 }} />
                <div>
                  <strong>This order was cancelled</strong>
                  <p className="text-xs" style={{ margin: 0 }}>Please contact our customer support for assistance.</p>
                </div>
              </div>
            ) : (
              <div style={{ margin: '2rem 0 2.5rem' }}>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '0.5rem', position: 'relative' }}>
                  {STATUS_STEPS.map((step, idx) => {
                    const isPassed = idx <= currentStep
                    const isCurrent = idx === currentStep

                    return (
                      <div key={step.key} style={{ textAlign: 'center', position: 'relative' }}>
                        <div
                          style={{
                            width: '44px',
                            height: '44px',
                            borderRadius: '50%',
                            margin: '0 auto 0.5rem',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: '1.25rem',
                            background: isPassed ? 'var(--primary)' : 'var(--bg3)',
                            color: isPassed ? '#fff' : 'var(--text3)',
                            boxShadow: isCurrent ? '0 0 0 4px var(--primary-light)' : 'none',
                            transition: 'all 0.3s ease'
                          }}
                        >
                          {step.icon}
                        </div>
                        <span
                          style={{
                            fontSize: '0.8rem',
                            fontWeight: isCurrent ? 700 : 500,
                            color: isPassed ? 'var(--text)' : 'var(--text3)',
                            display: 'block'
                          }}
                        >
                          {step.label}
                        </span>
                      </div>
                    )
                  })}
                </div>
              </div>
            )}

            {/* Order Details Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem', background: 'var(--bg2)', padding: '1.25rem', borderRadius: 'var(--radius)', marginBottom: '1.5rem' }}>
              <div>
                <span className="text-muted text-xs">Customer</span>
                <p className="font-semibold">{order.customerName || 'Customer'}</p>
              </div>
              <div>
                <span className="text-muted text-xs">Payment Method</span>
                <p className="font-semibold">{order.paymentMethod || 'Cash on Delivery'}</p>
              </div>
              {order.address && (
                <div>
                  <span className="text-muted text-xs">Delivery Address</span>
                  <p className="font-semibold text-sm">{order.address}</p>
                </div>
              )}
              {order.paymentReceipt && (
                <div>
                  <span className="text-muted text-xs">Proof of Payment</span>
                  <button
                    type="button"
                    onClick={() => setReceiptModal(true)}
                    className="btn btn-outline btn-sm"
                    style={{ marginTop: '0.25rem', display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}
                  >
                    <FiFileText /> View Attached Receipt
                  </button>
                </div>
              )}
            </div>

            {/* Items Table */}
            {Array.isArray(order.items) && order.items.length > 0 && (
              <div>
                <h4 style={{ marginBottom: '0.75rem' }}>Ordered Items</h4>
                <div style={{ overflowX: 'auto' }}>
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Item</th>
                        <th>Qty</th>
                        <th>Price</th>
                        <th>Subtotal</th>
                      </tr>
                    </thead>
                    <tbody>
                      {order.items.map((it, i) => {
                        const price = Number(it.price) || 0
                        const qty = Number(it.qty) || 1
                        return (
                          <tr key={i}>
                            <td>{it.name}</td>
                            <td>{qty}</td>
                            <td>{price.toFixed(2)} ETB</td>
                            <td>{(price * qty).toFixed(2)} ETB</td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '1rem 0.5rem 0', borderTop: '1px solid var(--border)', marginTop: '0.75rem' }}>
                  <span style={{ fontSize: '1.1rem', fontWeight: 700 }}>Total:</span>
                  <span style={{ fontSize: '1.3rem', fontWeight: 800, color: 'var(--primary)' }}>
                    {(Number(order.total) || 0).toFixed(2)} ETB
                  </span>
                </div>
              </div>
            )}

            <div style={{ marginTop: '2rem', textAlign: 'center' }}>
              <Link to="/products" className="btn btn-outline btn-sm">
                Shop More Products <FiArrowRight />
              </Link>
            </div>
          </div>
        )}

        {searched && !loading && !order && (
          <div className="card text-center" style={{ padding: '3rem 1.5rem' }}>
            <div style={{ fontSize: '3rem', marginBottom: '0.5rem' }}>🔍</div>
            <h3>No Order Found</h3>
            <p className="text-muted text-sm" style={{ maxWidth: '420px', margin: '0.5rem auto 1.5rem' }}>
              We could not find an order matching tracking code <code>{trackingInput}</code>. Please check the code in your SMS or confirmation note and try again.
            </p>
            <Link to="/contact" className="btn btn-primary btn-sm">
              Contact Support
            </Link>
          </div>
        )}

        {/* Receipt Modal */}
        {receiptModal && order?.paymentReceipt && (
          <div className="modal-overlay" onClick={() => setReceiptModal(false)}>
            <div className="modal-box" onClick={(e) => e.stopPropagation()}>
              <div className="modal-header">
                <h3>Payment Receipt</h3>
                <button className="icon-btn" onClick={() => setReceiptModal(false)}>
                  <FiX />
                </button>
              </div>
              <div className="modal-body" style={{ textAlign: 'center' }}>
                <img
                  src={order.paymentReceipt}
                  alt="Uploaded payment receipt"
                  style={{ maxWidth: '100%', maxHeight: '70vh', objectFit: 'contain', borderRadius: 'var(--radius-sm)' }}
                />
              </div>
              <div className="modal-footer">
                <a
                  href={order.paymentReceipt}
                  download={`receipt-${order.trackingNumber || 'order'}.jpg`}
                  className="btn btn-primary btn-sm"
                >
                  Download Receipt
                </a>
                <button className="btn btn-outline btn-sm" onClick={() => setReceiptModal(false)}>
                  Close
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

