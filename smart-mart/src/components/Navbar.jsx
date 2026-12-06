import { useState, useRef, useEffect } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useApp } from '../context/AppContext'
import {
  FiShoppingCart, FiHeart, FiSearch, FiMenu, FiX,
  FiSun, FiMoon, FiGlobe, FiUser
} from 'react-icons/fi'
import i18n from '../i18n/index'

export default function Navbar() {
  const { t } = useTranslation()
  const { cartCount, wishlist, darkMode, setDarkMode, setSearchQuery } = useApp()
  const [menuOpen, setMenuOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [langOpen, setLangOpen] = useState(false)
  const [query, setQuery] = useState('')
  const navigate = useNavigate()
  const searchRef = useRef()

  const langs = [
    { code: 'en', label: 'English' },
    { code: 'am', label: 'አማርኛ' },
    { code: 'or', label: 'Afaan Oromo' }
  ]

  const navLinks = [
    { to: '/', label: t('nav.home') },
    { to: '/products', label: t('nav.products') },
    { to: '/categories', label: t('nav.categories') },
    { to: '/offers', label: t('nav.offers') },
    { to: '/track', label: 'Track Order' },
    { to: '/about', label: t('nav.about') },
    { to: '/contact', label: t('nav.contact') },
  ]

  const handleSearch = (e) => {
    e.preventDefault()
    if (!query.trim()) return
    setSearchQuery(query)
    navigate(`/products?search=${encodeURIComponent(query)}`)
    setSearchOpen(false)
  }

  const changeLang = (code) => {
    i18n.changeLanguage(code)
    localStorage.setItem('sm-lang', code)
    setLangOpen(false)
  }

  useEffect(() => {
    if (searchOpen) searchRef.current?.focus()
  }, [searchOpen])

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        {/* Logo */}
        <Link to="/" className="navbar-logo">
          <span className="logo-icon">🛒</span>
          <span>Smart<strong>Mart</strong></span>
        </Link>

        {/* Desktop Nav */}
        <nav className="navbar-links">
          {navLinks.map(l => (
            <NavLink key={l.to} to={l.to} end={l.to === '/'} className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
              {l.label}
            </NavLink>
          ))}
        </nav>

        {/* Actions */}
        <div className="navbar-actions">
          {/* Search */}
          {searchOpen ? (
            <form onSubmit={handleSearch} className="navbar-search-form">
              <input ref={searchRef} value={query} onChange={e => setQuery(e.target.value)} placeholder={t('common.search') + '...'} />
              <button type="submit"><FiSearch /></button>
              <button type="button" onClick={() => setSearchOpen(false)}><FiX /></button>
            </form>
          ) : (
            <button className="icon-btn" onClick={() => setSearchOpen(true)} aria-label="Search"><FiSearch /></button>
          )}

          {/* Dark mode */}
          <button className="icon-btn" onClick={() => setDarkMode(d => !d)} aria-label="Toggle theme">
            {darkMode ? <FiSun /> : <FiMoon />}
          </button>

          {/* Language */}
          <div className="lang-dropdown">
            <button className="icon-btn" onClick={() => setLangOpen(o => !o)} aria-label="Language"><FiGlobe /></button>
            {langOpen && (
              <div className="dropdown-menu">
                {langs.map(l => (
                  <button key={l.code} onClick={() => changeLang(l.code)} className={i18n.language === l.code ? 'active' : ''}>
                    {l.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Wishlist */}
          <Link to="/wishlist" className="icon-btn" aria-label="Wishlist">
            <FiHeart />
            {wishlist.length > 0 && <span className="badge-count">{wishlist.length}</span>}
          </Link>

          {/* Cart */}
          <Link to="/cart" className="icon-btn" aria-label="Cart">
            <FiShoppingCart />
            {cartCount > 0 && <span className="badge-count">{cartCount}</span>}
          </Link>

          {/* Admin */}
          <Link to="/admin" className="icon-btn" aria-label="Admin"><FiUser /></Link>

          {/* Hamburger */}
          <button className="icon-btn hamburger" onClick={() => setMenuOpen(o => !o)} aria-label="Menu">
            {menuOpen ? <FiX /> : <FiMenu />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {menuOpen && (
        <div className="mobile-menu">
          {navLinks.map(l => (
            <NavLink key={l.to} to={l.to} end={l.to === '/'} onClick={() => setMenuOpen(false)}
              className={({ isActive }) => isActive ? 'mobile-link active' : 'mobile-link'}>
              {l.label}
            </NavLink>
          ))}
        </div>
      )}
    </header>
  )
}
