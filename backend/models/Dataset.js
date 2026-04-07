import mongoose from 'mongoose';

const datasetSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  name: {
    type: String,
    required: [true, 'Dataset name is required'],
    trim: true,
    maxlength: [200, 'Name cannot exceed 200 characters']
  },
  type: {
    type: String,
    enum: ['ocean', 'fish', 'otolith', 'edna', 'csv', 'image', 'fasta'],
    required: true
  },
  location: {
    type: {
      type: String,
      enum: ['Point'],
      default: 'Point'
    },
    coordinates: {
      type: [Number],
      default: [0, 0]
    },
    name: String
  },
  description: {
    type: String,
    maxlength: [1000, 'Description cannot exceed 1000 characters']
  },
  fileUrl: {
    type: String,
    required: true
  },
  fileSize: {
    type: Number,
    default: 0
  },
  mimeType: {
    type: String
  },
  parsedData: {
    columns: [String],
    rowCount: Number,
    detectedParams: [String],
    sampleRows: [mongoose.Schema.Types.Mixed],
    summary: mongoose.Schema.Types.Mixed
  },
  status: {
    type: String,
    enum: ['processing', 'completed', 'failed'],
    default: 'processing'
  },
  tags: [String],
  metadata: mongoose.Schema.Types.Mixed
}, {
  timestamps: true
});

// Index for geospatial queries
datasetSchema.index({ 'location': '2dsphere' });
datasetSchema.index({ userId: 1, createdAt: -1 });

export default mongoose.model('Dataset', datasetSchema);
