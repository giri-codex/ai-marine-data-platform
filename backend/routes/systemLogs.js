import express from 'express';
import SystemLog from '../models/SystemLog.js';

const router = express.Router();

// @route   GET /api/v1/system-logs
// @desc    Get system logs
router.get('/', async (req, res, next) => {
  try {
    const { limit = 15, severity } = req.query;
    const query = {};
    if (severity) query.severity = severity;

    const logs = await SystemLog.find(query)
      .sort({ createdAt: -1 })
      .limit(parseInt(limit));

    res.json({ success: true, data: logs });
  } catch (error) {
    next(error);
  }
});

// @route   POST /api/v1/system-logs
// @desc    Create a system log
router.post('/', async (req, res, next) => {
  try {
    const log = await SystemLog.create(req.body);
    const io = req.app.get('io');
    if (io) io.emit('system-log', log);
    res.status(201).json({ success: true, data: log });
  } catch (error) {
    next(error);
  }
});

export default router;
