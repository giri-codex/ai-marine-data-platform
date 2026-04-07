import mongoose from 'mongoose';

const dataApprovalSchema = new mongoose.Schema({
  dataRunId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'DataRun',
    default: null
  },
  requestedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  },
  approvedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  },
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected', 'processing', 'completed', 'failed'],
    default: 'pending'
  },
  comments: {
    type: String,
    default: null
  },
  requestedAt: {
    type: Date,
    default: Date.now
  },
  resolvedAt: {
    type: Date,
    default: null
  }
}, {
  timestamps: true
});

dataApprovalSchema.index({ status: 1 });

export default mongoose.model('DataApproval', dataApprovalSchema);
