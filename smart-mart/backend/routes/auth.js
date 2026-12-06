const express = require('express')
const jwt = require('jsonwebtoken')
const router = express.Router()

// POST /api/auth/admin/login
router.post('/admin/login', (req, res) => {
  const { email, password } = req.body

  if (
    email === process.env.ADMIN_EMAIL &&
    password === process.env.ADMIN_PASSWORD
  ) {
    const token = jwt.sign(
      { email, role: 'admin' },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    )
    return res.json({
      success: true,
      token,
      admin: { email, role: 'admin' }
    })
  }

  return res.status(401).json({ message: 'Invalid email or password' })
})

module.exports = router
