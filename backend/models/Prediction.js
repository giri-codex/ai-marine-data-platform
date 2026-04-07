import mongoose from 'mongoose';

const predictionSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  type: {
    type: String,
    enum: ['fish-abundance', 'biodiversity', 'ecosystem-health', 'species-classification', 'edna-analysis'],
    required: true
  },
  inputParams: {
    temperature: Number,
    salinity: Number,
    ph: Number,
    oxygen: Number,
    depth: Number,
    turbidity: Number,
    nutrients: Number,
    location: {
      lat: Number,
      lng: Number,
      name: String
    },
    imageUrl: String,
    sequenceData: String
  },
  result: {
    fishCount: Number,
    diversity: Number,
    biomass: Number,
    confidence: Number,
    status: String,
    diversityStatus: String,
    species: [String],
    predictions: [mongoose.Schema.Types.Mixed],
    otuCount: Number,
    clusters: [mongoose.Schema.Types.Mixed]
  },
  modelVersion: {
    type: String,
    default: '1.0.0'
  }
}, {
  timestamps: true
});

predictionSchema.index({ userId: 1, createdAt: -1 });

export default mongoose.model('Prediction', predictionSchema);
