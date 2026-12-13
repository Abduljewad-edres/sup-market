import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'

export default function NotFound() {
  return (
    <div className="section">
      <div className="container flex-center" style={{ flexDirection: 'column', minHeight: '60vh', gap: '1rem' }}>
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.4 }}
          style={{ fontSize: '6rem', lineHeight: 1 }}
        >
          🛒❌
        </motion.div>
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2 }}
          style={{ textAlign: 'center' }}
        >
          <h1 style={{ marginBottom: '0.5rem' }}>404 — Page Not Found</h1>
          <p className="text-muted" style={{ marginBottom: '2rem' }}>
            Oops! The page you're looking for doesn't exist.
          </p>
          <div className="flex gap-2 flex-wrap" style={{ justifyContent: 'center' }}>
            <Link to="/" className="btn btn-primary btn-lg">Go to Home</Link>
            <Link to="/products" className="btn btn-outline btn-lg">Browse Products</Link>
          </div>
        </motion.div>
      </div>
    </div>
  )
}
