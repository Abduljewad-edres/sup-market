import { Link } from 'react-router-dom'
import { FiHeart } from 'react-icons/fi'
import ProductCard from '../components/ProductCard'
import SectionHeader from '../components/SectionHeader'
import { useApp } from '../context/AppContext'

export default function Wishlist() {
  const { wishlist } = useApp()

  return (
    <div className="section">
      <div className="container">
        <SectionHeader title="❤️ My Wishlist" subtitle={`${wishlist.length} saved item${wishlist.length !== 1 ? 's' : ''}`} />

        {wishlist.length === 0 ? (
          <div className="empty-state" style={{ minHeight: '40vh' }}>
            <FiHeart size={64} style={{ color: 'var(--text3)', marginBottom: '1rem' }} />
            <h3>Your wishlist is empty</h3>
            <p className="text-muted" style={{ margin: '0.5rem 0 1.5rem' }}>Save products you love by clicking the heart icon.</p>
            <Link to="/products" className="btn btn-primary btn-lg">Browse Products</Link>
          </div>
        ) : (
          <div className="grid grid-4">
            {wishlist.map(p => <ProductCard key={p.id} product={p} />)}
          </div>
        )}
      </div>
    </div>
  )
}
