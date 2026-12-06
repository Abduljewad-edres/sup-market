import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { FiTrash2, FiMinus, FiPlus, FiShoppingBag } from 'react-icons/fi'
import { useApp } from '../context/AppContext'
import SectionHeader from '../components/SectionHeader'

export default function Cart() {
  const { t } = useTranslation()
  const { cart, removeFromCart, updateQty, clearCart, cartTotal } = useApp()

  if (cart.length === 0) {
    return (
      <div className="section">
        <div className="container">
          <div className="empty-state" style={{ minHeight: '50vh' }}>
            <FiShoppingBag size={64} style={{ color: 'var(--text3)', marginBottom: '1rem' }} />
            <h2>{t('common.emptyCart')}</h2>
            <p className="text-muted" style={{ margin: '0.5rem 0 1.5rem' }}>
              Add some products to get started.
            </p>
            <Link to="/products" className="btn btn-primary btn-lg">
              {t('common.continueShopping')}
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="section">
      <div className="container">
        <SectionHeader
          title={t('nav.cart')}
          subtitle={`${cart.length} item${cart.length > 1 ? 's' : ''} in your cart`}
        />

        <div className="cart-layout">
          <div className="cart-items">
            <div className="cart-items-header">
              <button
                className="btn btn-ghost btn-sm"
                onClick={clearCart}
                style={{ color: '#ef4444' }}
              >
                <FiTrash2 /> Clear Cart
              </button>
            </div>

            {cart.map(item => {
              const discounted = item.discount
                ? (item.price * (1 - item.discount / 100)).toFixed(2)
                : item.price.toFixed(2)
              return (
                <div key={item.id} className="cart-item card">
                  <img src={item.image} alt={item.name} className="cart-item-img" />
                  <div className="cart-item-info">
                    <span className="product-category">{item.category}</span>
                    <h4>{item.name}</h4>
                    <div className="cart-price-row">
                      <span className="price-current">{discounted} ETB</span>
                      {item.discount > 0 && (
                        <span className="price-old">{item.price.toFixed(2)} ETB</span>
                      )}
                    </div>
                  </div>
                  <div className="cart-item-controls">
                    <div className="qty-control">
                      <button
                        onClick={() => updateQty(item.id, item.qty - 1)}
                        aria-label="Decrease"
                      >
                        <FiMinus />
                      </button>
                      <span>{item.qty}</span>
                      <button
                        onClick={() => updateQty(item.id, item.qty + 1)}
                        aria-label="Increase"
                      >
                        <FiPlus />
                      </button>
                    </div>
                    <span className="cart-line-total">
                      {(parseFloat(discounted) * item.qty).toFixed(2)} ETB
                    </span>
                    <button
                      className="btn btn-ghost btn-sm"
                      onClick={() => removeFromCart(item.id)}
                      aria-label="Remove"
                    >
                      <FiTrash2 style={{ color: '#ef4444' }} />
                    </button>
                  </div>
                </div>
              )
            })}
          </div>

          <div className="cart-summary card" style={{ padding: '1.5rem', alignSelf: 'start' }}>
            <h3 style={{ marginBottom: '1.5rem' }}>Order Summary</h3>
            <div className="summary-row">
              <span>Subtotal</span>
              <span>{cartTotal.toFixed(2)} ETB</span>
            </div>
            <div className="summary-row">
              <span>Delivery</span>
              <span className="text-primary">Free</span>
            </div>
            <hr className="summary-divider" />
            <div className="summary-row summary-total">
              <strong>{t('common.total')}</strong>
              <strong>{cartTotal.toFixed(2)} ETB</strong>
            </div>
            <Link
              to="/checkout"
              className="btn btn-primary btn-full btn-lg"
              style={{ marginTop: '1.5rem' }}
            >
              {t('common.checkout')}
            </Link>
            <Link
              to="/products"
              className="btn btn-ghost btn-full btn-sm"
              style={{ marginTop: '0.75rem' }}
            >
              {t('common.continueShopping')}
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
