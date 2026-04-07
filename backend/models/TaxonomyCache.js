import mongoose from 'mongoose';

const taxonomyCacheSchema = new mongoose.Schema({
  scientificName: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    lowercase: true
  },
  commonName: {
    type: String,
    trim: true
  },
  family: String,
  order: String,
  class: String,
  phylum: String,
  kingdom: String,
  iucnStatus: {
    type: String,
    enum: ['LC', 'NT', 'VU', 'EN', 'CR', 'EW', 'EX', 'DD', 'NE', null],
    default: null
  },
  imageUrl: String,
  thumbnailUrl: String,
  details: {
    habitat: String,
    distribution: String,
    maxSize: String,
    diet: String,
    description: String,
    boldBin: String,
    ncbiTaxId: String
  },
  source: {
    type: String,
    enum: ['bold', 'ncbi', 'gbif', 'manual'],
    default: 'bold'
  },
  lastUpdated: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

taxonomyCacheSchema.index({ scientificName: 'text', commonName: 'text' });

export default mongoose.model('TaxonomyCache', taxonomyCacheSchema);
