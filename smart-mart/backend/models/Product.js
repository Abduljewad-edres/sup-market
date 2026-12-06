const mongoose = require('mongoose')

const productSchema = new mongoose.Schema({
  name:        { type: String, required: true },
  nameAm:      { type: String, default: '' },
  nameOr:      { type: String, default: '' },
  category:    { type: String, required: true },
  brand:       { type: String, default: '' },
  price:       { type: Number, required: true },
  discount:    { type: Number, default: 0 },
  stock:       { type: Number, default: 0 },
  rating:      { type: Number, default: 4.0 },
  reviews:     { type: Number, default: 0 },
  image:       { type: String, default: '' },
  images:      [{ type: String }],
  description: { type: String, default: '' },
  featured:    { type: Boolean, default: false },
  todaysDeal:  { type: Boolean, default: false },
  nutrition:   { type: mongoose.Schema.Types.Mixed, default: null }
}, { timestamps: true })

module.exports = mongoose.model('Product', productSchema)
