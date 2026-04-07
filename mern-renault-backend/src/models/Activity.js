import mongoose from 'mongoose'

const activitySchema = new mongoose.Schema({
  actor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  action: { type: String, required: true },
  targetType: { type: String, required: true },
  targetId: { type: String, required: true },
  meta: { type: Object, default: {} }
}, { timestamps: true })

const Activity = mongoose.model('Activity', activitySchema)
export default Activity
