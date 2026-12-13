import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import {
  FiShoppingBag,
  FiUsers,
  FiTag,
  FiDollarSign,
  FiAlertTriangle,
  FiClock,
  FiCheckCircle,
  FiArrowRight,
  FiPlus,
  FiRefreshCw,
  FiExternalLink
} from 'react-icons/fi'
import { getProducts, getOrders } from '../../api/api'

export default function Dashboard() {
  const [products, setProducts] = useState([])
  const [orders, setOrders]     = useState([])
  const [loading, setLoading]   = useState(true)
  const [refreshing, setRefreshing] = useState(false)

  const loadData = () => {
    const token = localStorage.getItem('sm-admin-token')
    return Promise.all([getProducts(), getOrders(token)])
      .then(([prods, ords]) => {
        setProducts(Array.isArray(prods) ? prods : [])
        setOrders(Array.isArray(ords) ? ords : [])
      })
      .catch(console.error)
      .finally(() => {
        setLoading(false)
        setRefreshing(false)
      })
  }

  useEffect(() => {
    loadData()

    const handleUpdate = () => {
      loadData()
    }
    window.addEventListener('sm-orders-updated', handleUpdate)
    window.addEventListener('storage', handleUpdate)
    return () => {
      window.removeEventListener('sm-orders-updated', handleUpdate)
      window.removeEventListener('storage', handleUpdate)
    }
  }, [])

  const handleRefresh = () => {
    setRefreshing(true)
    loadData()
  }

  // Safe numerical calculations
  const safeOrders = Array.isArray(orders) ? orders : []
  const safeProducts = Array.isArray(products) ? products : []

  // Unique customer count based on phone or customerName
  const customerSet = new Set()
  safeOrders.forEach(o => {
    if (o.phone) customerSet.add(o.phone)
    else if (o.customerName) customerSet.add(o.customerName)
  })
  const customerCount = customerSet.size || safeOrders.length

  // Revenue from non-cancelled orders
  const revenueNumber = safeOrders
    .filter(o => o.status !== 'cancelled')
    .reduce((sum, o) => sum + (Number(o.total) || 0), 0)
  const revenue = revenueNumber.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

  // Low stock products (stock < 50)
  const lowStock = safeProducts.filter(p => {
    const s = Number(p.stock)
    return !isNaN(s) && s >= 0 && s < 50
  })

  // Pending orders
  const pendingOrders = safeOrders.filter(o => o.status === 'pending' || o.status === 'processing')

  const stats = [
    {
      icon: <FiShoppingBag />,
      label: 'Total Products',
      value: safeProducts.length,
      color: '#16a34a',
      bg: 'rgba(22, 163, 74, 0.12)',
      link: '/admin/products'
    },
    {
      icon: <FiTag />,
      label: 'Total Orders',
      value: safeOrders.length,
      color: '#3b82f6',
      bg: 'rgba(59, 130, 246, 0.12)',
      link: '/admin/orders'
    },
    {
      icon: <FiDollarSign />,
      label: 'Total Revenue',
      value: `${revenue} ETB`,
      color: '#f59e0b',
      bg: 'rgba(245, 158, 11, 0.12)',
      link: '/admin/orders'
    },
    {
      icon: <FiUsers />,
      label: 'Customers',
      value: customerCount,
      color: '#8b5cf6',
      bg: 'rgba(139, 92, 246, 0.12)',
      link: '/admin/customers'
    },
    {
      icon: <FiClock />,
      label: 'Active Orders',
      value: pendingOrders.length,
      color: '#06b6d4',
      bg: 'rgba(6, 182, 212, 0.12)',
      link: '/admin/orders'
    },
    {
      icon: <FiAlertTriangle />,
      label: 'Low Stock Items',
      value: lowStock.length,
      color: '#ef4444',
      bg: 'rgba(239, 68, 68, 0.12)',
      link: '/admin/products'
    },
  ]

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
      return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })
    } catch {
      return String(dateStr)
    }
  }

  if (loading) {
    return (
      <div style={{ padding: '3rem 1rem', textAlign: 'center' }}>
        <div style={{ fontSize: '2rem', marginBottom: '1rem' }}>⏳</div>
        <div className="text-muted">Loading admin dashboard metrics...</div>
      </div>
    )
  }

  return (
    <div>
      {/* Top Page Header */}
      <div className="admin-page-header">
        <div>
          <h2 className="admin-page-title" style={{ marginBottom: '0.25rem' }}>Dashboard Overview</h2>
          <p className="text-muted text-sm">Welcome to your SmartMart operations & analytics center</p>
        </div>
        <div className="flex gap-2 flex-wrap">
          <button
            className="btn btn-outline btn-sm"
            onClick={handleRefresh}
            disabled={refreshing}
            style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}
          >
            <FiRefreshCw className={refreshing ? 'spinning' : ''} />
            {refreshing ? 'Refreshing...' : 'Refresh'}
          </button>
          <Link
            to="/admin/products"
            className="btn btn-primary btn-sm"
            style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}
          >
            <FiPlus /> Add Product
          </Link>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="admin-stats-grid">
        {stats.map((s, i) => (
          <Link
            key={i}
            to={s.link}
            className="admin-stat-card"
            style={{ textDecoration: 'none', color: 'inherit' }}
          >
            <div className="admin-stat-icon" style={{ background: s.bg, color: s.color }}>
              {s.icon}
            </div>
            <div>
              <p className="text-muted text-xs" style={{ textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: 600 }}>
                {s.label}
              </p>
              <h3 style={{ color: 'var(--text)', marginTop: '0.2rem' }}>{s.value}</h3>
            </div>
          </Link>
        ))}
      </div>

      {/* Quick Action Bar */}
      <div className="admin-actions-bar">
        <span style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text2)', textTransform: 'uppercase', marginRight: '0.5rem' }}>
          Quick Shortcuts:
        </span>
        <Link to="/admin/products" className="btn btn-outline btn-sm">
          <FiShoppingBag /> Manage Inventory ({safeProducts.length})
        </Link>
        <Link to="/admin/orders" className="btn btn-outline btn-sm">
          <FiTag /> Process Orders ({safeOrders.length})
        </Link>
        <Link to="/admin/categories" className="btn btn-outline btn-sm">
          <FiCheckCircle /> Categories
        </Link>
        <Link to="/admin/customers" className="btn btn-outline btn-sm">
          <FiUsers /> Customer Directory
        </Link>
        <Link to="/admin/settings" className="btn btn-outline btn-sm">
          Store Settings
        </Link>
      </div>

      {/* Recent Orders Card */}
      <div className="card admin-table-card">
        <div className="admin-card-title">
          <span>Recent Orders ({safeOrders.length})</span>
          <Link to="/admin/orders" className="text-sm font-semibold" style={{ color: 'var(--primary)', display: 'inline-flex', alignItems: 'center', gap: '0.25rem', textDecoration: 'none' }}>
            View All Orders <FiArrowRight />
          </Link>
        </div>

        {safeOrders.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '2.5rem 1rem', color: 'var(--text2)' }}>
            <p>No orders recorded yet.</p>
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Tracking #</th>
                  <th>Customer</th>
                  <th>Items</th>
                  <th>Total</th>
                  <th>Status</th>
                  <th>Date</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {safeOrders.slice(0, 8).map(o => {
                  const orderId = o._id || o.id || Math.random()
                  const tracking = o.trackingNumber || o.id || 'N/A'
                  const customer = o.customerName || 'Customer'
                  const total = Number(o.total) || 0
                  const itemsCount = Array.isArray(o.items) ? o.items.length : 1
                  const date = o.createdAt || o.date

                  return (
                    <tr key={orderId}>
                      <td><code>{tracking}</code></td>
                      <td className="font-semibold">{customer}</td>
                      <td>{itemsCount} item{itemsCount > 1 ? 's' : ''}</td>
                      <td><strong>{total.toFixed(2)} ETB</strong></td>
                      <td>
                        <span className={`badge ${statusColor(o.status)}`}>
                          {o.status || 'pending'}
                        </span>
                      </td>
                      <td className="text-muted text-sm">{formatDate(date)}</td>
                      <td>
                        <Link
                          to="/admin/orders"
                          className="btn btn-ghost btn-sm"
                          title="View order details"
                        >
                          <FiExternalLink /> View
                        </Link>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Low Stock Alerts */}
      <div className="card admin-table-card" style={{ marginTop: '1.5rem' }}>
        <div className="admin-card-title">
          <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <FiAlertTriangle style={{ color: '#f59e0b' }} />
            Low Stock Inventory ({lowStock.length})
          </span>
          <Link to="/admin/products" className="text-sm font-semibold" style={{ color: 'var(--primary)', display: 'inline-flex', alignItems: 'center', gap: '0.25rem', textDecoration: 'none' }}>
            Manage Products <FiArrowRight />
          </Link>
        </div>

        {lowStock.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '2rem 1rem', color: 'var(--text2)' }}>
            <p>✅ All products have adequate inventory levels.</p>
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Category</th>
                  <th>Stock Remaining</th>
                  <th>Price</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {lowStock.map(p => {
                  const pId = p._id || p.id || Math.random()
                  const price = Number(p.price) || 0
                  const stock = Number(p.stock) || 0

                  return (
                    <tr key={pId}>
                      <td>
                        <div className="admin-product-cell">
                          {p.image && (
                            <img
                              src={p.image}
                              alt={p.name}
                              className="admin-product-thumb"
                              onError={e => { e.target.style.display = 'none' }}
                            />
                          )}
                          <span>{p.name}</span>
                        </div>
                      </td>
                      <td className="text-muted">{p.category || 'General'}</td>
                      <td>
                        <span className={`badge ${stock === 0 ? 'badge-red' : 'badge-orange'}`}>
                          {stock === 0 ? 'Out of Stock' : `${stock} left`}
                        </span>
                      </td>
                      <td>{price.toFixed(2)} ETB</td>
                      <td>
                        <Link to="/admin/products" className="btn btn-ghost btn-sm">
                          Restock
                        </Link>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
