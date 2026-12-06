import { useState, useEffect } from 'react'
import { FiSearch, FiX, FiUsers, FiMail, FiPhone } from 'react-icons/fi'
import toast from 'react-hot-toast'
import { getOrders } from '../../api/api'
import fallbackCustomers from '../../data/customers.json'

export default function AdminCustomers() {
  const [customers, setCustomers] = useState([])
  const [search, setSearch]       = useState('')
  const [loading, setLoading]     = useState(true)

  const token = localStorage.getItem('sm-admin-token')

  useEffect(() => {
    getOrders(token)
      .then(orders => {
        const list = Array.isArray(orders) ? orders : []
        const map = {}

        // Populate from seed customers first
        fallbackCustomers.forEach(c => {
          const key = c.phone || c.email || c.name
          map[key] = {
            name: c.name,
            phone: c.phone || 'N/A',
            email: c.email || 'N/A',
            address: 'Addis Ababa',
            orders: c.orders || 1,
            total: (c.orders || 1) * 25.5,
            lastOrder: c.joined || new Date().toISOString()
          }
        })

        // Overlay with orders data
        list.forEach(o => {
          const key = o.phone || o.customerName || 'Anonymous'
          const totalVal = Number(o.total) || 0
          const orderDate = o.createdAt || o.date || new Date().toISOString()

          if (!map[key]) {
            map[key] = {
              name: o.customerName || 'Customer',
              phone: o.phone || 'N/A',
              email: o.email || 'N/A',
              address: o.address || 'N/A',
              orders: 1,
              total: totalVal,
              lastOrder: orderDate
            }
          } else {
            map[key].orders++
            map[key].total += totalVal
            if (new Date(orderDate) > new Date(map[key].lastOrder)) {
              map[key].lastOrder = orderDate
            }
          }
        })

        setCustomers(Object.values(map))
      })
      .catch(err => toast.error(err.message))
      .finally(() => setLoading(false))
  }, [token])

  const filtered = customers.filter(c =>
    (c.name || '').toLowerCase().includes(search.toLowerCase()) ||
    (c.phone || '').toLowerCase().includes(search.toLowerCase()) ||
    (c.address || '').toLowerCase().includes(search.toLowerCase())
  )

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

  if (loading) return <div className="text-muted" style={{ padding: '2rem' }}>Loading customers...</div>

  return (
    <div>
      <div className="admin-page-header">
        <div>
          <h2 className="admin-page-title" style={{ marginBottom: '0.25rem' }}>Customer Directory</h2>
          <p className="text-muted text-sm">Overview of registered customers and order frequency</p>
        </div>
      </div>

      <div className="search-bar" style={{ marginBottom: '1.5rem', maxWidth: 400 }}>
        <FiSearch />
        <input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search by customer name, phone, or address..."
        />
        {search && <button onClick={() => setSearch('')}><FiX /></button>}
      </div>

      <div className="card admin-table-card">
        <div style={{ overflowX: 'auto' }}>
          <table className="admin-table">
            <thead>
              <tr>
                <th>Customer</th>
                <th>Phone</th>
                <th>Address</th>
                <th>Total Orders</th>
                <th>Total Spent</th>
                <th>Last Order</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((c, i) => (
                <tr key={i}>
                  <td className="font-semibold">{c.name}</td>
                  <td>{c.phone}</td>
                  <td className="text-muted text-sm">{c.address}</td>
                  <td><span className="badge badge-blue">{c.orders} orders</span></td>
                  <td><strong>{(Number(c.total) || 0).toFixed(2)} ETB</strong></td>
                  <td className="text-muted text-sm">{formatDate(c.lastOrder)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filtered.length === 0 && (
          <p className="text-muted text-sm" style={{ textAlign: 'center', padding: '2.5rem' }}>
            No customers found.
          </p>
        )}
      </div>
    </div>
  )
}
