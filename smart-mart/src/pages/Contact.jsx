import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import toast from 'react-hot-toast'
import { FiPhone, FiMail, FiMapPin, FiClock, FiSend } from 'react-icons/fi'
import { FiFacebook, FiInstagram, FiTwitter } from 'react-icons/fi'
import SectionHeader from '../components/SectionHeader'
import { useApp } from '../context/AppContext'

export default function Contact() {
  const { t } = useTranslation()
  const { settings = {} } = useApp()
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' })
  const [errors, setErrors] = useState({})

  const set = (f) => (e) => {
    setForm(prev => ({ ...prev, [f]: e.target.value }))
    if (errors[f]) setErrors(err => ({ ...err, [f]: '' }))
  }

  const validate = () => {
    const e = {}
    if (!form.name.trim()) e.name = 'Required'
    if (!form.email.trim()) e.email = 'Required'
    if (!form.message.trim()) e.message = 'Required'
    return e
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    const errs = validate()
    if (Object.keys(errs).length) { setErrors(errs); return }
    toast.success('Message sent! We\'ll get back to you soon.')
    setForm({ name: '', email: '', subject: '', message: '' })
  }

  return (
    <div className="contact-page">
      <section className="about-hero">
        <div className="container text-center">
          <span className="hero-pill">📬 Get in Touch</span>
          <h1 style={{ margin: '1rem 0' }}>Contact Us</h1>
          <p className="text-muted">We'd love to hear from you. Send us a message and we'll respond as soon as possible.</p>
        </div>
      </section>

      <section className="section">
        <div className="container contact-layout">
          {/* Info Side */}
          <div>
            <h3 style={{ marginBottom: '1.5rem' }}>Get in Touch</h3>
            <div className="contact-info-list">
              <div className="contact-info-item">
                <span className="contact-icon"><FiPhone /></span>
                <div>
                  <strong>Phone</strong>
                  <p className="text-muted text-sm">{settings.phone}</p>
                </div>
              </div>
              <div className="contact-info-item">
                <span className="contact-icon"><FiMail /></span>
                <div>
                  <strong>Email</strong>
                  <p className="text-muted text-sm">{settings.email}</p>
                </div>
              </div>
              <div className="contact-info-item">
                <span className="contact-icon"><FiMapPin /></span>
                <div>
                  <strong>Address</strong>
                  <p className="text-muted text-sm">{settings.address}</p>
                </div>
              </div>
              <div className="contact-info-item">
                <span className="contact-icon"><FiClock /></span>
                <div>
                  <strong>Working Hours</strong>
                  <p className="text-muted text-sm">{settings.workingHours}</p>
                </div>
              </div>
            </div>

            <div style={{ marginTop: '2rem' }}>
              <p className="font-semibold" style={{ marginBottom: '0.75rem' }}>Follow Us</p>
              <div className="flex gap-2">
                {settings?.socialMedia?.facebook && <a href={settings.socialMedia.facebook} target="_blank" rel="noreferrer" className="social-btn"><FiFacebook /></a>}
                {settings?.socialMedia?.instagram && <a href={settings.socialMedia.instagram} target="_blank" rel="noreferrer" className="social-btn"><FiInstagram /></a>}
                {settings?.socialMedia?.twitter && <a href={settings.socialMedia.twitter} target="_blank" rel="noreferrer" className="social-btn"><FiTwitter /></a>}
              </div>
            </div>

            {/* Google Map Placeholder */}
            <div className="map-placeholder">
              <span>🗺️</span>
              <p className="text-muted text-sm">merkato, jimma, Ethiopia</p>
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="card contact-form" style={{ padding: '2rem' }}>
            <h3 style={{ marginBottom: '1.5rem' }}>Send a Message</h3>

            <div className="form-group">
              <label className="form-label">Name *</label>
              <input className={`form-input ${errors.name ? 'input-error' : ''}`} value={form.name} onChange={set('name')} placeholder="Your name" />
              {errors.name && <span className="error-msg">{errors.name}</span>}
            </div>

            <div className="form-group">
              <label className="form-label">Email *</label>
              <input type="email" className={`form-input ${errors.email ? 'input-error' : ''}`} value={form.email} onChange={set('email')} placeholder="your@email.com" />
              {errors.email && <span className="error-msg">{errors.email}</span>}
            </div>

            <div className="form-group">
              <label className="form-label">Subject</label>
              <input className="form-input" value={form.subject} onChange={set('subject')} placeholder="How can we help?" />
            </div>

            <div className="form-group">
              <label className="form-label">Message *</label>
              <textarea className={`form-input ${errors.message ? 'input-error' : ''}`} value={form.message} onChange={set('message')} rows={5} placeholder="Write your message..." />
              {errors.message && <span className="error-msg">{errors.message}</span>}
            </div>

            <button type="submit" className="btn btn-primary btn-full" style={{ marginTop: '0.5rem' }}>
              <FiSend /> Send Message
            </button>
          </form>
        </div>
      </section>
    </div>
  )
}
