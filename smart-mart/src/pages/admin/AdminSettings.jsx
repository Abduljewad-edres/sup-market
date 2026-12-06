import { useState, useEffect } from 'react'
import toast from 'react-hot-toast'
import { useApp } from '../../context/AppContext'
import { getSettings, updateSettings } from '../../api/api'

export default function AdminSettings() {
  const { darkMode, setDarkMode } = useApp()
  const [form, setForm]   = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving]   = useState(false)

  const token = localStorage.getItem('sm-admin-token')

  useEffect(() => {
    getSettings()
      .then(data => setForm(data))
      .catch(err => toast.error(err.message))
      .finally(() => setLoading(false))
  }, [])

  const set = (f) => (e) => setForm(prev => ({ ...prev, [f]: e.target.value }))

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      await updateSettings(form, token)
      toast.success('Settings saved!')
    } catch (err) {
      toast.error(err.message)
    } finally {
      setSaving(false)
    }
  }

  if (loading || !form) return <div className="text-muted" style={{ padding: '2rem' }}>Loading settings...</div>

  return (
    <div>
      <h2 className="admin-page-title">Settings</h2>

      <div className="grid grid-2" style={{ gap: '1.5rem', alignItems: 'start' }}>
        {/* Store Info */}
        <form onSubmit={handleSave} className="card" style={{ padding: '1.5rem' }}>
          <h3 style={{ marginBottom: '1.5rem' }}>Store Information</h3>
          <div className="form-group"><label className="form-label">Store Name</label><input className="form-input" value={form.storeName || ''} onChange={set('storeName')} /></div>
          <div className="form-group"><label className="form-label">Tagline</label><input className="form-input" value={form.tagline || ''} onChange={set('tagline')} /></div>
          <div className="form-group"><label className="form-label">Phone</label><input className="form-input" value={form.phone || ''} onChange={set('phone')} /></div>
          <div className="form-group"><label className="form-label">Email</label><input className="form-input" value={form.email || ''} onChange={set('email')} /></div>
          <div className="form-group"><label className="form-label">Address</label><input className="form-input" value={form.address || ''} onChange={set('address')} /></div>
          <div className="form-group"><label className="form-label">Working Hours</label><input className="form-input" value={form.workingHours || ''} onChange={set('workingHours')} /></div>
          <button type="submit" className="btn btn-primary btn-sm" style={{ marginTop: '0.5rem' }} disabled={saving}>
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </form>

        {/* Theme & Social */}
        <div className="card" style={{ padding: '1.5rem' }}>
          <h3 style={{ marginBottom: '1.5rem' }}>Appearance</h3>
          <div className="form-group">
            <label className="form-label">Theme</label>
            <div className="flex gap-2">
              <button className={`btn ${!darkMode ? 'btn-primary' : 'btn-outline'} btn-sm`} onClick={() => setDarkMode(false)}>☀️ Light</button>
              <button className={`btn ${darkMode ? 'btn-primary' : 'btn-outline'} btn-sm`} onClick={() => setDarkMode(true)}>🌙 Dark</button>
            </div>
          </div>

          <div className="form-group" style={{ marginTop: '1.5rem' }}>
            <label className="form-label">Social Media Links</label>
            {Object.keys(form.socialMedia || {}).map(key => (
              <div key={key} className="form-group">
                <label className="form-label text-xs" style={{ textTransform: 'capitalize' }}>{key}</label>
                <input className="form-input" value={(form.socialMedia || {})[key] || ''}
                  onChange={e => setForm(prev => ({
                    ...prev,
                    socialMedia: { ...prev.socialMedia, [key]: e.target.value }
                  }))} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
