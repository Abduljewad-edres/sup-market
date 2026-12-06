import { useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import SectionHeader from '../components/SectionHeader'
import ProductCard from '../components/ProductCard'
import { getCategories, getProducts } from '../api/api'

export default function Categories() {
  const [searchParams]              = useSearchParams()
  const [categories, setCategories] = useState([])
  const [products, setProducts]     = useState([])
  const [selected, setSelected]     = useState(searchParams.get('cat') || '')
  const [loading, setLoading]       = useState(true)
  const [loadingProds, setLoadingProds] = useState(false)

  useEffect(() => {
    getCategories()
      .then(setCategories)
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    if (!selected) { setProducts([]); return }
    setLoadingProds(true)
    getProducts({ category: selected })
      .then(setProducts)
      .catch(console.error)
      .finally(() => setLoadingProds(false))
  }, [selected])

  const selectedCat = categories.find(c => c.name === selected)

  return (
    <div className="categories-page section">
      <div className="container">
        <SectionHeader title="Shop by Category" subtitle="Find everything you need in one place" />

        {loading ? (
          <div className="empty-state"><span>⏳</span><p>Loading categories...</p></div>
        ) : (
          <div className="categories-grid grid grid-5">
            {categories.map(c => (
              <button
                key={c._id}
                className={`category-card card ${selected === c.name ? 'active' : ''}`}
                onClick={() => setSelected(selected === c.name ? '' : c.name)}
              >
                <span className="cat-big-icon" style={{ background: c.color + '20' }}>{c.icon}</span>
                <h4>{c.name}</h4>
                <p className="text-muted text-xs">{c.count} items</p>
              </button>
            ))}
          </div>
        )}

        {selected && (
          <div style={{ marginTop: '2.5rem' }}>
            <h3 className="section-title" style={{ marginBottom: '1.5rem' }}>
              {selectedCat?.icon} {selected}
              <span className="text-muted" style={{ fontSize: '1rem', fontWeight: 400, marginLeft: '0.5rem' }}>
                ({products.length} products)
              </span>
            </h3>
            {loadingProds ? (
              <div className="empty-state"><span>⏳</span><p>Loading products...</p></div>
            ) : products.length === 0 ? (
              <div className="empty-state"><span>📦</span><p>No products in this category yet.</p></div>
            ) : (
              <div className="grid grid-4">
                {products.map(p => <ProductCard key={p._id} product={p} />)}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
