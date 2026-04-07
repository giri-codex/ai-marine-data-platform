import express from 'express';
import DataApproval from '../models/DataApproval.js';

const router = express.Router();

// @route   GET /api/v1/data-approvals
// @desc    Get all approvals
router.get('/', async (req, res, next) => {
  try {
    const { limit = 10 } = req.query;
    const approvals = await DataApproval.find()
      .sort({ requestedAt: -1 })
      .limit(parseInt(limit));

    res.json({ success: true, data: approvals });
  } catch (error) {
    next(error);
  }
});

// @route   POST /api/v1/data-approvals
// @desc    Create an approval request
router.post('/', async (req, res, next) => {
  try {
    const approval = await DataApproval.create(req.body);
    res.status(201).json({ success: true, data: approval });
  } catch (error) {
    next(error);
  }
});

export default router;
