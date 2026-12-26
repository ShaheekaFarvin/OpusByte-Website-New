import mongoose from 'mongoose';

const contentSchema = new mongoose.Schema({
  type: { type: String, enum: ['hero', 'services', 'projects', 'team', 'testimonials'], required: true, index: true },
  data: { type: mongoose.Schema.Types.Mixed, required: true },
  status: { type: String, enum: ['draft', 'published'], default: 'draft', index: true },
  order: { type: Number, default: 0, index: true },
  singletonKey: { type: String, default: null },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin' },
  updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin' }
}, { timestamps: true, minimize: false });

contentSchema.index({ type: 1, order: 1, createdAt: 1 });
contentSchema.index({ type: 1, singletonKey: 1 }, { unique: true, partialFilterExpression: { singletonKey: { $type: 'string' } } });

export default mongoose.model('Content', contentSchema);
