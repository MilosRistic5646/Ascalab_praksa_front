import mongoose from 'mongoose'

const userSchema = new mongoose.Schema({
  name:      { type: String, required: true, trim: true },
  email:     { type: String, required: false, lowercase: true, trim: true, index: true },
  username:  { type: String, required: false, trim: true, index: true },
  password:      { type: String, required: false },
  passwordHash:  { type: String, required: false },
  role: { type: String, enum: ['user', 'admin'], default: 'user' }
}, { timestamps: true })

export default mongoose.model('User', userSchema)
