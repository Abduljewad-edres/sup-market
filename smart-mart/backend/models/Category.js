const mongoose = require('mongoose')

const categorySchema = new mongoose.Schema({
  name:   { type: String, required: true, unique: true },
  nameAm: { type: String, default: '' },
  nameOr: { type: String, default: '' },
  icon:   { type: String, default: '' },
  color:  { type: String, default: '#16a34a' },
  count:  { type: Number, default: 0 }
}, { timestamps: true })

module.exports = mongoose.model('Category', categorySchema)
