import express from 'express';
import fs from 'fs';
import path from 'path';
import Dataset from '../models/Dataset.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

// @route   GET /api/v1/datasets
// @desc    Get all datasets for current user (or all for admin)
// @access  Private
router.get('/', protect, async (req, res, next) => {
  try {
    const { type, status, search, page = 1, limit = 20 } = req.query;

    const query = {};
    
    // Non-admins can only see their own datasets
    if (req.user.role !== 'admin') {
      query.userId = req.user._id;
    }

    if (type) query.type = type;
    if (status) query.status = status;
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    const total = await Dataset.countDocuments(query);
    const datasets = await Dataset.find(query)
      .populate('userId', 'name email')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    res.json({
      success: true,
      data: datasets,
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

// @route   GET /api/v1/datasets/:id
// @desc    Get single dataset
// @access  Private
router.get('/:id', protect, async (req, res, next) => {
  try {
    const dataset = await Dataset.findById(req.params.id)
      .populate('userId', 'name email');

    if (!dataset) {
      return res.status(404).json({
        success: false,
        error: 'Dataset not found'
      });
    }

    // Check ownership (unless admin)
    if (req.user.role !== 'admin' && 
        dataset.userId._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        error: 'Not authorized to access this dataset'
      });
    }

    res.json({
      success: true,
      data: dataset
    });
  } catch (error) {
    next(error);
  }
});

// @route   PUT /api/v1/datasets/:id
// @desc    Update dataset
// @access  Private
router.put('/:id', protect, async (req, res, next) => {
  try {
    let dataset = await Dataset.findById(req.params.id);

    if (!dataset) {
      return res.status(404).json({
        success: false,
        error: 'Dataset not found'
      });
    }

    // Check ownership
    if (req.user.role !== 'admin' && 
        dataset.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        error: 'Not authorized to update this dataset'
      });
    }

    const { name, description, tags, location } = req.body;

    dataset = await Dataset.findByIdAndUpdate(
      req.params.id,
      { name, description, tags, location },
      { new: true, runValidators: true }
    );

    res.json({
      success: true,
      data: dataset
    });
  } catch (error) {
    next(error);
  }
});

// @route   DELETE /api/v1/datasets/:id
// @desc    Delete dataset
// @access  Private
router.delete('/:id', protect, async (req, res, next) => {
  try {
    const dataset = await Dataset.findById(req.params.id);

    if (!dataset) {
      return res.status(404).json({
        success: false,
        error: 'Dataset not found'
      });
    }

    // Check ownership
    if (req.user.role !== 'admin' && 
        dataset.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        error: 'Not authorized to delete this dataset'
      });
    }

    // Delete file if it exists locally
    if (dataset.fileUrl && dataset.fileUrl.startsWith('/uploads/')) {
      const filePath = path.join(process.cwd(), dataset.fileUrl);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    }

    await dataset.deleteOne();

    res.json({
      success: true,
      message: 'Dataset deleted successfully'
    });
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/v1/datasets/:id/download
// @desc    Download dataset file
// @access  Private
router.get('/:id/download', protect, async (req, res, next) => {
  try {
    const dataset = await Dataset.findById(req.params.id);

    if (!dataset) {
      return res.status(404).json({
        success: false,
        error: 'Dataset not found'
      });
    }

    // Check ownership
    if (req.user.role !== 'admin' && 
        dataset.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        error: 'Not authorized to download this dataset'
      });
    }

    const filePath = path.join(process.cwd(), dataset.fileUrl);
    
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({
        success: false,
        error: 'File not found'
      });
    }

    res.download(filePath, dataset.name);
  } catch (error) {
    next(error);
  }
});

export default router;
