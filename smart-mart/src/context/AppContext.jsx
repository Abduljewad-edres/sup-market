import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import toast from 'react-hot-toast'
import defaultSettings from '../data/settings.json'
import { getSettings } from '../api/api'

const AppContext = createContext()

export function AppProvider({ children }) {
  const [cart, setCart]           = useState(() => JSON.parse(localStorage.getItem('sm-cart') || '[]'))
  const [wishlist, setWishlist]   = useState(() => JSON.parse(localStorage.getItem('sm-wishlist') || '[]'))
  const [darkMode, setDarkMode]   = useState(() => localStorage.getItem('sm-theme') === 'dark')
  const [searchQuery, setSearchQuery] = useState('')
  const [settings, setSettings]   = useState(() => {
    try {
      const saved = localStorage.getItem('sm-local-settings')
      return saved ? { ...defaultSettings, ...JSON.parse(saved) } : defaultSettings
    } catch {
      return defaultSettings
    }
  })

  useEffect(() => { localStorage.setItem('sm-cart', JSON.stringify(cart)) }, [cart])
  useEffect(() => { localStorage.setItem('sm-wishlist', JSON.stringify(wishlist)) }, [wishlist])
  useEffect(() => {
    localStorage.setItem('sm-theme', darkMode ? 'dark' : 'light')
    document.documentElement.setAttribute('data-theme', darkMode ? 'dark' : 'light')
  }, [darkMode])

  // Sync settings dynamically from API or local storage events
  const refreshSettings = useCallback(async () => {
    try {
      const data = await getSettings()
      if (data && typeof data === 'object') {
        setSettings(prev => ({ ...prev, ...data }))
      }
    } catch {}
  }, [])

  useEffect(() => {
    refreshSettings()

    const handleUpdate = (e) => {
      if (e?.detail && typeof e.detail === 'object') {
        setSettings(prev => ({ ...prev, ...e.detail }))
      } else {
        refreshSettings()
      }
    }

    window.addEventListener('sm-settings-updated', handleUpdate)
    window.addEventListener('storage', handleUpdate)
    return () => {
      window.removeEventListener('sm-settings-updated', handleUpdate)
      window.removeEventListener('storage', handleUpdate)
    }
  }, [refreshSettings])

  // Use _id (MongoDB) with fallback to id (legacy)
  const getId = (product) => product._id || product.id

  const addToCart = useCallback((product, qty = 1) => {
    setCart(prev => {
      const pid = getId(product)
      const existing = prev.find(i => getId(i) === pid)
      if (existing) {
        toast.success('Cart updated')
        return prev.map(i => getId(i) === pid ? { ...i, qty: i.qty + qty } : i)
      }
      toast.success(`${product.name} added to cart`)
      return [...prev, { ...product, qty }]
    })
  }, [])

  const removeFromCart = useCallback((id) => {
    setCart(prev => prev.filter(i => getId(i) !== id))
    toast.success('Item removed')
  }, [])

  const updateQty = useCallback((id, qty) => {
    if (qty < 1) return
    setCart(prev => prev.map(i => getId(i) === id ? { ...i, qty } : i))
  }, [])

  const clearCart = useCallback(() => setCart([]), [])

  const cartTotal = cart.reduce((sum, i) => {
    const discounted = i.price * (1 - (i.discount || 0) / 100)
    return sum + discounted * i.qty
  }, 0)

  const cartCount = cart.reduce((sum, i) => sum + i.qty, 0)

  const toggleWishlist = useCallback((product) => {
    setWishlist(prev => {
      const pid = getId(product)
      if (prev.find(i => getId(i) === pid)) {
        toast.success('Removed from wishlist')
        return prev.filter(i => getId(i) !== pid)
      }
      toast.success('Added to wishlist')
      return [...prev, product]
    })
  }, [])

  const isWishlisted = (id) => wishlist.some(i => getId(i) === id)

  return (
    <AppContext.Provider value={{
      cart, addToCart, removeFromCart, updateQty, clearCart, cartTotal, cartCount,
      wishlist, toggleWishlist, isWishlisted,
      darkMode, setDarkMode,
      searchQuery, setSearchQuery,
      settings, refreshSettings
    }}>
      {children}
    </AppContext.Provider>
  )
}

export const useApp = () => useContext(AppContext)
