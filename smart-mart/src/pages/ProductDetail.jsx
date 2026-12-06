import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { FiShoppingCart, FiHeart, FiMinus, FiPlus, FiArrowLeft } from 'react-icons/fi'
import Stars from '../components/Stars'
import ProductCard from '../components/ProductCard'
import { useApp } from '../context/AppContext'
import { getProduct, getProducts } from '../api/api'

export default function ProductDetail() {
  const { id } = useParams()
  const { t } = useTranslation()
  const { addToCart, toggleWishlist, isWishlisted } = useApp()
  const [qty, setQty]           = useState(1)
  const [activeImg, setActiveImg] = useState(0)
  const [product, setProduct]   = useState(null)
  const [related, setRelated]   = useState([])
  const [loading, setLoading]   = useState(true)
  const [notFound, setNotFound] = useState(false)

  useEffect(() => {
    setLoading(true)
    setActiveImg(0)
    setQty(1)
    getProduct(id)
      .then(prod => {
        setProduct(prod)
        // Fetch related products in same category
        return getProducts({ category: prod.category })
      })
      .then(all => setRelated(all.filter(p => p._id !== id).slice(0, 4)))
      .catch(() => setNotFound(true))
      .finally(() => setLoading(false))
  }, [id])

  if (loading) return (
    <div className="container section">
      <p className="text-muted">Loading product...</p>
    </div>
  )

  if (notFound || !product) return (
    <div className="container section">
      <p>Product not found.</p>
      <Link to="/products" className="btn btn-primary">Back to Products</Link>
    </div>
  )

  const discountedPrice = product.discount
    ? (product.price * (1 - product.discount / 100)).toFixed(2)
    : null

  return (
    <div className="product-detail section">
      <div className="container">
        <Link to="/products" className="btn btn-ghost btn-sm" style={{ marginBottom: '1.5rem' }}>
          <FiArrowLeft /> Back to Products
        </Link>

        <div className="detail-layout">
          {/* Images */}
          <div className="detail-images">
            <img src={(product.images || [])[activeImg] || product.image} alt={product.name} className="detail-main-img" />
            {(product.images || []).length > 1 && (
              <div className="detail-thumbs">
                {product.images.map((img, i) => (
                  <img key={i} src={img} alt="" onClick={() => setActiveImg(i)}
                    className={`thumb ${activeImg === i ? 'active' : ''}`} />
                ))}
              </div>
            )}
          </div>

          {/* Info */}
          <div className="detail-info">
            <span className="product-category">{product.category}</span>
            <h1 className="detail-title">{product.name}</h1>
            <span className="text-muted text-sm">{product.brand}</span>

            <div className="detail-rating">
              <Stars rating={product.rating} />
              <span className="text-muted text-sm">({product.reviews} reviews)</span>
            </div>

            <div className="detail-price-row">
              {discountedPrice ? (
                <>
                  <span className="detail-price">{discountedPrice} ETB</span>
                  <span className="price-old">{product.price.toFixed(2)} ETB</span>
                  <span className="badge badge-orange">-{product.discount}% {t('common.off')}</span>
                </>
              ) : (
                <span className="detail-price">{product.price.toFixed(2)} ETB</span>
              )}
            </div>

            <p className="detail-desc">{product.description}</p>

            <div className="detail-stock">
              {product.stock > 0
                ? <span className="badge badge-green">{t('common.stock')} ({product.stock} left)</span>
                : <span className="badge badge-red">{t('common.outOfStock')}</span>}
            </div>

            {/* Qty */}
            <div className="qty-row">
              <label>{t('common.qty')}</label>
              <div className="qty-control">
                <button onClick={() => setQty(q => Math.max(1, q - 1))} aria-label="Decrease"><FiMinus /></button>
                <span>{qty}</span>
                <button onClick={() => setQty(q => Math.min(product.stock, q + 1))} aria-label="Increase"><FiPlus /></button>
              </div>
            </div>

            <div className="detail-actions">
              <button className="btn btn-primary btn-lg" disabled={product.stock === 0}
                onClick={() => addToCart(product, qty)}>
                <FiShoppingCart /> {t('common.addToCart')}
              </button>
              <button className={`btn btn-outline btn-lg ${isWishlisted(product._id) ? 'wishlisted' : ''}`}
                onClick={() => toggleWishlist(product)}>
                <FiHeart />
              </button>
            </div>

            {/* Nutrition */}
            {product.nutrition && (
              <div className="nutrition-table">
                <h4>Nutrition Info (per serving)</h4>
                <div className="nutrition-grid">
                  {Object.entries(product.nutrition).map(([k, v]) => (
                    <div key={k} className="nutrition-item">
                      <span>{k.charAt(0).toUpperCase() + k.slice(1)}</span>
                      <strong>{v}</strong>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Related Products */}
        {related.length > 0 && (
          <div style={{ marginTop: '3rem' }}>
            <h2 className="section-title" style={{ marginBottom: '1.5rem' }}>Related Products</h2>
            <div className="grid grid-4">
              {related.map(p => <ProductCard key={p._id} product={p} />)}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
