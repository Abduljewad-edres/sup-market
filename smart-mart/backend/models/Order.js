const mongoose = require('mongoose')

const orderItemSchema = new mongoose.Schema({
  productId: { type: mongoose.Schema.Types.Mixed },
  name:      { type: String, required: true },
  qty:       { type: Number, required: true },
  price:     { type: Number, required: true }
})

const orderSchema = new mongoose.Schema({
  trackingNumber: { type: String, unique: true },
  customerName:   { type: String, required: true },
  phone:          { type: String, required: true },
  address:        { type: String, required: true },
  items:          [orderItemSchema],
  total:          { type: Number, required: true },
  paymentMethod:  { type: String, default: 'Cash on Delivery' },
  paymentReceipt: { type: String, default: '' },
  status: {
    type: String,
    enum: ['pending', 'processing', 'shipped', 'delivered', 'cancelled'],
    default: 'pending'
  },
  notes: { type: String, default: '' }
}, { timestamps: true })

// Auto-generate tracking number before saving
orderSchema.pre('save', async function (next) {
  if (!this.trackingNumber) {
    const count = await mongoose.model('Order').countDocuments()
    this.trackingNumber = 'SM-' + String(count + 1).padStart(5, '0')
  }
  next()
})

module.exports = mongoose.model('Order', orderSchema)
