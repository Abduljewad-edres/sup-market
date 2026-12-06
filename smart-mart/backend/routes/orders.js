const express = require('express')
const router = express.Router()
const Order = require('../models/Order')
const { protect } = require('../middleware/auth')

// GET /api/orders  — admin only
router.get('/', protect, async (req, res) => {
  try {
    const orders = await Order.find().sort({ createdAt: -1 })
    res.json(orders)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// GET /api/orders/track/:trackingNumber  — public (customer tracking)
router.get('/track/:trackingNumber', async (req, res) => {
  try {
    const order = await Order.findOne({ trackingNumber: req.params.trackingNumber.toUpperCase() })
    if (!order) return res.status(404).json({ message: 'Order not found. Please check your tracking number.' })
    res.json({
      trackingNumber: order.trackingNumber,
      status:         order.status,
      customerName:   order.customerName,
      items:          order.items,
      total:          order.total,
      paymentMethod:  order.paymentMethod,
      paymentReceipt: order.paymentReceipt,
      createdAt:      order.createdAt
    })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// GET /api/orders/:id  — admin only
router.get('/:id', protect, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
    if (!order) return res.status(404).json({ message: 'Order not found' })
    res.json(order)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// POST /api/orders  — public (place order)
router.post('/', async (req, res) => {
  try {
    const order = new Order(req.body)
    const saved = await order.save()
    res.status(201).json({
      success: true,
      trackingNumber: saved.trackingNumber,
      orderId: saved._id,
      message: 'Order placed successfully!'
    })
  } catch (err) {
    res.status(400).json({ message: err.message })
  }
})

// PUT /api/orders/:id/status  — admin only
router.put('/:id/status', protect, async (req, res) => {
  try {
    const { status } = req.body
    const updated = await Order.findByIdAndUpdate(req.params.id, { status }, { new: true })
    if (!updated) return res.status(404).json({ message: 'Order not found' })
    res.json(updated)
  } catch (err) {
    res.status(400).json({ message: err.message })
  }
})

// DELETE /api/orders/:id  — admin only
router.delete('/:id', protect, async (req, res) => {
  try {
    const deleted = await Order.findByIdAndDelete(req.params.id)
    if (!deleted) return res.status(404).json({ message: 'Order not found' })
    res.json({ message: 'Order deleted' })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

module.exports = router
