// Central API helper with resilient offline/demo fallback support
import fallbackProducts from '../data/products.json'
import fallbackCategories from '../data/categories.json'
import fallbackOrders from '../data/orders.json'
import fallbackReviews from '../data/reviews.json'
import fallbackSettings from '../data/settings.json'

const BASE = import.meta.env.VITE_API_URL
  ? `${import.meta.env.VITE_API_URL.replace(/\/$/, '')}/api`
  : '/api'

async function request(method, path, body = null, token = null) {
  const headers = { 'Content-Type': 'application/json' }
  if (token) headers['Authorization'] = `Bearer ${token}`

  const options = { method, headers }
  if (body) options.body = JSON.stringify(body)

  const res = await fetch(`${BASE}${path}`, options)
  const data = await res.json()
  if (!res.ok) throw new Error(data.message || 'Request failed')
  return data
}

const get  = (path, token)        => request('GET',    path, null, token)
const post = (path, body, token)  => request('POST',   path, body, token)
const put  = (path, body, token)  => request('PUT',    path, body, token)
const del  = (path, token)        => request('DELETE', path, null, token)

// ── Auth ──────────────────────────────────────────
export const adminLogin = async (email, password) => {
  try {
    return await post('/auth/admin/login', { email, password })
  } catch (err) {
    // If backend gave a specific 401 response
    if (err.message && err.message !== 'Failed to fetch' && !err.message.includes('fetch')) {
      throw err
    }
    // Fallback: Check credentials locally if backend is unreachable
    if (
      email.trim().toLowerCase() === 'admin@smartmart.com' &&
      password === 'Admin@1234'
    ) {
      return {
        success: true,
        token: 'demo-admin-token-' + Date.now(),
        admin: { email: 'admin@smartmart.com', role: 'admin' },
        isDemo: true
      }
    }
    throw new Error('Invalid email or password')
  }
}

// ── Products ──────────────────────────────────────
const getCustomProducts = () => {
  try {
    return JSON.parse(localStorage.getItem('sm-custom-products') || '[]')
  } catch {
    return []
  }
}

const getDeletedProductIds = () => {
  try {
    return JSON.parse(localStorage.getItem('sm-deleted-products') || '[]')
  } catch {
    return []
  }
}

export const getProducts = async (params = {}) => {
  const qs = new URLSearchParams(params).toString()
  let baseList = []

  try {
    const data = await get(`/products${qs ? '?' + qs : ''}`)
    if (Array.isArray(data) && data.length > 0) {
      baseList = data
    }
  } catch (err) {
    // Network or server error
  }

  if (baseList.length === 0) {
    const local = JSON.parse(localStorage.getItem('sm-local-products') || 'null')
    baseList = Array.isArray(local) && local.length > 0 ? local : fallbackProducts
  }

  // Merge locally created products (ensures newly added products always show up)
  const custom = getCustomProducts()
  const deletedIds = new Set(getDeletedProductIds())

  // Combine custom at top, then base list (filtering out deleted or duplicates)
  const seenIds = new Set()
  let combined = []

  for (const p of [...custom, ...baseList]) {
    const id = String(p._id || p.id)
    if (!id || seenIds.has(id) || deletedIds.has(id)) continue
    seenIds.add(id)
    combined.push({
      ...p,
      _id: p._id || p.id || id,
      price: Number(p.price) || 0,
      stock: Number(p.stock) || 0,
      discount: Number(p.discount) || 0,
      rating: Number(p.rating) || 4.5,
      reviews: Number(p.reviews) || 0
    })
  }

  if (params.search) {
    const q = params.search.toLowerCase()
    combined = combined.filter(p =>
      (p.name || '').toLowerCase().includes(q) ||
      (p.category || '').toLowerCase().includes(q) ||
      (p.brand || '').toLowerCase().includes(q)
    )
  }
  if (params.category) {
    combined = combined.filter(p => p.category === params.category)
  }
  if (params.featured === 'true') {
    combined = combined.filter(p => !!p.featured)
  }
  if (params.todaysDeal === 'true') {
    combined = combined.filter(p => !!p.todaysDeal)
  }

  return combined
}

export const getProduct = async (id) => {
  const custom = getCustomProducts()
  const foundCustom = custom.find(p => String(p._id || p.id) === String(id))
  if (foundCustom) return foundCustom

  try {
    return await get(`/products/${id}`)
  } catch (err) {
    const all = await getProducts()
    const found = all.find(p => String(p._id || p.id) === String(id))
    if (found) return found
    throw new Error('Product not found')
  }
}

