import { useState, useEffect } from 'react'
import { FiPlus, FiEdit2, FiTrash2, FiX, FiTag } from 'react-icons/fi'
import toast from 'react-hot-toast'
import { getCategories, createCategory, updateCategory, deleteCategory } from '../../api/api'

const EMPTY = { name: '', icon: '🏷️', color: '#16a34a', count: 0 }

export default function AdminCategories() {
  const [cats, setCats]       = useState([])
  const [modal, setModal]     = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm]       = useState(EMPTY)
  const [loading, setLoading] = useState(true)

  const token = localStorage.getItem('sm-admin-token')

  useEffect(() => {
    getCategories()
      .then(data => setCats(Array.isArray(data) ? data : []))
      .catch(err => toast.error(err.message))
      .finally(() => setLoading(false))
  }, [])

  const openAdd = () => {
    setEditing(null)
    setForm(EMPTY)
    setModal(true)
  }

  const openEdit = (c) => {
    setEditing(c._id || c.id || c.name)
    setForm({ ...c })
    setModal(true)
  }

  const handleSave = async () => {
    if (!form.name.trim()) {
      toast.error('Category name is required')
      return
    }

    try {
      const payload = {
        ...form,
        count: parseInt(form.count) || 0
      }

      if (editing) {
        const updated = await updateCategory(editing, payload, token)
        setCats(prev => prev.map(c => (c._id === editing || c.id === editing || c.name === editing) ? { ...c, ...payload, ...updated } : c))
        toast.success('Category updated successfully')
      } else {
        const created = await createCategory(payload, token)
        setCats(prev => [...prev, created])
        toast.success('Category added successfully')
      }
      setModal(false)
    } catch (err) {
      toast.error(err.message)
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this category?')) return
    try {
      await deleteCategory(id, token)
      setCats(prev => prev.filter(c => c._id !== id && c.id !== id && c.name !== id))
      toast.success('Category deleted')
    } catch (err) {
      toast.error(err.message)
    }
  }

  const set = (f) => (e) => setForm(prev => ({ ...prev, [f]: e.target.value }))

  if (loading) return <div className="text-muted" style={{ padding: '2rem' }}>Loading categories...</div>

  return (
    <div>
      <div className="admin-page-header">
        <div>
          <h2 className="admin-page-title" style={{ marginBottom: '0.25rem' }}>Categories Management</h2>
          <p className="text-muted text-sm">Organize products into store department classifications</p>
        </div>
        <button className="btn btn-primary btn-sm" onClick={openAdd}>
          <FiPlus /> Add Category
        </button>
      </div>

      <div className="grid grid-3" style={{ gap: '1.25rem' }}>
        {cats.map(c => {
          const id = c._id || c.id || c.name
          const icon = c.icon || '🏷️'
          const color = c.color || '#16a34a'
          const count = Number(c.count) || 0

          return (
            <div key={id} className="card" style={{ padding: '1.25rem' }}>
              <div className="flex-between">
                <div className="flex gap-2 items-center">
                  <span style={{ fontSize: '1.75rem', background: color + '20', padding: '0.5rem', borderRadius: 10 }}>
                    {icon}
                  </span>
                  <div>
                    <h4 style={{ marginBottom: 2, fontWeight: 700 }}>{c.name}</h4>
                    <p className="text-muted text-xs">{count} item{count !== 1 ? 's' : ''}</p>
                  </div>
                </div>
                <div className="flex gap-1">
                  <button
                    className="btn btn-ghost btn-sm"
                    onClick={() => openEdit(c)}
                    title="Edit category"
                  >
                    <FiEdit2 />
                  </button>
                  <button
                    className="btn btn-ghost btn-sm"
                    onClick={() => handleDelete(id)}
                    style={{ color: '#ef4444' }}
                    title="Delete category"
                  >
                    <FiTrash2 />
                  </button>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {cats.length === 0 && (
        <div className="card" style={{ padding: '3rem', textAlign: 'center' }}>
          <p className="text-muted">No categories created yet.</p>
        </div>
      )}

      {modal && (
        <div className="modal-overlay" onClick={() => setModal(false)}>
          <div className="modal-box" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{editing ? 'Edit Category' : 'Add New Category'}</h3>
              <button className="icon-btn" onClick={() => setModal(false)}><FiX /></button>
            </div>
            <div className="modal-body">
              <div className="form-group">
                <label className="form-label">Category Name *</label>
                <input
                  className="form-input"
                  value={form.name}
                  onChange={set('name')}
                  placeholder="e.g. Dairy & Eggs"
                  required
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Icon (Emoji)</label>
                  <input
                    className="form-input"
                    value={form.icon}
                    onChange={set('icon')}
                    placeholder="🥦"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Brand Color</label>
                  <input
                    type="color"
                    className="form-input"
                    value={form.color}
                    onChange={set('color')}
                    style={{ height: 42, padding: 2, cursor: 'pointer' }}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Item Count</label>
                  <input
                    type="number"
                    className="form-input"
                    value={form.count}
                    onChange={set('count')}
                    min="0"
                  />
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-outline btn-sm" onClick={() => setModal(false)}>Cancel</button>
              <button className="btn btn-primary btn-sm" onClick={handleSave}>Save Category</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
