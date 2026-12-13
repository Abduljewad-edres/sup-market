import { useState, useEffect } from 'react'
import Stars from '../components/Stars'
import SectionHeader from '../components/SectionHeader'
import { getReviews, submitReview } from '../api/api'
import toast from 'react-hot-toast'

export default function Reviews() {
  const [reviews, setReviews]   = useState([])
  const [loading, setLoading]   = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [form, setForm] = useState({ name: '', rating: 5, comment: '' })
  const [showForm, setShowForm] = useState(false)

  useEffect(() => {
    getReviews()
      .then(setReviews)
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.name.trim() || !form.comment.trim()) {
      toast.error('Please fill in all fields')
      return
    }
    setSubmitting(true)
    try {
      const saved = await submitReview(form)
      setReviews(prev => [saved, ...prev])
      setForm({ name: '', rating: 5, comment: '' })
      setShowForm(false)
      toast.success('Review submitted! Thank you 🎉')
    } catch (err) {
      toast.error(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="section">
      <div className="container">
        <div className="section-heading-row" style={{ marginBottom: '2rem' }}>
          <SectionHeader title="Customer Reviews" subtitle="See what our customers think about SmartMart" center={false} />
          <button className="btn btn-primary btn-sm" onClick={() => setShowForm(f => !f)}>
            {showForm ? 'Cancel' : '✍️ Write a Review'}
          </button>
        </div>

        {/* Submit Form */}
        {showForm && (
          <form onSubmit={handleSubmit} className="card" style={{ padding: '1.5rem', marginBottom: '2rem' }}>
            <h3 style={{ marginBottom: '1rem' }}>Leave a Review</h3>
            <div className="form-group">
              <label className="form-label">Your Name *</label>
              <input className="form-input" value={form.name}
                onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                placeholder="e.g. Sarah M." />
            </div>
            <div className="form-group">
              <label className="form-label">Rating *</label>
              <div className="flex gap-2" style={{ marginTop: '0.25rem' }}>
                {[1, 2, 3, 4, 5].map(n => (
                  <button key={n} type="button"
                    onClick={() => setForm(f => ({ ...f, rating: n }))}
                    style={{
                      fontSize: '1.5rem', background: 'none', border: 'none',
                      cursor: 'pointer', opacity: n <= form.rating ? 1 : 0.3,
                      transition: 'opacity 0.2s'
                    }}>⭐</button>
                ))}
                <span className="text-muted text-sm" style={{ alignSelf: 'center' }}>{form.rating}/5</span>
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Comment *</label>
              <textarea className="form-input" value={form.comment}
                onChange={e => setForm(f => ({ ...f, comment: e.target.value }))}
                rows={3} placeholder="Share your experience..." />
            </div>
            <button type="submit" className="btn btn-primary btn-sm" disabled={submitting}>
              {submitting ? 'Submitting...' : 'Submit Review'}
            </button>
          </form>
        )}

        {/* Reviews Grid */}
        {loading ? (
          <div className="empty-state"><span>⏳</span><p>Loading reviews...</p></div>
        ) : reviews.length === 0 ? (
          <div className="empty-state"><span>💬</span><p>No reviews yet. Be the first!</p></div>
        ) : (
          <div className="grid grid-3" style={{ gap: '1.25rem' }}>
            {reviews.map(r => (
              <div key={r._id} className="review-card card">
                <Stars rating={r.rating} />
                <p className="review-comment">"{r.comment}"</p>
                <div className="review-author">
                  <div style={{
                    width: 40, height: 40, borderRadius: '50%',
                    background: 'var(--primary)', color: '#fff',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontWeight: 700, fontSize: '1rem', flexShrink: 0
                  }}>
                    {r.name.charAt(0)}
                  </div>
                  <div>
                    <strong>{r.name}</strong>
                    <span className="text-muted text-xs">{new Date(r.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