export const createProduct = async (data, token) => {
  let created = null
  try {
    created = await post('/products', data, token)
  } catch (err) {
    // If backend fails or demo token is used
  }

  const newProduct = {
    ...data,
    _id: created?._id || 'prod_' + Date.now(),
    id: created?.id || Date.now(),
    price: Number(data.price) || 0,
    stock: Number(data.stock) || 0,
    discount: Number(data.discount) || 0,
    rating: Number(data.rating) || 4.5,
    reviews: Number(data.reviews) || 0,
    image: data.image || 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=400',
    createdAt: new Date().toISOString()
  }

  // Save to custom products list
  const custom = getCustomProducts()
  custom.unshift(newProduct)
  localStorage.setItem('sm-custom-products', JSON.stringify(custom))

  // Also remove from deleted if re-adding
  const deleted = getDeletedProductIds().filter(id => id !== String(newProduct._id) && id !== String(newProduct.id))
  localStorage.setItem('sm-deleted-products', JSON.stringify(deleted))

  return created || newProduct
}

export const updateProduct = async (id, data, token) => {
  try {
    await put(`/products/${id}`, data, token)
  } catch (err) {}

  const custom = getCustomProducts()
  const existsInCustom = custom.some(p => String(p._id || p.id) === String(id))
  let updatedCustom
  if (existsInCustom) {
    updatedCustom = custom.map(p => String(p._id || p.id) === String(id) ? { ...p, ...data } : p)
  } else {
    updatedCustom = [{ ...data, _id: id, id }, ...custom]
  }
  localStorage.setItem('sm-custom-products', JSON.stringify(updatedCustom))
  return { ...data, _id: id }
}

export const deleteProduct = async (id, token) => {
  try {
    await del(`/products/${id}`, token)
  } catch (err) {}

  const custom = getCustomProducts().filter(p => String(p._id || p.id) !== String(id))
  localStorage.setItem('sm-custom-products', JSON.stringify(custom))

  const deleted = getDeletedProductIds()
  deleted.push(String(id))
  localStorage.setItem('sm-deleted-products', JSON.stringify(deleted))

  return { message: 'Product deleted' }
}

// ── Categories ────────────────────────────────────
export const getCategories = async () => {
  try {
    const data = await get('/categories')
    if (Array.isArray(data)) return data
  } catch (err) {}
  return JSON.parse(localStorage.getItem('sm-local-categories') || 'null') || fallbackCategories
}

export const createCategory = async (data, token) => {
  try {
    return await post('/categories', data, token)
  } catch (err) {
    const list = JSON.parse(localStorage.getItem('sm-local-categories') || 'null') || [...fallbackCategories]
    const newCategory = { ...data, _id: 'cat_' + Date.now(), id: Date.now() }
    list.push(newCategory)
    localStorage.setItem('sm-local-categories', JSON.stringify(list))
    return newCategory
  }
}

export const updateCategory = async (id, data, token) => {
  try {
    return await put(`/categories/${id}`, data, token)
  } catch (err) {
    const list = JSON.parse(localStorage.getItem('sm-local-categories') || 'null') || [...fallbackCategories]
    const updated = list.map(c => String(c._id || c.id) === String(id) ? { ...c, ...data } : c)
    localStorage.setItem('sm-local-categories', JSON.stringify(updated))
    return { ...data, _id: id }
  }
}

export const deleteCategory = async (id, token) => {
  try {
    return await del(`/categories/${id}`, token)
  } catch (err) {
    const list = JSON.parse(localStorage.getItem('sm-local-categories') || 'null') || [...fallbackCategories]
    const filtered = list.filter(c => String(c._id || c.id) !== String(id))
    localStorage.setItem('sm-local-categories', JSON.stringify(filtered))
    return { message: 'Category deleted' }
  }
}

// ── Orders ────────────────────────────────────────
export const placeOrder = async (data) => {
  let res = null
  try {
    res = await post('/orders', data)
  } catch (err) {
    // If backend unavailable
  }

  const trackingNumber = res?.trackingNumber || 'SM-' + Math.floor(100000 + Math.random() * 900000)
  const newOrder = {
    ...data,
    _id: res?.orderId || 'ord_' + Date.now(),
    id: trackingNumber,
    trackingNumber,
    paymentReceipt: data.paymentReceipt || data.receiptImage || '',
    status: 'pending',
    createdAt: new Date().toISOString()
  }

  const local = JSON.parse(localStorage.getItem('sm-local-orders') || '[]')
  local.unshift(newOrder)
  localStorage.setItem('sm-local-orders', JSON.stringify(local))

  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('sm-orders-updated', { detail: newOrder }))
  }

  return {
    success: true,
    trackingNumber,
    orderId: newOrder._id,
    message: 'Order placed successfully!'
  }
}

export const trackOrder = async (trackingNum) => {
  if (!trackingNum) throw new Error('Please enter a tracking number.')
  const cleaned = String(trackingNum).trim().toUpperCase()

  try {
    const res = await get(`/orders/track/${cleaned}`)
    if (res && res.trackingNumber) return res
  } catch (err) {}

  const all = await getOrders()
  const found = all.find(o =>
    String(o.trackingNumber || o.id || '').trim().toUpperCase() === cleaned
  )
  if (found) return found
  throw new Error('Order not found. Please verify your tracking number.')
}

