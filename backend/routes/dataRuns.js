import express from 'express';
import DataRun from '../models/DataRun.js';
import DataApproval from '../models/DataApproval.js';
import SystemLog from '../models/SystemLog.js';

const router = express.Router();

// ==================== DATA RUNS ====================

// @route   GET /api/v1/data-runs
// @desc    Get all data runs
router.get('/', async (req, res, next) => {
  try {
    const { status, type, limit = 50 } = req.query;
    const query = {};
    if (status) query.status = status;
    if (type) query.type = type;

    const dataRuns = await DataRun.find(query)
      .sort({ createdAt: -1 })
      .limit(parseInt(limit));

    res.json({ success: true, data: dataRuns });
  } catch (error) {
    next(error);
  }
});

// @route   POST /api/v1/data-runs
// @desc    Create a new data run
router.post('/', async (req, res, next) => {
  try {
    const dataRun = await DataRun.create(req.body);

    // Log system event
    await SystemLog.create({
      eventType: 'data_run_created',
      severity: 'info',
      message: `Data run "${dataRun.name}" created`,
      component: 'upload',
      metadata: { dataRunId: dataRun._id, type: dataRun.type }
    });

    // Emit socket event
    const io = req.app.get('io');
    if (io) io.emit('data-run-created', dataRun);

    res.status(201).json({ success: true, data: dataRun });
  } catch (error) {
    next(error);
  }
});

// @route   PATCH /api/v1/data-runs/:id
// @desc    Update data run status (approve/reject)
router.patch('/:id', async (req, res, next) => {
  try {
    const dataRun = await DataRun.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!dataRun) {
      return res.status(404).json({ success: false, error: 'Data run not found' });
    }

    // Log the action
    await SystemLog.create({
      eventType: `data_${req.body.status || 'updated'}`,
      severity: req.body.status === 'rejected' ? 'warning' : 'info',
      message: `Data run "${dataRun.name}" ${req.body.status || 'updated'}`,
      component: 'admin',
      metadata: { dataRunId: dataRun._id }
    });

    const io = req.app.get('io');
    if (io) io.emit('data-run-updated', dataRun);

    res.json({ success: true, data: dataRun });
  } catch (error) {
    next(error);
  }
});

export default router;
