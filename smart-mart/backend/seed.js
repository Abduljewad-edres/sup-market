require('dotenv').config()
const mongoose = require('mongoose')
const connectDB = require('./config/db')

const Product  = require('./models/Product')
const Category = require('./models/Category')
const Review   = require('./models/Review')
const Settings = require('./models/Settings')

const products   = require('../src/data/products.json')
const categories = require('../src/data/categories.json')
const reviews    = require('../src/data/reviews.json')
const settings   = require('../src/data/settings.json')

const seed = async () => {
  await connectDB()
  console.log('🌱 Seeding database...')

  // Clear existing data
  await Product.deleteMany()
  await Category.deleteMany()
  await Review.deleteMany()
  await Settings.deleteMany()

  // Seed Products
  const productDocs = products.map(p => ({
    name:        p.name,
    nameAm:      p.nameAm || '',
    nameOr:      p.nameOr || '',
    category:    p.category,
    brand:       p.brand || '',
    price:       p.price,
    discount:    p.discount || 0,
    stock:       p.stock || 0,
    rating:      p.rating || 4.0,
    reviews:     p.reviews || 0,
    image:       p.image || '',
    images:      p.images || [p.image],
    description: p.description || '',
    featured:    p.featured || false,
    todaysDeal:  p.todaysDeal || false,
    nutrition:   p.nutrition || null
  }))
  await Product.insertMany(productDocs)
  console.log(`✅ ${productDocs.length} products seeded`)

  // Seed Categories
  const categoryDocs = categories.map(c => ({
    name:   c.name,
    nameAm: c.nameAm || '',
    nameOr: c.nameOr || '',
    icon:   c.icon || '',
    color:  c.color || '#16a34a',
    count:  c.count || 0
  }))
  await Category.insertMany(categoryDocs)
  console.log(`✅ ${categoryDocs.length} categories seeded`)

  // Seed Reviews
  const reviewDocs = reviews.map(r => ({
    name:      r.name,
    rating:    r.rating,
    comment:   r.comment,
    commentAm: r.commentAm || '',
    photo:     r.photo || ''
  }))
  await Review.insertMany(reviewDocs)
  console.log(`✅ ${reviewDocs.length} reviews seeded`)

  // Seed Settings (single document)
  await Settings.create({
    storeName:    settings.storeName,
    storeNameAm:  settings.storeNameAm,
    tagline:      settings.tagline,
    taglineAm:    settings.taglineAm,
    phone:        settings.phone,
    email:        settings.email,
    address:      settings.address,
    workingHours: settings.workingHours,
    socialMedia:  settings.socialMedia,
    branches:     settings.branches || []
  })
  console.log('✅ Settings seeded')

  console.log('\n🎉 Database seeded successfully!')
  mongoose.connection.close()
}

seed().catch(err => {
  console.error('❌ Seed error:', err)
  mongoose.connection.close()
  process.exit(1)
})
