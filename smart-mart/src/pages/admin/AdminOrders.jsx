import { useState, useEffect } from 'react'
import { FiSearch, FiX, FiEye, FiTrash2, FiFileText } from 'react-icons/fi'
import toast from 'react-hot-toast'
import { getOrders, updateOrderStatus, deleteOrder } from '../../api/api'

const STATUSES = ['pending', 'processing', 'shipped', 'delivered', 'cancelled']

export default function AdminOrders() {
  const [orders, setOrders] = useState([])
  const [search, setSearch] = useState('')
  const [selectedOrder, setSelectedOrder] = useState(null)
  const [loading, setLoading] = useState(true)

  const token = localStorage.getItem('sm-admin-token')

  const fetchOrders = () => {
    getOrders(token)
      .then(data => setOrders(Array.isArray(data) ? data : []))
      .catch(err => toast.error(err.message))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    fetchOrders()

    const handleUpdate = () => {
      fetchOrders()
    }

    window.addEventListener('sm-orders-updated', handleUpdate)
    window.addEventListener('storage', handleUpdate)
    return () => {
      window.removeEventListener('sm-orders-updated', handleUpdate)
      window.removeEventListener('storage', handleUpdate)
    }
  }, [token])

  const filtered = orders.filter(o =>
    (o.trackingNumber || o.id || '').toLowerCase().includes(search.toLowerCase()) ||
    (o.customerName || '').toLowerCase().includes(search.toLowerCase()) ||
    (o.phone || '').toLowerCase().includes(search.toLowerCase())
  )

  const handleStatusChange = async (id, status) => {
    try {
      const updated = await updateOrderStatus(id, status, token)
      setOrders(prev => prev.map(o => (o._id === id || o.id === id) ? { ...o, status } : o))
      if (selectedOrder && (selectedOrder._id === id || selectedOrder.id === id)) {
        setSelectedOrder(prev => ({ ...prev, status }))
      }
      toast.success(`Status updated to ${status}`)
    } catch (err) {
      toast.error(err.message)
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this order?')) return
    try {
      await deleteOrder(id, token)
      setOrders(prev => prev.filter(o => o._id !== id && o.id !== id))
      if (selectedOrder && (selectedOrder._id === id || selectedOrder.id === id)) {
        setSelectedOrder(null)
      }
      toast.success('Order deleted')
    } catch (err) {
      toast.error(err.message)
    }
  }

  const statusColor = (s) => {
    const status = String(s || '').toLowerCase()
    if (status === 'delivered') return 'badge-green'
    if (status === 'cancelled') return 'badge-red'
    if (status === 'processing' || status === 'shipped') return 'badge-blue'
    return 'badge-orange'
  }

  const formatDate = (dateStr) => {
    if (!dateStr) return 'N/A'
    try {
      const d = new Date(dateStr)
      if (isNaN(d.getTime())) return String(dateStr)
      return d.toLocaleDateString()
    } catch {
      return String(dateStr)
    }
  }

  if (loading) return <div className="text-muted" style={{ padding: '2rem' }}>Loading orders...</div>

  return (
    <div>
      <div className="admin-page-header">
        <div>
          <h2 className="admin-page-title" style={{ marginBottom: '0.25rem' }}>Orders Management</h2>
          <p className="text-muted text-sm">Review, track, and update fulfillment statuses</p>
        </div>
      </div>

      <div className="search-bar" style={{ marginBottom: '1.5rem', maxWidth: 420 }}>
        <FiSearch />
        <input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search by tracking #, customer or phone..."
        />
        {search && <button onClick={() => setSearch('')}><FiX /></button>}
      </div>

      <div className="card admin-table-card">
        <div style={{ overflowX: 'auto' }}>
          <table className="admin-table">
            <thead>
              <tr>
                <th>Tracking #</th>
                <th>Customer</th>
                <th>Items</th>
                <th>Total</th>
                <th>Payment</th>
                <th>Status</th>
                <th>Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(o => {
                const id = o._id || o.id
                const tracking = o.trackingNumber || o.id || 'N/A'
                const total = Number(o.total) || 0
                const itemsCount = Array.isArray(o.items) ? o.items.length : 1
                const hasReceipt = !!(o.paymentReceipt || o.receiptImage)

                return (
                  <tr key={id}>
                    <td><code>{tracking}</code></td>
                    <td>
                      <div className="font-semibold">{o.customerName || 'Customer'}</div>
                      <div className="text-muted text-xs">{o.phone || ''}</div>
                    </td>
                    <td>{itemsCount} item{itemsCount > 1 ? 's' : ''}</td>
                    <td><strong>{total.toFixed(2)} ETB</strong></td>
                    <td className="text-sm">
                      <div>{o.paymentMethod || 'Cash on Delivery'}</div>
                      {hasReceipt && (
                        <span className="badge badge-purple" style={{ fontSize: '0.7rem', padding: '0.15rem 0.4rem', marginTop: '0.25rem', display: 'inline-flex', alignItems: 'center', gap: '0.2rem' }}>
                          <FiFileText /> Receipt Attached
                        </span>
                      )}
                    </td>
                    <td>
                      <select
                        className="sort-select"
                        value={o.status || 'pending'}
                        onChange={e => handleStatusChange(id, e.target.value)}
                        style={{ fontSize: '0.8rem', padding: '0.25rem 0.5rem' }}
                      >
                        {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
                      </select>
                    </td>
                    <td>{formatDate(o.createdAt || o.date)}</td>
                    <td>
                      <div className="flex gap-1">
                        <button
                          className="btn btn-ghost btn-sm"
                          onClick={() => setSelectedOrder(o)}
                          title="View order details"
                        >
                          <FiEye />
                        </button>
                        <button
                          className="btn btn-ghost btn-sm"
                          onClick={() => handleDelete(id)}
                          style={{ color: '#ef4444' }}
                          title="Delete order"
                        >
                          <FiTrash2 />
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>

        {filtered.length === 0 && (
          <p className="text-muted text-sm" style={{ textAlign: 'center', padding: '2.5rem' }}>
            No orders found matching your search.
          </p>
        )}
      </div>

      {/* Order Detail Modal */}
      {selectedOrder && (
        <div className="modal-overlay" onClick={() => setSelectedOrder(null)}>
          <div className="modal-box" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Order <code>{selectedOrder.trackingNumber || selectedOrder.id}</code></h3>
              <button className="icon-btn" onClick={() => setSelectedOrder(null)}><FiX /></button>
            </div>
            <div className="modal-body">
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '0.75rem', background: 'var(--bg3)', padding: '1rem', borderRadius: 'var(--radius-sm)' }}>
                <p><strong>Customer:</strong> {selectedOrder.customerName || 'N/A'}</p>
                <p><strong>Phone:</strong> {selectedOrder.phone || 'N/A'}</p>
                <p><strong>Address:</strong> {selectedOrder.address || 'N/A'}</p>
                <p><strong>Payment:</strong> {selectedOrder.paymentMethod || 'N/A'}</p>
                <p><strong>Status:</strong> <span className={`badge ${statusColor(selectedOrder.status)}`}>{selectedOrder.status}</span></p>
                <p><strong>Date:</strong> {formatDate(selectedOrder.createdAt || selectedOrder.date)}</p>
              </div>

              {/* Uploaded Payment Receipt Preview for Admin */}
              {(selectedOrder.paymentReceipt || selectedOrder.receiptImage) && (
                <div style={{ background: 'var(--bg2)', padding: '1rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)' }}>
                  <strong style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', marginBottom: '0.5rem', color: 'var(--primary)' }}>
                    <FiFileText /> Customer Payment Receipt:
                  </strong>
                  <div style={{ textAlign: 'center' }}>
                    <img
                      src={selectedOrder.paymentReceipt || selectedOrder.receiptImage}
                      alt="Customer payment receipt"
                      style={{ maxWidth: '100%', maxHeight: '280px', objectFit: 'contain', borderRadius: '6px', border: '1px solid var(--border)' }}
                    />
                  </div>
                  <div style={{ marginTop: '0.5rem', textAlign: 'right' }}>
                    <a
                      href={selectedOrder.paymentReceipt || selectedOrder.receiptImage}
                      target="_blank"
                      rel="noreferrer"
                      className="btn btn-outline btn-sm"
                    >
                      Open Full Image
                    </a>
                  </div>
                </div>
              )}

              {selectedOrder.notes && (
                <div style={{ background: 'var(--bg2)', padding: '0.75rem 1rem', borderRadius: 'var(--radius-sm)' }}>
                  <strong>Notes:</strong> <span className="text-muted">{selectedOrder.notes}</span>
                </div>
              )}

              <div style={{ marginTop: '0.5rem' }}>
                <strong style={{ display: 'block', marginBottom: '0.5rem' }}>Order Items:</strong>
                <div style={{ overflowX: 'auto' }}>
                  <table className="admin-table">
                    <thead><tr><th>Product</th><th>Qty</th><th>Price</th><th>Subtotal</th></tr></thead>
                    <tbody>
                      {(selectedOrder.items || []).map((i, idx) => {
                        const price = Number(i.price) || 0
                        const qty = Number(i.qty) || 1
                        return (
                          <tr key={idx}>
                            <td>{i.name}</td>
                            <td>{qty}</td>
                            <td>{price.toFixed(2)} ETB</td>
                            <td>{(price * qty).toFixed(2)} ETB</td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              <div style={{ marginTop: '0.75rem', padding: '0.75rem 1rem', background: 'var(--bg3)', borderRadius: 'var(--radius-sm)' }} className="flex-between">
                <strong style={{ fontSize: '1.1rem' }}>Order Total:</strong>
                <strong style={{ fontSize: '1.25rem', color: 'var(--primary)' }}>
                  {(Number(selectedOrder.total) || 0).toFixed(2)} ETB
                </strong>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-outline btn-sm" onClick={() => setSelectedOrder(null)}>Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
