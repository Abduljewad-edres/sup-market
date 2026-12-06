require('dotenv').config()
const path = require('path')
const fs = require('fs')
const express = require('express')
const cors = require('cors')
const connectDB = require('./config/db')

// Connect to MongoDB
connectDB()

const app = express()

// Middleware
app.use(cors())
app.use(express.json({ limit: '10mb' }))

// Routes
app.use('/api/auth',       require('./routes/auth'))
app.use('/api/products',   require('./routes/products'))
app.use('/api/categories', require('./routes/categories'))
app.use('/api/orders',     require('./routes/orders'))
app.use('/api/reviews',    require('./routes/reviews'))
app.use('/api/settings',   require('./routes/settings'))

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Smart Mart API running 🚀' })
})

// API 404 handler
app.use('/api', (req, res) => {
  res.status(404).json({ message: 'Route not found' })
})

// Serve built React frontend in production (single-service deploy)
const distPath = path.join(__dirname, '..', 'dist')
const indexHtmlPath = path.join(distPath, 'index.html')
if (fs.existsSync(indexHtmlPath)) {
  app.use(express.static(distPath))
  app.get('*', (req, res) => {
    res.sendFile(indexHtmlPath)
  })
}

// 404 handler (when frontend dist is not built)
app.use((req, res) => {
  res.status(404).json({ message: 'Route not found' })
})

// Global error handler
app.use((err, req, res, next) => {
  console.error(err.stack)
  res.status(500).json({ message: 'Internal server error' })
})

const PORT = process.env.PORT || 5000
app.listen(PORT, () => {
  console.log(`🚀 Smart Mart Server running on http://localhost:${PORT}`)
})
