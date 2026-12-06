const mongoose = require('mongoose')

const settingsSchema = new mongoose.Schema({
  storeName:    { type: String, default: 'Smart Mart' },
  storeNameAm:  { type: String, default: 'ስማርት ማርት' },
  tagline:      { type: String, default: 'Fresh. Fast. Affordable.' },
  taglineAm:    { type: String, default: 'ትኩስ። ፈጣን። ተቀጻጻሪ።' },
  phone:        { type: String, default: '' },
  email:        { type: String, default: '' },
  address:      { type: String, default: '' },
  workingHours: { type: String, default: '' },
  socialMedia: {
    facebook:  { type: String, default: '' },
    instagram: { type: String, default: '' },
    telegram:  { type: String, default: '' },
    twitter:   { type: String, default: '' }
  },
  branches: [
    {
      name:    { type: String },
      address: { type: String },
      phone:   { type: String }
    }
  ]
}, { timestamps: true })

module.exports = mongoose.model('Settings', settingsSchema)
