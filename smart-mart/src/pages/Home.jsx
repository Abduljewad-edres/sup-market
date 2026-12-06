import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { motion } from 'framer-motion'
import { FiSearch, FiArrowRight, FiShoppingCart, FiTruck, FiShield, FiStar } from 'react-icons/fi'
import ProductCard from '../components/ProductCard'
import SectionHeader from '../components/SectionHeader'
import Stars from '../components/Stars'
import { getProducts, getCategories, getReviews } from '../api/api'

const fadeUp  = { hidden: { opacity: 0, y: 40 }, visible: { opacity: 1, y: 0 } }
const fadeIn  = { hidden: { opacity: 0 },         visible: { opacity: 1 } }
const slideL  = { hidden: { opacity: 0, x: -50 }, visible: { opacity: 1, x: 0 } }
const slideR  = { hidden: { opacity: 0, x: 50 },  visible: { opacity: 1, x: 0 } }

/* Supermarket SVG illustration – bold, colourful, unique */
function SupermarketIllustration() {
  return (
    <svg viewBox="0 0 520 400" xmlns="http://www.w3.org/2000/svg" className="hero-illustration" aria-label="Supermarket illustration">
      {/* Store building */}
      <rect x="30" y="120" width="460" height="240" rx="12" fill="#0f172a" opacity=".06"/>
      <rect x="40" y="128" width="440" height="228" rx="10" fill="url(#storeGrad)"/>
      {/* Roof / awning */}
      <path d="M20 128 Q260 80 500 128 L500 155 L20 155 Z" fill="#059669"/>
      <path d="M20 128 Q260 80 500 128 L500 148 L20 148 Z" fill="#10b981"/>
      {/* Stripes on awning */}
      {[60,120,180,240,300,360,420].map((x,i)=>(
        <rect key={i} x={x} y="128" width="18" height="20" fill="#047857" opacity=".5"/>
      ))}
      {/* Sign */}
      <rect x="155" y="95" width="210" height="38" rx="8" fill="#065f46"/>
      <text x="260" y="119" textAnchor="middle" fontFamily="system-ui,sans-serif" fontWeight="800" fontSize="16" fill="#34d399">SmartMart</text>
      {/* Main floor */}
      <rect x="40" y="155" width="440" height="200" rx="0" fill="#f8fafc"/>
      {/* Floor line */}
      <rect x="40" y="330" width="440" height="12" rx="4" fill="#e2e8f0"/>
      {/* --- Shelving unit left --- */}
      <rect x="60" y="175" width="110" height="145" rx="6" fill="#e2e8f0"/>
      {/* Shelf boards */}
      {[205,235,265,295].map((y,i)=>(
        <rect key={i} x="60" y={y} width="110" height="6" rx="2" fill="#cbd5e1"/>
      ))}
      {/* Products on shelves – row 1 */}
      <rect x="68" y="180" width="20" height="24" rx="3" fill="#f97316"/>
      <rect x="92" y="182" width="18" height="22" rx="3" fill="#ef4444"/>
      <rect x="114" y="179" width="22" height="25" rx="3" fill="#eab308"/>
      <rect x="140" y="183" width="16" height="21" rx="3" fill="#8b5cf6"/>
      {/* Products row 2 */}
      <rect x="68" y="210" width="18" height="24" rx="3" fill="#06b6d4"/>
      <rect x="90" y="212" width="22" height="22" rx="3" fill="#10b981"/>
      <rect x="116" y="210" width="16" height="24" rx="3" fill="#f97316"/>
      <rect x="136" y="211" width="20" height="23" rx="3" fill="#ef4444"/>
      {/* Products row 3 */}
      <rect x="66" y="240" width="24" height="24" rx="3" fill="#eab308"/>
      <rect x="94" y="241" width="18" height="23" rx="3" fill="#10b981"/>
      <rect x="116" y="240" width="20" height="24" rx="3" fill="#8b5cf6"/>
      <rect x="140" y="242" width="16" height="22" rx="3" fill="#06b6d4"/>
      {/* --- Centre produce display --- */}
      <ellipse cx="265" cy="310" rx="80" ry="14" fill="#d1fae5" opacity=".8"/>
      <rect x="210" y="220" width="110" height="90" rx="8" fill="#ecfdf5" stroke="#10b981" strokeWidth="2"/>
      {/* Produce items */}
      <circle cx="235" cy="252" r="14" fill="#22c55e"/>
      <circle cx="265" cy="248" r="16" fill="#f97316"/>
      <circle cx="296" cy="253" r="13" fill="#eab308"/>
      <circle cx="248" cy="278" r="12" fill="#ef4444"/>
      <circle cx="278" cy="275" r="14" fill="#a855f7"/>
      <circle cx="232" cy="275" r="10" fill="#06b6d4"/>
      {/* Produce stand legs */}
      <rect x="220" y="308" width="8" height="20" rx="2" fill="#94a3b8"/>
      <rect x="302" y="308" width="8" height="20" rx="2" fill="#94a3b8"/>
      {/* --- Shelving unit right --- */}
      <rect x="350" y="175" width="115" height="145" rx="6" fill="#e2e8f0"/>
      {[205,235,265,295].map((y,i)=>(
        <rect key={i} x="350" y={y} width="115" height="6" rx="2" fill="#cbd5e1"/>
      ))}
      {/* Products right shelf */}
      <rect x="358" y="180" width="18" height="24" rx="3" fill="#ef4444"/>
      <rect x="380" y="182" width="22" height="22" rx="3" fill="#10b981"/>
      <rect x="406" y="179" width="20" height="25" rx="3" fill="#f97316"/>
      <rect x="430" y="183" width="18" height="21" rx="3" fill="#06b6d4"/>
      <rect x="358" y="210" width="20" height="24" rx="3" fill="#eab308"/>
      <rect x="382" y="212" width="18" height="22" rx="3" fill="#8b5cf6"/>
      <rect x="404" y="210" width="22" height="24" rx="3" fill="#22c55e"/>
      <rect x="430" y="211" width="16" height="23" rx="3" fill="#f97316"/>
      <rect x="360" y="240" width="22" height="24" rx="3" fill="#06b6d4"/>
      <rect x="386" y="241" width="20" height="23" rx="3" fill="#ef4444"/>
      <rect x="410" y="240" width="18" height="24" rx="3" fill="#10b981"/>
      <rect x="432" y="242" width="16" height="22" rx="3" fill="#eab308"/>
      {/* Cart */}
      <g transform="translate(138, 280)">
        <rect x="0" y="10" width="55" height="35" rx="5" fill="#0f172a" opacity=".08"/>
        <rect x="2" y="8" width="53" height="34" rx="5" fill="#1e293b"/>
        <circle cx="12" cy="48" r="7" fill="#475569"/>
        <circle cx="12" cy="48" r="3" fill="#94a3b8"/>
        <circle cx="44" cy="48" r="7" fill="#475569"/>
        <circle cx="44" cy="48" r="3" fill="#94a3b8"/>
        <path d="M-14 0 L0 0 L8 34" stroke="#475569" strokeWidth="3" fill="none" strokeLinecap="round"/>
        {/* Items in cart */}
        <rect x="8" y="14" width="12" height="18" rx="2" fill="#f97316"/>
        <rect x="24" y="16" width="10" height="16" rx="2" fill="#10b981"/>
        <rect x="38" y="13" width="11" height="19" rx="2" fill="#06b6d4"/>
      </g>
      {/* Customer (simple person) */}
      <circle cx="176" cy="262" r="12" fill="#fcd34d"/>
      <rect x="165" y="274" width="22" height="38" rx="5" fill="#3b82f6"/>
      <rect x="157" y="276" width="10" height="24" rx="4" fill="#3b82f6"/>
      <rect x="187" y="276" width="10" height="24" rx="4" fill="#3b82f6"/>
      <rect x="166" y="310" width="9" height="20" rx="4" fill="#1e293b"/>
      <rect x="179" y="310" width="9" height="20" rx="4" fill="#1e293b"/>
      {/* Glow rings */}
      <circle cx="265" cy="252" r="60" fill="none" stroke="#10b981" strokeWidth="1.5" opacity=".15" strokeDasharray="8 6"/>
      {/* Defs */}
      <defs>
        <linearGradient id="storeGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#f8fafc"/>
          <stop offset="100%" stopColor="#e2e8f0"/>
        </linearGradient>
      </defs>
    </svg>
  )
}

