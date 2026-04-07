import mongoose from 'mongoose'

const adSchema = new mongoose.Schema({
  title:  { type: String, required: true, trim: true },
  car:    { type: mongoose.Schema.Types.ObjectId, ref: 'Car', required: true },
  seller: { type: String, default: 'Admin' },
  price:  { type: Number, required: true, min: 0 },

  status: { type: String, enum: ['active', 'reserved', 'sold', 'archived'], default: 'active' },

  rentedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  rentedAt: { type: Date, default: null }
}, { timestamps: true })

export default mongoose.model('Ad', adSchema)
