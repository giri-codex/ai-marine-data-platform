import mongoose from 'mongoose';

const dataRunSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  },
  name: {
    type: String,
    required: [true, 'Data run name is required'],
    trim: true
  },
  type: {
    type: String,
    enum: ['ocean', 'fish', 'edna', 'csv', 'otoliths', 'image', 'fasta'],
    default: 'ocean'
  },
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected', 'processing', 'completed', 'failed'],
    default: 'pending'
  },
  fileSize: {
    type: Number,
    default: 0
  },
  fileUrl: {
    type: String,
    default: null
  },
  recordsProcessed: {
    type: Number,
    default: 0
  },
  errorsCount: {
    type: Number,
    default: 0
  },
  startedAt: {
    type: Date,
    default: null
  },
  completedAt: {
    type: Date,
    default: null
  },
  metadata: {
    type: mongoose.Schema.Types.Mixed,
    default: {}
  }
}, {
  timestamps: true
});

dataRunSchema.index({ userId: 1, createdAt: -1 });
dataRunSchema.index({ status: 1 });

export default mongoose.model('DataRun', dataRunSchema);