/* Floating badge component */
function FloatBadge({ children, className }) {
  return (
    <motion.div
      className={`hero-float-badge ${className}`}
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5, delay: 0.8 }}
    >
      {children}
    </motion.div>
  )
}

export default function Home() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const [homeTrackingInput, setHomeTrackingInput] = useState('')
  const [featured, setFeatured]     = useState([])
  const [deals, setDeals]           = useState([])
  const [categories, setCategories] = useState([])
  const [reviews, setReviews]       = useState([])

  useEffect(() => {
    getProducts({ featured: 'true' }).then(p => setFeatured(p.slice(0, 4))).catch(() => {})
    getProducts({ todaysDeal: 'true' }).then(p => setDeals(p.slice(0, 4))).catch(() => {})
    getCategories().then(setCategories).catch(() => {})
    getReviews().then(r => setReviews(r.slice(0, 4))).catch(() => {})
  }, [])

  return (
    <div className="home">

      {/* ═══════════════════════════════════════
          HERO — split layout, animated SVG side
      ═══════════════════════════════════════ */}
      <section className="hero-v2">
        {/* Decorative orbs */}
        <div className="hero-orb hero-orb-1" />
        <div className="hero-orb hero-orb-2" />
        <div className="hero-orb hero-orb-3" />

        <div className="container hero-v2-inner">
          {/* Left column — text */}
          <motion.div
            className="hero-v2-text"
            initial="hidden" animate="visible"
            variants={slideL}
            transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
          >
            <motion.div
              className="hero-v2-tag"
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.1 }}
            >
              <span className="tag-dot" />
              🛒 Ethiopia's Smart Grocery Store
            </motion.div>

            <h1 className="hero-v2-title">
              <span className="title-line">Your Everyday</span>
              <span className="title-line title-accent">Supermarket,</span>
              <span className="title-line">Delivered Fast</span>
            </h1>

            <p className="hero-v2-sub">
              Shop thousands of fresh products — groceries, produce, beverages and more — at the best prices, delivered right to your door.
            </p>

            <div className="hero-v2-btns">
              <Link to="/products" className="btn btn-primary btn-lg hero-cta">
                <FiShoppingCart /> {t('hero.shopNow')}
              </Link>
              <Link to="/offers" className="btn hero-outline-btn btn-lg">
                {t('hero.viewOffers')} <FiArrowRight />
              </Link>
            </div>

            {/* Trust badges */}
            <div className="hero-trust">
              <div className="trust-item">
                <FiTruck className="trust-icon" />
                <span>Free delivery on orders over 500 ETB</span>
              </div>
              <div className="trust-divider" />
              <div className="trust-item">
                <FiShield className="trust-icon" />
                <span>Secure payment</span>
              </div>
              <div className="trust-divider" />
              <div className="trust-item">
                <FiStar className="trust-icon" />
                <span>4.8 / 5 rating</span>
              </div>
            </div>
          </motion.div>

          {/* Right column — illustration */}
          <motion.div
            className="hero-v2-visual"
            initial="hidden" animate="visible"
            variants={slideR}
            transition={{ duration: 0.7, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="hero-v2-illus-wrap">
              <div className="illus-backdrop" />
              <SupermarketIllustration />

              {/* Floating chips */}
              <FloatBadge className="badge-chip badge-chip-tl">
                <span className="chip-dot chip-green" /> 500+ Products in Stock
              </FloatBadge>
              <FloatBadge className="badge-chip badge-chip-br">
                🚚 Same-day Delivery Available
              </FloatBadge>
              <FloatBadge className="badge-chip badge-chip-tr">
                ⚡ Flash Sales Daily
              </FloatBadge>
            </div>
          </motion.div>
        </div>

        {/* Stats bar */}
        <motion.div
          className="hero-statsbar"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.5 }}
        >
          <div className="container">
            <div className="statsbar-inner">
              {[
                { value: '500+',  label: 'Products',  icon: '📦' },
                { value: '10K+',  label: 'Customers', icon: '👥' },
                { value: '4.8★',  label: 'Rating',    icon: '⭐' },
                { value: '1-Day', label: 'Delivery',  icon: '🚚' },
              ].map((s, i) => (
                <div key={i} className="statbar-item">
                  <span className="statbar-icon">{s.icon}</span>
                  <div>
                    <strong className="statbar-value">{s.value}</strong>
                    <span className="statbar-label">{s.label}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      </section>

      {/* ═══════════════════════════════════════
          MARQUEE TICKER
      ═══════════════════════════════════════ */}
      <div className="marquee-strip">
        <div className="marquee-track">
          {[
            '🥦 Fresh Organic Produce', '⚡ Flash Sales Daily', '🚚 Free Delivery 500+ ETB',
            '🛡️ Secure Checkout', '🥛 Dairy & Bakery', '🍎 Seasonal Fruits',
            '🥦 Fresh Organic Produce', '⚡ Flash Sales Daily', '🚚 Free Delivery 500+ ETB',
            '🛡️ Secure Checkout', '🥛 Dairy & Bakery', '🍎 Seasonal Fruits',
          ].map((text, i) => (
            <span key={i} className="marquee-item">{text}<span className="marquee-dot">•</span></span>
          ))}
        </div>
      </div>

      {/* ═══════════════════════════════════════
          PROMO BANNERS (redesigned)
      ═══════════════════════════════════════ */}
      <section className="section-sm">
        <div className="container grid grid-3" style={{ gap: '1.25rem' }}>
          {[
            { title: 'Fresh Produce', sub: 'Up to 30% off', className: 'promo-emerald', emoji: '🥗', to: '/categories' },
            { title: 'Flash Sales',   sub: 'Today only!',   className: 'promo-coral',   emoji: '⚡', to: '/offers' },
            { title: 'Free Delivery', sub: 'Orders over 500 ETB', className: 'promo-blue', emoji: '🚚', to: '/products' },
          ].map((b, i) => (
            <Link to={b.to} key={i} className={`promo-banner promo-banner-v2 ${b.className}`}>
              <span className="promo-emoji">{b.emoji}</span>
              <div>
                <h4>{b.title}</h4>
                <p>{b.sub}</p>
              </div>
              <FiArrowRight className="promo-arrow" />
            </Link>
          ))}
        </div>
      </section>

      {/* ═══════════════════════════════════════
          CATEGORIES
      ═══════════════════════════════════════ */}
      <section className="section">
        <div className="container">
          <SectionHeader title="Shop by Category" subtitle="Browse our wide range of categories" />
          <div className="categories-scroll">
            {categories.map(c => (
              <Link to={`/categories?cat=${encodeURIComponent(c.name)}`} key={c._id} className="category-chip">
                <span className="cat-icon" style={{ background: c.color + '20' }}>{c.icon}</span>
                <span>{c.name}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════
          FEATURED PRODUCTS
      ═══════════════════════════════════════ */}
      {featured.length > 0 && (
        <section className="section" style={{ background: 'var(--bg2)' }}>
          <div className="container">
            <div className="flex-between" style={{ marginBottom: '1.5rem' }}>
              <div>
                <h2 className="section-title">Featured Products</h2>
                <p className="section-sub">Handpicked just for you</p>
              </div>
              <Link to="/products" className="btn btn-outline btn-sm">{t('common.viewAll')}</Link>
            </div>
            <div className="grid grid-4">
              {featured.map(p => <ProductCard key={p._id} product={p} />)}
            </div>
          </div>
        </section>
      )}

      {/* ═══════════════════════════════════════
          TODAY'S DEALS
      ═══════════════════════════════════════ */}
      {deals.length > 0 && (
        <section className="section">
          <div className="container">
            <div className="flex-between" style={{ marginBottom: '1.5rem' }}>
              <div>
                <h2 className="section-title">🔥 {t('common.todaysDeal')}</h2>
                <p className="section-sub">Limited time offers</p>
              </div>
              <Link to="/offers" className="btn btn-accent btn-sm">{t('common.viewAll')}</Link>
            </div>
            <div className="grid grid-4">
              {deals.map(p => <ProductCard key={p._id} product={p} />)}
            </div>
          </div>
        </section>
      )}

      {/* ═══════════════════════════════════════
          TRACK ORDER
      ═══════════════════════════════════════ */}
      <section className="section track-section">
        <div className="track-bg-pattern" aria-hidden="true" />
        <div className="container" style={{ maxWidth: '780px', textAlign: 'center', position: 'relative', zIndex: 1 }}>
          <span className="hero-pill" style={{ marginBottom: '0.75rem' }}>📦 Live Tracking</span>
          <h2 style={{ fontSize: '2rem', fontWeight: 800, marginBottom: '0.5rem' }}>Track Order Status</h2>
          <p className="text-muted" style={{ marginBottom: '1.75rem' }}>
            Enter your unique order tracking number to check fulfillment and real-time delivery status.
          </p>
          <form
            onSubmit={(e) => {
              e.preventDefault()
              if (!homeTrackingInput.trim()) return
              navigate(`/track?number=${encodeURIComponent(homeTrackingInput.trim())}`)
            }}
            style={{
              display: 'flex',
              gap: '0.75rem',
              background: 'var(--card)',
              padding: '0.6rem 0.6rem 0.6rem 1.25rem',
              borderRadius: '99px',
              border: '1.5px solid var(--border)',
              boxShadow: 'var(--shadow-md)',
              alignItems: 'center'
            }}
          >
            <FiSearch style={{ color: 'var(--text3)', fontSize: '1.25rem', flexShrink: 0 }} />
            <input
              type="text"
              value={homeTrackingInput}
              onChange={(e) => setHomeTrackingInput(e.target.value)}
              placeholder="Enter unique tracking code (e.g. SM-12345)..."
              style={{
                flex: 1,
                border: 'none',
                background: 'transparent',
                outline: 'none',
                fontSize: '1rem',
                color: 'var(--text)'
              }}
            />
            <button type="submit" className="btn btn-primary" style={{ borderRadius: '99px', padding: '0.65rem 1.75rem' }}>
              Track Now
            </button>
          </form>
        </div>
      </section>

      {/* ═══════════════════════════════════════
          WHY CHOOSE US
      ═══════════════════════════════════════ */}
      <section className="section" style={{ background: 'var(--bg2)' }}>
        <div className="container">
          <SectionHeader title="Why Choose SmartMart?" subtitle="We make grocery shopping easy and enjoyable" />
          <div className="grid grid-4">
            {[
              { icon: '🥬', title: 'Fresh Quality',   desc: 'All products are sourced fresh daily from trusted suppliers.' },
              { icon: '🚀', title: 'Fast Delivery',   desc: 'Same-day delivery available in Addis Ababa.' },
              { icon: '💰', title: 'Best Prices',     desc: 'Competitive prices with weekly deals and discounts.' },
              { icon: '🛡️', title: 'Secure Payment', desc: 'Multiple safe payment options for your convenience.' },
            ].map((f, i) => (
              <motion.div key={i} className="feature-card card" whileHover={{ y: -4 }}>
                <span className="feature-icon">{f.icon}</span>
                <h4>{f.title}</h4>
                <p className="text-muted text-sm">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════
          REVIEWS
      ═══════════════════════════════════════ */}
      {reviews.length > 0 && (
        <section className="section">
          <div className="container">
            <SectionHeader title="What Customers Say" subtitle="Real reviews from real customers" />
            <div className="grid grid-4">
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
          </div>
        </section>
      )}
    </div>
  )
}