export const getOrders = async (token) => {
  let backendOrders = []
  try {
    const data = await get('/orders', token)
    if (Array.isArray(data)) backendOrders = data
  } catch (err) {}

  const local = JSON.parse(localStorage.getItem('sm-local-orders') || '[]')
  const deletedOrderIds = new Set(JSON.parse(localStorage.getItem('sm-deleted-orders') || '[]'))

  const seen = new Set()
  const combined = []

  // Combine local orders first (newest orders from checkout), then backend orders, then sample orders
  for (const o of [...local, ...backendOrders, ...fallbackOrders]) {
    const rawId = String(o._id || o.id || o.trackingNumber)
    const tracking = String(o.trackingNumber || o.id || rawId)
    if (seen.has(rawId) || seen.has(tracking) || deletedOrderIds.has(rawId) || deletedOrderIds.has(tracking)) {
      continue
    }
    seen.add(rawId)
    seen.add(tracking)

    combined.push({
      ...o,
      _id: o._id || o.id || rawId,
      id: tracking,
      trackingNumber: tracking,
      customerName: o.customerName || 'Customer',
      phone: o.phone || '',
      address: o.address || '',
      paymentMethod: o.paymentMethod || 'Cash on Delivery',
      paymentReceipt: o.paymentReceipt || o.receiptImage || '',
      total: Number(o.total) || 0,
      status: o.status || 'pending',
      createdAt: o.createdAt || (o.date ? new Date(o.date).toISOString() : new Date().toISOString()),
      items: Array.isArray(o.items) ? o.items : []
    })
  }

  return combined
}

export const updateOrderStatus = async (id, status, token) => {
  let updated = null
  try {
    updated = await put(`/orders/${id}/status`, { status }, token)
  } catch (err) {}

  const local = JSON.parse(localStorage.getItem('sm-local-orders') || '[]')
  const existingIdx = local.findIndex(o => String(o._id || o.id) === String(id) || String(o.trackingNumber) === String(id))
  if (existingIdx >= 0) {
    local[existingIdx].status = status
    if (updated) local[existingIdx] = { ...local[existingIdx], ...updated }
  } else {
    local.unshift(updated || { _id: id, id, status, updatedAt: new Date().toISOString() })
  }
  localStorage.setItem('sm-local-orders', JSON.stringify(local))

  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('sm-orders-updated'))
  }
  return updated || { _id: id, status }
}

export const deleteOrder = async (id, token) => {
  try {
    await del(`/orders/${id}`, token)
  } catch (err) {}

  const local = JSON.parse(localStorage.getItem('sm-local-orders') || '[]')
  const filtered = local.filter(o => String(o._id || o.id) !== String(id) && String(o.trackingNumber) !== String(id))
  localStorage.setItem('sm-local-orders', JSON.stringify(filtered))

  const deleted = JSON.parse(localStorage.getItem('sm-deleted-orders') || '[]')
  deleted.push(String(id))
  localStorage.setItem('sm-deleted-orders', JSON.stringify(deleted))

  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('sm-orders-updated'))
  }
  return { message: 'Order deleted' }
}

// ── Reviews ───────────────────────────────────────
export const getReviews = async () => {
  try {
    const data = await get('/reviews')
    if (Array.isArray(data)) return data
  } catch (err) {}
  return JSON.parse(localStorage.getItem('sm-local-reviews') || 'null') || fallbackReviews
}

export const submitReview = async (data) => {
  try {
    return await post('/reviews', data)
  } catch (err) {
    const list = JSON.parse(localStorage.getItem('sm-local-reviews') || 'null') || [...fallbackReviews]
    const newRev = { ...data, _id: 'rev_' + Date.now(), createdAt: new Date().toISOString() }
    list.unshift(newRev)
    localStorage.setItem('sm-local-reviews', JSON.stringify(list))
    return newRev
  }
}

export const deleteReview = async (id, token) => {
  try {
    return await del(`/reviews/${id}`, token)
  } catch (err) {
    const list = JSON.parse(localStorage.getItem('sm-local-reviews') || 'null') || [...fallbackReviews]
    const filtered = list.filter(r => String(r._id || r.id) !== String(id))
    localStorage.setItem('sm-local-reviews', JSON.stringify(filtered))
    return { message: 'Review deleted' }
  }
}

// ── Settings ──────────────────────────────────────
export const getSettings = async () => {
  const local = JSON.parse(localStorage.getItem('sm-local-settings') || 'null')
  try {
    const data = await get('/settings')
    if (data && typeof data === 'object') {
      return { ...fallbackSettings, ...data, ...(local || {}) }
    }
  } catch (err) {}
  return local ? { ...fallbackSettings, ...local } : fallbackSettings
}

export const updateSettings = async (data, token) => {
  let updated = data
  try {
    const res = await put('/settings', data, token)
    if (res && typeof res === 'object') updated = res
  } catch (err) {}
  localStorage.setItem('sm-local-settings', JSON.stringify(updated))
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('sm-settings-updated', { detail: updated }))
  }
  return updated
}
