import { useState, useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import ProductCard from '../components/ProductCard'
import SectionHeader from '../components/SectionHeader'
import { getProducts } from '../api/api'
import offersData from '../data/offers.json'

const offerTypes = {
  weekly: { label: 'Weekly Deals',    className: 'offer-chip-emerald', icon: '📅' },
  bogo:   { label: 'Buy One Get One', className: 'offer-chip-blue',    icon: '🎁' },
  flash:  { label: 'Flash Sales',     className: 'offer-chip-coral',   icon: '⚡' },
}

export default function Offers() {
  const { t } = useTranslation()
  const [products, setProducts] = useState([])
  const [loading, setLoading]   = useState(true)

  useEffect(() => {
    getProducts()
      .then(setProducts)
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  // Match offers by product name (since JSON uses old numeric ids)
  // We'll use todaysDeal products and discount products from the API
  const dealProducts = products.filter(p => p.todaysDeal || p.discount > 0)

  return (
    <div className="offers-page section">
      <div className="container">
        <SectionHeader title="🎉 Special Offers & Flash Deals" subtitle="Grab the freshest deals and discounts before they expire" />

        {/* Offer type badges */}
        <div className="offer-types-row">
          {Object.entries(offerTypes).map(([key, val]) => (
            <div key={key} className={`offer-type-chip ${val.className}`}>
              <span>{val.icon}</span> {val.label}
            </div>
          ))}
        </div>

        {/* Today's Deals from API */}
        {!loading && dealProducts.length > 0 && (
          <div className="offer-section" style={{ marginTop: '2.5rem' }}>
            <h3 className="section-title" style={{ marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              ⚡ Active Flash Deals
            </h3>
            <div className="grid grid-4">
              {dealProducts.map(p => (
                <div key={p._id} className="offer-card-wrap">
                  <div className="offer-badge-banner">
                    ⚡ {p.discount > 0 ? `${p.discount}% OFF` : "TODAY'S DEAL"}
                  </div>
                  <ProductCard product={p} />
                </div>
              ))}
            </div>
          </div>
        )}

        {loading && (
          <div className="empty-state" style={{ marginTop: '3rem' }}>
            <span>⏳</span><p>Loading offers...</p>
          </div>
        )}
      </div>
    </div>
  )
}
