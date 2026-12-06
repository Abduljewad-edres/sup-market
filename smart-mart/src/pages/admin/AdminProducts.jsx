import { useState, useMemo, useEffect } from 'react'
import { FiSearch, FiEdit2, FiTrash2, FiPlus, FiX } from 'react-icons/fi'
import toast from 'react-hot-toast'
import { getProducts, getCategories, createProduct, updateProduct, deleteProduct } from '../../api/api'

const EMPTY = {
  name: '',
  category: '',
  brand: '',
  price: '',
  discount: 0,
  stock: 0,
  description: '',
  image: '',
  rating: 4.5,
  reviews: 0,
  featured: false,
  todaysDeal: false
}

export default function AdminProducts() {
  const [products, setProducts]     = useState([])
  const [categories, setCategories] = useState([])
  const [search, setSearch]         = useState('')
  const [modalOpen, setModalOpen]   = useState(false)
  const [editing, setEditing]       = useState(null)
  const [form, setForm]             = useState(EMPTY)
  const [loading, setLoading]       = useState(true)

  const token = localStorage.getItem('sm-admin-token')

  useEffect(() => {
    Promise.all([getProducts(), getCategories()])
      .then(([prods, cats]) => {
        setProducts(Array.isArray(prods) ? prods : [])
        setCategories(Array.isArray(cats) ? cats : [])
      })
      .catch(err => toast.error(err.message))
      .finally(() => setLoading(false))
  }, [])

  const filtered = useMemo(() =>
    products.filter(p =>
      (p.name || '').toLowerCase().includes(search.toLowerCase()) ||
      (p.category || '').toLowerCase().includes(search.toLowerCase()) ||
      (p.brand || '').toLowerCase().includes(search.toLowerCase())
    ), [products, search])

  const openAdd = () => {
    setEditing(null)
    setForm(EMPTY)
    setModalOpen(true)
  }

  const openEdit = (p) => {
    setEditing(p._id || p.id)
    setForm({ ...p })
    setModalOpen(true)
  }

  const handleSave = async () => {
    if (!form.name || !form.category || form.price === '' || form.price === null) {
      toast.error('Please fill required fields (Name, Category, Price)')
      return
    }

    try {
      const payload = {
        ...form,
        price:    parseFloat(form.price) || 0,
        discount: parseInt(form.discount) || 0,
        stock:    parseInt(form.stock) || 0,
        images:   form.images || (form.image ? [form.image] : [])
      }

      if (editing) {
        const updated = await updateProduct(editing, payload, token)
        setProducts(prev => prev.map(p => (p._id === editing || p.id === editing) ? { ...p, ...payload, ...updated } : p))
        toast.success('Product updated successfully')
      } else {
        const created = await createProduct(payload, token)
        setProducts(prev => [created, ...prev])
        toast.success('Product added successfully')
      }
      setModalOpen(false)
    } catch (err) {
      toast.error(err.message)
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this product?')) return
    try {
      await deleteProduct(id, token)
      setProducts(prev => prev.filter(p => p._id !== id && p.id !== id))
      toast.success('Product deleted')
    } catch (err) {
      toast.error(err.message)
    }
  }

  const set = (f) => (e) =>
    setForm(prev => ({ ...prev, [f]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }))

  if (loading) return <div className="text-muted" style={{ padding: '2rem' }}>Loading products...</div>

  return (
    <div>
      <div className="admin-page-header">
        <div>
          <h2 className="admin-page-title" style={{ marginBottom: '0.25rem' }}>Products Management</h2>
          <p className="text-muted text-sm">Add, modify, and track your store product inventory</p>
        </div>
        <button className="btn btn-primary btn-sm" onClick={openAdd}>
          <FiPlus /> Add Product
        </button>
      </div>

      <div className="search-bar" style={{ marginBottom: '1.5rem', maxWidth: 400 }}>
        <FiSearch />
        <input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search products by title, category, or brand..."
        />
        {search && <button onClick={() => setSearch('')}><FiX /></button>}
      </div>

      <div className="card admin-table-card">
        <div style={{ overflowX: 'auto' }}>
          <table className="admin-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>Category</th>
                <th>Price</th>
                <th>Discount</th>
                <th>Stock</th>
                <th>Rating</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(p => {
                const id = p._id || p.id
                const price = Number(p.price) || 0
                const discount = Number(p.discount) || 0
                const stock = Number(p.stock) || 0

                return (
                  <tr key={id}>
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
                        <div>
                          <div className="font-semibold">{p.name}</div>
                          {p.brand && <div className="text-muted text-xs">{p.brand}</div>}
                        </div>
                      </div>
                    </td>
                    <td>{p.category}</td>
                    <td><strong>{price.toFixed(2)} ETB</strong></td>
                    <td>{discount > 0 ? <span className="badge badge-orange">{discount}% off</span> : '—'}</td>
                    <td>
                      <span className={`badge ${stock === 0 ? 'badge-red' : stock < 50 ? 'badge-orange' : 'badge-green'}`}>
                        {stock} in stock
                      </span>
                    </td>
                    <td>⭐ {p.rating || 4.5}</td>
                    <td>
                      <div className="flex gap-1">
                        <button
                          className="btn btn-ghost btn-sm"
                          onClick={() => openEdit(p)}
                          title="Edit product"
                        >
                          <FiEdit2 />
                        </button>
                        <button
                          className="btn btn-ghost btn-sm"
                          onClick={() => handleDelete(id)}
                          style={{ color: '#ef4444' }}
                          title="Delete product"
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
            No products found matching your search.
          </p>
        )}
      </div>

      {/* Modal */}
      {modalOpen && (
        <div className="modal-overlay" onClick={() => setModalOpen(false)}>
          <div className="modal-box" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{editing ? 'Edit Product' : 'Add New Product'}</h3>
              <button className="icon-btn" onClick={() => setModalOpen(false)}><FiX /></button>
            </div>
            <div className="modal-body">
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Product Name *</label>
                  <input className="form-input" value={form.name} onChange={set('name')} placeholder="e.g. Organic Bananas" required />
                </div>
                <div className="form-group">
                  <label className="form-label">Brand</label>
                  <input className="form-input" value={form.brand} onChange={set('brand')} placeholder="e.g. FarmFresh" />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Category *</label>
                <select className="form-input" value={form.category} onChange={set('category')} required>
                  <option value="">Select a category...</option>
                  {categories.map(c => (
                    <option key={c._id || c.name || c.id} value={c.name}>{c.name}</option>
                  ))}
                </select>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Price (ETB) *</label>
                  <input type="number" className="form-input" value={form.price} onChange={set('price')} step="0.01" min="0" placeholder="0.00" required />
                </div>
                <div className="form-group">
                  <label className="form-label">Discount (%)</label>
                  <input type="number" className="form-input" value={form.discount} onChange={set('discount')} min="0" max="100" />
                </div>
                <div className="form-group">
                  <label className="form-label">Stock Units</label>
                  <input type="number" className="form-input" value={form.stock} onChange={set('stock')} min="0" />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Image URL</label>
                <input className="form-input" value={form.image} onChange={set('image')} placeholder="https://images.unsplash.com/..." />
              </div>

              <div className="form-group">
                <label className="form-label">Description</label>
                <textarea className="form-input" value={form.description} onChange={set('description')} rows={3} placeholder="Provide details about the item..." />
              </div>

              <div className="flex gap-3" style={{ marginTop: '0.5rem' }}>
                <label className="flex gap-1 items-center text-sm" style={{ cursor: 'pointer' }}>
                  <input type="checkbox" checked={!!form.featured} onChange={set('featured')} />
                  Featured Product
                </label>
                <label className="flex gap-1 items-center text-sm" style={{ cursor: 'pointer' }}>
                  <input type="checkbox" checked={!!form.todaysDeal} onChange={set('todaysDeal')} />
                  Today's Deal
                </label>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-outline btn-sm" onClick={() => setModalOpen(false)}>Cancel</button>
              <button className="btn btn-primary btn-sm" onClick={handleSave}>Save Product</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
