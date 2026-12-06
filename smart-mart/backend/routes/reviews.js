const express = require('express')
const router = express.Router()
const Review = require('../models/Review')
const { protect } = require('../middleware/auth')

// GET /api/reviews  — public
router.get('/', async (req, res) => {
  try {
    const reviews = await Review.find().sort({ createdAt: -1 })
    res.json(reviews)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// POST /api/reviews  — public (any customer can leave a review)
router.post('/', async (req, res) => {
  try {
    const review = new Review(req.body)
    const saved = await review.save()
    res.status(201).json(saved)
  } catch (err) {
    res.status(400).json({ message: err.message })
  }
})

// DELETE /api/reviews/:id  — admin only
router.delete('/:id', protect, async (req, res) => {
  try {
    const deleted = await Review.findByIdAndDelete(req.params.id)
    if (!deleted) return res.status(404).json({ message: 'Review not found' })
    res.json({ message: 'Review deleted' })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

module.exports = router
