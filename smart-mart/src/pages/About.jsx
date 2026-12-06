import { motion } from 'framer-motion'
import SectionHeader from '../components/SectionHeader'
import settings from '../data/settings.json'

const team = [
  { name: 'Abebe Girma', role: 'CEO & Founder', photo: 'https://i.pravatar.cc/120?img=11' },
  { name: 'Tigist Haile', role: 'Head of Operations', photo: 'https://i.pravatar.cc/120?img=16' },
  { name: 'Yonas Bekele', role: 'Logistics Manager', photo: 'https://i.pravatar.cc/120?img=12' },
  { name: 'Selamawit D.', role: 'Customer Relations', photo: 'https://i.pravatar.cc/120?img=17' },
]

const values = [
  { icon: '🌿', title: 'Freshness', desc: 'We source the freshest products daily from trusted local farms.' },
  { icon: '🤝', title: 'Trust', desc: 'Honest pricing and transparent service — no hidden fees.' },
  { icon: '♻️', title: 'Sustainability', desc: 'Eco-friendly packaging and reducing food waste every day.' },
  { icon: '❤️', title: 'Community', desc: 'Supporting local farmers and giving back to the community.' },
]

const fade = { hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } }

export default function About() {
  return (
    <div className="about-page">
      {/* Hero Banner */}
      <section className="about-hero">
        <div className="container text-center">
          <motion.div initial="hidden" animate="visible" variants={fade} transition={{ duration: 0.6 }}>
            <span className="hero-pill">🛒 Our Story</span>
            <h1 style={{ margin: '1rem 0' }}>About SmartMart</h1>
            <p className="text-muted" style={{ maxWidth: 600, margin: '0 auto' }}>
              Ethiopia's favourite online supermarket — delivering fresh, quality groceries since 2020.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="section">
        <div className="container grid grid-2" style={{ gap: '3rem', alignItems: 'center' }}>
          <motion.div initial="hidden" whileInView="visible" variants={fade} viewport={{ once: true }}>
            <img
              src="https://images.unsplash.com/photo-1542838132-92c53300491e?w=600"
              alt="SmartMart store" style={{ borderRadius: 'var(--radius-lg)', width: '100%' }}
            />
          </motion.div>
          <motion.div initial="hidden" whileInView="visible" variants={fade} viewport={{ once: true }} transition={{ delay: 0.2 }}>
            <h2 style={{ marginBottom: '1rem' }}>Our Mission</h2>
            <p className="text-muted" style={{ marginBottom: '1.5rem' }}>
              To make fresh, quality groceries accessible and affordable for every Ethiopian family
              through a seamless online shopping experience.
            </p>
            <h2 style={{ marginBottom: '1rem' }}>Our Vision</h2>
            <p className="text-muted">
              To become the most trusted and beloved supermarket platform in East Africa, connecting
              consumers with the best local and international products.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Core Values */}
      <section className="section" style={{ background: 'var(--bg2)' }}>
        <div className="container">
          <SectionHeader title="Our Core Values" subtitle="The principles that guide everything we do" />
          <div className="grid grid-4">
            {values.map((v, i) => (
              <motion.div key={i} className="card feature-card" whileHover={{ y: -4 }}
                initial="hidden" whileInView="visible" variants={fade} viewport={{ once: true }} transition={{ delay: i * 0.1 }}>
                <span className="feature-icon">{v.icon}</span>
                <h4>{v.title}</h4>
                <p className="text-muted text-sm">{v.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Branches */}
      <section className="section">
        <div className="container">
          <SectionHeader title="Our Branches" subtitle="Find us near you" />
          <div className="grid grid-3">
            {settings.branches.map((b, i) => (
              <div key={i} className="card" style={{ padding: '1.5rem' }}>
                <div style={{ fontSize: '2rem', marginBottom: '0.75rem' }}>📍</div>
                <h4>{b.name}</h4>
                <p className="text-muted text-sm" style={{ marginTop: '0.25rem' }}>{b.address}</p>
                <p className="text-sm" style={{ marginTop: '0.5rem' }}>📞 {b.phone}</p>
                <p className="text-sm text-muted">🕐 {settings.workingHours}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Team */}
      <section className="section" style={{ background: 'var(--bg2)' }}>
        <div className="container">
          <SectionHeader title="Meet the Team" subtitle="The people behind SmartMart" />
          <div className="grid grid-4">
            {team.map((m, i) => (
              <motion.div key={i} className="card team-card" whileHover={{ y: -4 }}
                initial="hidden" whileInView="visible" variants={fade} viewport={{ once: true }} transition={{ delay: i * 0.1 }}>
                <img src={m.photo} alt={m.name} className="team-photo" />
                <h4>{m.name}</h4>
                <span className="text-muted text-sm">{m.role}</span>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}
