import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { FiHeart, FiShoppingCart, FiStar } from 'react-icons/fi'
import { useApp } from '../context/AppContext'

export default function ProductCard({ product }) {
  const { t } = useTranslation()
  const { addToCart, toggleWishlist, isWishlisted } = useApp()
  const pid = product._id || product.id
  const wishlisted = isWishlisted(pid)

  const discountedPrice = product.discount
    ? (product.price * (1 - product.discount / 100)).toFixed(2)
    : null

  return (
    <div className="product-card card">
      <div className="product-img-wrap">
        <img
          src={product.image || 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=400'}
          alt={product.name}
          loading="lazy"
          onError={(e) => {
            e.target.src = 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=400'
          }}
        />
        {product.discount > 0 && (
          <span className="product-badge badge-discount">-{product.discount}%</span>
        )}
        {product.todaysDeal && (
          <span className="product-badge badge-deal">{t('common.todaysDeal')}</span>
        )}
        <button
          className={`wishlist-btn ${wishlisted ? 'active' : ''}`}
          onClick={() => toggleWishlist(product)}
          aria-label={wishlisted ? t('common.removeWishlist') : t('common.addWishlist')}
        >
          <FiHeart />
        </button>
      </div>

      <div className="product-info">
        <span className="product-category">{product.category}</span>
        <h3 className="product-name">
          <Link to={`/products/${pid}`}>{product.name}</Link>
        </h3>

        <div className="product-rating">
          <FiStar className="star-icon" />
          <span>{product.rating}</span>
          <span className="text-muted text-xs">({product.reviews})</span>
        </div>

        <div className="product-price-row">
          <div className="product-price">
            {discountedPrice ? (
              <>
                <span className="price-current">{discountedPrice} ETB</span>
                <span className="price-old">{product.price.toFixed(2)} ETB</span>
              </>
            ) : (
              <span className="price-current">{product.price.toFixed(2)} ETB</span>
            )}
          </div>
          {product.stock === 0 ? (
            <span className="badge badge-red">{t('common.outOfStock')}</span>
          ) : (
            <span className="badge badge-green">{t('common.stock')}</span>
          )}
        </div>

        <div className="product-actions">
          <button
            className="btn btn-primary btn-sm flex-1"
            onClick={() => addToCart(product)}
            disabled={product.stock === 0}
          >
            <FiShoppingCart /> {t('common.addToCart')}
          </button>
          <Link to={`/products/${pid}`} className="btn btn-outline btn-sm">
            {t('common.viewDetails')}
          </Link>
        </div>
      </div>
    </div>
  )
}
