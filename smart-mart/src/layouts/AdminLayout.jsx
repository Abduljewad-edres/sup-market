import { useState, useEffect } from 'react'
import { Outlet, NavLink, useNavigate, Link, useLocation } from 'react-router-dom'
import {
  FiGrid,
  FiShoppingBag,
  FiTag,
  FiClipboard,
  FiUsers,
  FiSettings,
  FiLogOut,
  FiExternalLink,
  FiMenu,
  FiX,
  FiSun,
  FiMoon,
  FiShield
} from 'react-icons/fi'
import toast from 'react-hot-toast'
import { useApp } from '../context/AppContext'

const navItems = [
  { to: '/admin', icon: <FiGrid />, label: 'Dashboard', end: true },
  { to: '/admin/products', icon: <FiShoppingBag />, label: 'Products' },
  { to: '/admin/categories', icon: <FiTag />, label: 'Categories' },
  { to: '/admin/orders', icon: <FiClipboard />, label: 'Orders' },
  { to: '/admin/customers', icon: <FiUsers />, label: 'Customers' },
  { to: '/admin/settings', icon: <FiSettings />, label: 'Settings' },
]

export default function AdminLayout() {
  const navigate = useNavigate()
  const location = useLocation()
  const { darkMode, setDarkMode } = useApp()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [adminEmail, setAdminEmail] = useState('')

  const isAuthenticated = localStorage.getItem('sm-admin') === 'true'

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/admin/login', { replace: true })
    } else {
      setAdminEmail(localStorage.getItem('sm-admin-email') || 'admin@smartmart.com')
    }
  }, [isAuthenticated, navigate])

  // Close mobile sidebar on route change
  useEffect(() => {
    setSidebarOpen(false)
  }, [location.pathname])

  const logout = () => {
    localStorage.removeItem('sm-admin')
    localStorage.removeItem('sm-admin-token')
    localStorage.removeItem('sm-admin-email')
    toast.success('Logged out successfully')
    navigate('/admin/login')
  }

  if (!isAuthenticated) {
    return null
  }

  return (
    <div className="admin-layout" data-theme={darkMode ? 'dark' : 'light'}>
      {/* Mobile Backdrop */}
      {sidebarOpen && (
        <div
          className="admin-sidebar-backdrop"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`admin-sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="admin-logo">
          <Link to="/admin" style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', color: 'inherit', textDecoration: 'none' }}>
            <span>🛒</span> SmartMart
          </Link>
          <button
            className="icon-btn admin-menu-toggle"
            style={{ marginLeft: 'auto', display: sidebarOpen ? 'flex' : 'none' }}
            onClick={() => setSidebarOpen(false)}
          >
            <FiX />
          </button>
        </div>

        <nav className="admin-nav">
          {navItems.map(item => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) => `admin-nav-item ${isActive ? 'active' : ''}`}
            >
              {item.icon} <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="admin-sidebar-footer">
          <div style={{ padding: '0.5rem 0.75rem', fontSize: '0.8rem', color: 'var(--text2)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <FiShield color="#16a34a" />
            <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {adminEmail}
            </span>
          </div>

          <Link to="/" className="admin-nav-item" target="_blank" rel="noreferrer">
            <FiExternalLink /> <span>View Store</span>
          </Link>

          <button
            className="admin-nav-item"
            onClick={logout}
            style={{ color: '#ef4444' }}
          >
            <FiLogOut /> <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area with Topbar */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
        <header className="admin-topbar">
          <div className="admin-topbar-left">
            <button
              className="admin-menu-toggle"
              onClick={() => setSidebarOpen(s => !s)}
              aria-label="Toggle menu"
            >
              <FiMenu />
            </button>
            <span className="admin-badge-role">
              <FiShield /> Admin Panel
            </span>
          </div>

          <div className="admin-topbar-right">
            <button
              className="icon-btn"
              onClick={() => setDarkMode(!darkMode)}
              title={darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            >
              {darkMode ? <FiSun /> : <FiMoon />}
            </button>
            <Link to="/" className="btn btn-outline btn-sm" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
              <FiExternalLink /> Live Shop
            </Link>
          </div>
        </header>

        <main className="admin-main">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
