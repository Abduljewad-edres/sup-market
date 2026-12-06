import { useState, useMemo, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { FiSearch, FiFilter, FiX } from 'react-icons/fi'
import ProductCard from '../components/ProductCard'
import SectionHeader from '../components/SectionHeader'
import { getProducts, getCategories } from '../api/api'

export default function Products() {
  const { t } = useTranslation()
  const [searchParams] = useSearchParams()
  const [products, setProducts]     = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading]       = useState(true)
  const [search, setSearch]         = useState(searchParams.get('search') || '')
  const [selectedCat, setSelectedCat] = useState(searchParams.get('cat') || '')
  const [sortBy, setSortBy]         = useState('default')
  const [showFilter, setShowFilter] = useState(false)
  const [maxPriceLimit, setMaxPriceLimit] = useState(100)
  const [priceRange, setPriceRange] = useState([0, 1000])

  useEffect(() => {
    Promise.all([getProducts(), getCategories()])
      .then(([prods, cats]) => {
        const prodList = Array.isArray(prods) ? prods : []
        setProducts(prodList)
        setCategories(Array.isArray(cats) ? cats : [])
        const highestPrice = prodList.reduce((max, p) => Math.max(max, Number(p.price) || 0), 0)
        const ceiling = Math.ceil(Math.max(highestPrice, 100))
        setMaxPriceLimit(ceiling)
        setPriceRange([0, ceiling])
      })
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    const s = searchParams.get('search')
    const c = searchParams.get('cat')
    if (s) setSearch(s)
    if (c) setSelectedCat(c)
  }, [searchParams])

  const filtered = useMemo(() => {
    let list = [...products]
    if (search) {
      const q = search.toLowerCase()
      list = list.filter(p =>
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        (p.brand || '').toLowerCase().includes(q)
      )
    }
    if (selectedCat) list = list.filter(p => p.category === selectedCat)
    list = list.filter(p => (Number(p.price) || 0) >= priceRange[0] && (Number(p.price) || 0) <= priceRange[1])
    if (sortBy === 'price-asc')  list.sort((a, b) => (Number(a.price) || 0) - (Number(b.price) || 0))
    if (sortBy === 'price-desc') list.sort((a, b) => (Number(b.price) || 0) - (Number(a.price) || 0))
    if (sortBy === 'rating')     list.sort((a, b) => (Number(b.rating) || 0) - (Number(a.rating) || 0))
    if (sortBy === 'discount')   list.sort((a, b) => (Number(b.discount) || 0) - (Number(a.discount) || 0))
    return list
  }, [products, search, selectedCat, sortBy, priceRange])

  return (
    <div className="products-page">
      <div className="container">
        <SectionHeader
          title={t('nav.products')}
          subtitle={loading ? 'Loading...' : `${filtered.length} products found`}
        />

        {/* Toolbar */}
        <div className="products-toolbar">
          <div className="search-bar">
            <FiSearch />
            <input
              value={search} onChange={e => setSearch(e.target.value)}
              placeholder={`${t('common.search')} products...`}
            />
            {search && <button onClick={() => setSearch('')}><FiX /></button>}
          </div>

          <div className="toolbar-right">
            <button className="btn btn-ghost btn-sm" onClick={() => setShowFilter(f => !f)}>
              <FiFilter /> Filter
            </button>
            <select value={sortBy} onChange={e => setSortBy(e.target.value)} className="sort-select">
              <option value="default">Default</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="rating">Top Rated</option>
              <option value="discount">Best Discount</option>
            </select>
          </div>
        </div>

        <div className="products-layout">
          {/* Sidebar Filter */}
          <aside className={`filter-sidebar ${showFilter ? 'open' : ''}`}>
            <div className="filter-section">
              <h4>Category</h4>
              <button className={`filter-cat ${!selectedCat ? 'active' : ''}`} onClick={() => setSelectedCat('')}>
                All Categories
              </button>
              {categories.map(c => (
                <button key={c._id} className={`filter-cat ${selectedCat === c.name ? 'active' : ''}`}
                  onClick={() => setSelectedCat(c.name)}>
                  {c.icon} {c.name}
                </button>
              ))}
            </div>
            <div className="filter-section">
              <h4>Max Price: {priceRange[1]} ETB</h4>
              <input type="range" min="0" max={maxPriceLimit} step="1" value={priceRange[1]}
                onChange={e => setPriceRange([0, Number(e.target.value)])} className="price-range" />
            </div>
            <button className="btn btn-ghost btn-sm btn-full" onClick={() => { setSelectedCat(''); setSearch(''); setPriceRange([0, maxPriceLimit]); }}>
              Clear Filters
            </button>
          </aside>

          {/* Grid */}
          <div className="products-grid-wrap">
            {loading ? (
              <div className="empty-state"><span>⏳</span><p>Loading products...</p></div>
            ) : filtered.length === 0 ? (
              <div className="empty-state"><span>🔍</span><p>{t('common.noResults')}</p></div>
            ) : (
              <div className="grid grid-3">
                {filtered.map(p => <ProductCard key={p._id || p.id} product={p} />)}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
