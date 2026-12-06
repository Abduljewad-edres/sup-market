import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { FiFacebook, FiInstagram, FiTwitter, FiSend } from 'react-icons/fi'
import toast from 'react-hot-toast'
import { useApp } from '../context/AppContext'

export default function Footer() {
  const { t } = useTranslation()
  const { settings = {} } = useApp()
  const [email, setEmail] = useState('')

  const handleSubscribe = (e) => {
    e.preventDefault()
    if (!email) return
    toast.success('Subscribed successfully!')
    setEmail('')
  }

  const quickLinks = [
    { to: '/', label: t('nav.home') },
    { to: '/products', label: t('nav.products') },
    { to: '/offers', label: t('nav.offers') },
    { to: '/track', label: 'Track Order' },
    { to: '/about', label: t('nav.about') },
    { to: '/faq', label: t('nav.faq') },
    { to: '/contact', label: t('nav.contact') },
  ]

  const storeName = settings?.storeName || 'SmartMart'
  const tagline = settings?.tagline || 'Fresh. Fast. Affordable.'
  const phone = settings?.phone || '+251 996 355 393'
  const emailAddr = settings?.email || 'admin@smartmart.com'
  const address = settings?.address || 'merkato, jimma, Ethiopia'
  const workingHours = settings?.workingHours || 'Mon-Sun: 7:00 AM – 10:00 PM'
  const socials = settings?.socialMedia || {}

  return (
    <footer className="footer">
      <div className="container footer-grid">
        {/* Brand */}
        <div className="footer-brand">
          <Link to="/" className="footer-logo">🛒 {storeName}</Link>
          <p className="footer-tagline">{tagline}</p>
          <div className="footer-socials">
            {socials.facebook && (
              <a href={socials.facebook} target="_blank" rel="noreferrer" aria-label="Facebook"><FiFacebook /></a>
            )}
            {socials.instagram && (
              <a href={socials.instagram} target="_blank" rel="noreferrer" aria-label="Instagram"><FiInstagram /></a>
            )}
            {socials.twitter && (
              <a href={socials.twitter} target="_blank" rel="noreferrer" aria-label="Twitter"><FiTwitter /></a>
            )}
            {socials.telegram && (
              <a href={socials.telegram} target="_blank" rel="noreferrer" aria-label="Telegram"><FiSend /></a>
            )}
          </div>
        </div>

        {/* Quick Links */}
        <div className="footer-col">
          <h4>{t('footer.quickLinks')}</h4>
          <ul>
            {quickLinks.map(l => <li key={l.to}><Link to={l.to}>{l.label}</Link></li>)}
          </ul>
        </div>

        {/* Contact */}
        <div className="footer-col">
          <h4>{t('footer.contact')}</h4>
          <ul className="footer-contact-list">
            <li>📞 {phone}</li>
            <li>✉️ {emailAddr}</li>
            <li>📍 {address}</li>
            <li>🕐 {workingHours}</li>
          </ul>
        </div>

        {/* Newsletter */}
        <div className="footer-col">
          <h4>{t('footer.newsletter')}</h4>
          <p className="text-sm">{t('footer.newsletterText')}</p>
          <form onSubmit={handleSubscribe} className="newsletter-form">
            <input
              type="email" value={email} onChange={e => setEmail(e.target.value)}
              placeholder={t('footer.emailPlaceholder')} required
            />
            <button type="submit" className="btn btn-primary btn-sm">{t('footer.subscribe')}</button>
          </form>
        </div>
      </div>

      <div className="footer-bottom">
        <p>© {new Date().getFullYear()} {storeName}. {t('footer.rights')}</p>
      </div>
    </footer>
  )
}
