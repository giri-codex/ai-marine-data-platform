import express from 'express';
import fs from 'fs';
import path from 'path';
import { protect } from '../middleware/auth.js';
import uploadMiddleware from '../middleware/upload.js';
import Dataset from '../models/Dataset.js';
import { parseCSV, parseFASTA } from '../utils/parser.js';

const router = express.Router();

// Ensure uploads directory exists
const uploadsDir = 'uploads';
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// @route   POST /api/v1/upload
// @desc    Upload and parse file
// @access  Private
router.post('/', protect, uploadMiddleware.single('file'), async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        error: 'Please upload a file'
      });
    }

    const { originalname, filename, path: filePath, size, mimetype } = req.file;
    const { name, description, location, type: dataType } = req.body;

    // Determine file type and parse accordingly
    const ext = path.extname(originalname).toLowerCase();
    let parsedData = null;
    let detectedType = dataType || 'csv';

    try {
      if (['.csv', '.txt'].includes(ext)) {
        parsedData = await parseCSV(filePath);
        detectedType = 'csv';
      } else if (['.fasta', '.fa', '.fastq', '.fq'].includes(ext)) {
        parsedData = await parseFASTA(filePath);
        detectedType = 'edna';
      } else if (['.jpg', '.jpeg', '.png', '.gif'].includes(ext)) {
        detectedType = 'image';
        parsedData = {
          type: 'image',
          format: ext,
          size
        };
      }
    } catch (parseError) {
      console.error('Parse error:', parseError);
    }

    // Parse location if provided
    let locationData = null;
    if (location) {
      try {
        const loc = typeof location === 'string' ? JSON.parse(location) : location;
        locationData = {
          type: 'Point',
          coordinates: [loc.lng || 0, loc.lat || 0],
          name: loc.name || ''
        };
      } catch (e) {
        // Ignore location parse errors
      }
    }

    // Create dataset record
    const dataset = await Dataset.create({
      userId: req.user._id,
      name: name || originalname,
      type: detectedType,
      location: locationData,
      description,
      fileUrl: `/uploads/${filename}`,
      fileSize: size,
      mimeType: mimetype,
      parsedData: parsedData ? {
        columns: parsedData.columns,
        rowCount: parsedData.rowCount,
        detectedParams: parsedData.detectedParams?.map(p => p.displayName) || [],
        sampleRows: parsedData.sampleRows,
        summary: parsedData.summary
      } : null,
      status: parsedData ? 'completed' : 'processing'
    });

    // Emit socket event
    const io = req.app.get('io');
    io.emit('new-upload', {
      userId: req.user._id,
      datasetId: dataset._id,
      name: dataset.name,
      type: dataset.type
    });

    res.status(201).json({
      success: true,
      data: dataset,
      parsedData
    });
  } catch (error) {
    next(error);
  }
});

// @route   POST /api/v1/upload/analyze
// @desc    Analyze uploaded file without saving
// @access  Private
router.post('/analyze', protect, uploadMiddleware.single('file'), async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        error: 'Please upload a file'
      });
    }

    const { path: filePath, originalname, size, mimetype } = req.file;
    const ext = path.extname(originalname).toLowerCase();

    let parsedData = null;
    let fileType = 'unknown';

    try {
      if (['.csv', '.txt'].includes(ext)) {
        parsedData = await parseCSV(filePath);
        fileType = 'csv';
      } else if (['.fasta', '.fa', '.fastq', '.fq'].includes(ext)) {
        parsedData = await parseFASTA(filePath);
        fileType = 'fasta';
      }
    } catch (parseError) {
      console.error('Parse error:', parseError);
    }

    // Clean up temp file
    fs.unlink(filePath, (err) => {
      if (err) console.error('Error deleting temp file:', err);
    });

    res.json({
      success: true,
      data: {
        filename: originalname,
        size,
        mimeType: mimetype,
        type: fileType,
        analysis: parsedData
      }
    });
  } catch (error) {
    next(error);
  }
});

export default router;
