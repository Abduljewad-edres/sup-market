const express = require('express')
const router = express.Router()
const Product = require('../models/Product')
const { protect } = require('../middleware/auth')

// GET /api/products  — public, supports ?search=&category=&featured=&todaysDeal=
router.get('/', async (req, res) => {
  try {
    const { search, category, featured, todaysDeal } = req.query
    const filter = {}
    if (search) {
      filter.$or = [
        { name:     { $regex: search, $options: 'i' } },
        { category: { $regex: search, $options: 'i' } },
        { brand:    { $regex: search, $options: 'i' } }
      ]
    }
    if (category) filter.category = category
    if (featured === 'true') filter.featured = true
    if (todaysDeal === 'true') filter.todaysDeal = true

    const products = await Product.find(filter).sort({ createdAt: -1 })
    res.json(products)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// GET /api/products/:id  — public
router.get('/:id', async (req, res) => {
  try {
    const product = await Product.findById(req.params.id)
    if (!product) return res.status(404).json({ message: 'Product not found' })
    res.json(product)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// POST /api/products  — admin only
router.post('/', protect, async (req, res) => {
  try {
    const product = new Product(req.body)
    const saved = await product.save()
    res.status(201).json(saved)
  } catch (err) {
    res.status(400).json({ message: err.message })
  }
})

// PUT /api/products/:id  — admin only
router.put('/:id', protect, async (req, res) => {
  try {
    const updated = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true })
    if (!updated) return res.status(404).json({ message: 'Product not found' })
    res.json(updated)
  } catch (err) {
    res.status(400).json({ message: err.message })
  }
})

// DELETE /api/products/:id  — admin only
router.delete('/:id', protect, async (req, res) => {
  try {
    const deleted = await Product.findByIdAndDelete(req.params.id)
    if (!deleted) return res.status(404).json({ message: 'Product not found' })
    res.json({ message: 'Product deleted' })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

module.exports = router
