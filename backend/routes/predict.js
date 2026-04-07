import express from 'express';
import { protect } from '../middleware/auth.js';
import Prediction from '../models/Prediction.js';
import { calculatePrediction, classifyFishImage } from '../utils/mlModel.js';

const router = express.Router();

// @route   POST /api/v1/predict
// @desc    Run ML prediction for fish abundance
// @access  Private
router.post('/', protect, async (req, res, next) => {
  try {
    const { temperature, salinity, ph, oxygen, depth, turbidity, nutrients, location } = req.body;

    // Run prediction
    const result = calculatePrediction({
      temperature: parseFloat(temperature) || 26,
      salinity: parseFloat(salinity) || 34.5,
      ph: parseFloat(ph) || 8.1,
      oxygen: parseFloat(oxygen) || 6.5,
      depth: parseFloat(depth) || 50,
      turbidity: parseFloat(turbidity) || 3,
      nutrients: parseFloat(nutrients) || 40
    });

    // Save prediction
    const prediction = await Prediction.create({
      userId: req.user._id,
      type: 'fish-abundance',
      inputParams: {
        temperature,
        salinity,
        ph,
        oxygen,
        depth,
        turbidity,
        nutrients,
        location
      },
      result
    });

    // Emit socket event
    const io = req.app.get('io');
    io.to(`user_${req.user._id}`).emit('prediction-complete', {
      predictionId: prediction._id,
      result
    });

    res.json({
      success: true,
      data: {
        id: prediction._id,
        ...result,
        inputParams: prediction.inputParams,
        createdAt: prediction.createdAt
      }
    });
  } catch (error) {
    next(error);
  }
});

// @route   POST /api/v1/predict/classify-image
// @desc    Classify fish species from image
// @access  Private
router.post('/classify-image', protect, async (req, res, next) => {
  try {
    const { imageUrl, imageBase64 } = req.body;

    if (!imageUrl && !imageBase64) {
      return res.status(400).json({
        success: false,
        error: 'Please provide an image URL or base64 data'
      });
    }

    // Run classification (mock)
    const result = classifyFishImage(imageUrl || imageBase64);

    // Save prediction
    const prediction = await Prediction.create({
      userId: req.user._id,
      type: 'species-classification',
      inputParams: { imageUrl },
      result: {
        species: [result.primary.name],
        predictions: [result.primary, ...result.alternatives],
        confidence: result.primary.confidence
      }
    });

    res.json({
      success: true,
      data: {
        id: prediction._id,
        primary: result.primary,
        alternatives: result.alternatives,
        processingTime: result.processingTime,
        modelVersion: result.modelVersion
      }
    });
  } catch (error) {
    next(error);
  }
});

// @route   POST /api/v1/predict/analyze-edna
// @desc    Analyze eDNA sequences
// @access  Private
router.post('/analyze-edna', protect, async (req, res, next) => {
  try {
    const { sequences, fastaData } = req.body;

    // Mock eDNA analysis
    const otuCount = Math.floor(50 + Math.random() * 150);
    const result = {
      otuCount,
      totalSequences: sequences?.length || 1000 + Math.floor(Math.random() * 5000),
      qualityScore: 0.85 + Math.random() * 0.12,
      clusters: Array.from({ length: Math.min(otuCount, 20) }, (_, i) => ({
        id: `OTU_${i + 1}`,
        size: Math.floor(20 + Math.random() * 200),
        taxonomy: {
          kingdom: 'Animalia',
          phylum: ['Chordata', 'Arthropoda', 'Mollusca'][Math.floor(Math.random() * 3)],
          class: ['Actinopterygii', 'Malacostraca', 'Cephalopoda'][Math.floor(Math.random() * 3)]
        },
        confidence: 0.8 + Math.random() * 0.18
      })),
      diversity: {
        shannon: 3.2 + Math.random() * 1.5,
        simpson: 0.85 + Math.random() * 0.12,
        chao1: otuCount + Math.floor(Math.random() * 50)
      },
      phylogeny: {
        newickTree: '((A:0.1,B:0.2):0.3,(C:0.3,D:0.4):0.5);' // Mock tree
      }
    };

    // Save prediction
    const prediction = await Prediction.create({
      userId: req.user._id,
      type: 'edna-analysis',
      inputParams: { sequenceData: 'fasta_input' },
      result: {
        otuCount: result.otuCount,
        clusters: result.clusters
      }
    });

    res.json({
      success: true,
      data: {
        id: prediction._id,
        ...result
      }
    });
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/v1/predict/history
// @desc    Get prediction history for current user
// @access  Private
router.get('/history', protect, async (req, res, next) => {
  try {
    const { type, page = 1, limit = 20 } = req.query;

    const query = { userId: req.user._id };
    if (type) query.type = type;

    const total = await Prediction.countDocuments(query);
    const predictions = await Prediction.find(query)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    res.json({
      success: true,
      data: predictions,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/v1/predict/:id
// @desc    Get single prediction
// @access  Private
router.get('/:id', protect, async (req, res, next) => {
  try {
    const prediction = await Prediction.findById(req.params.id);

    if (!prediction) {
      return res.status(404).json({
        success: false,
        error: 'Prediction not found'
      });
    }

    // Check ownership
    if (prediction.userId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        error: 'Not authorized'
      });
    }

    res.json({
      success: true,
      data: prediction
    });
  } catch (error) {
    next(error);
  }
});

export default router;
