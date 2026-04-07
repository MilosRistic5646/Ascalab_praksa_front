import mongoose from 'mongoose'

const CarSchema = new mongoose.Schema({
  brand: { type: String, required: true, trim: true },
  model: { type: String, required: true, trim: true },
  year: { type: Number },
  fuelType: { type: String },
  transmission: { type: String },
  mileage: { type: Number },
  features: [{ type: String }],
  description: { type: String },
  images: [{ type: String }],
  price: { type: Number, required: true }
}, {
  timestamps: true
})

export default mongoose.model('Car', CarSchema)
