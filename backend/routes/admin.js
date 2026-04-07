import express from 'express';
import User from '../models/User.js';
import Dataset from '../models/Dataset.js';
import Prediction from '../models/Prediction.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

// Protect all routes - admin only
router.use(protect);
router.use(authorize('admin'));

// @route   GET /api/v1/admin/users
// @desc    Get all users
// @access  Admin
router.get('/users', async (req, res, next) => {
  try {
    const { status, role, search, page = 1, limit = 20 } = req.query;

    const query = {};
    
    if (status) query.status = status;
    if (role) query.role = role;
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }

    const total = await User.countDocuments(query);
    const users = await User.find(query)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    res.json({
      success: true,
      data: users,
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

// @route   GET /api/v1/admin/users/:id
// @desc    Get single user
// @access  Admin
router.get('/users/:id', async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }

    // Get user's datasets count
    const datasetsCount = await Dataset.countDocuments({ userId: user._id });
    const predictionsCount = await Prediction.countDocuments({ userId: user._id });

    res.json({
      success: true,
      data: {
        ...user.toObject(),
        datasetsCount,
        predictionsCount
      }
    });
  } catch (error) {
    next(error);
  }
});

// @route   PATCH /api/v1/admin/users/:id
// @desc    Update user (approve, deny, change role)
// @access  Admin
router.patch('/users/:id', async (req, res, next) => {
  try {
    const { status, role } = req.body;

    const updateData = {};
    if (status) updateData.status = status;
    if (role) updateData.role = role;

    const user = await User.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    );

    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }

    // Emit socket event for real-time update
    const io = req.app.get('io');
    io.emit('user-updated', { userId: user._id, status: user.status, role: user.role });

    res.json({
      success: true,
      data: user
    });
  } catch (error) {
    next(error);
  }
});

// @route   DELETE /api/v1/admin/users/:id
// @desc    Delete user
// @access  Admin
router.delete('/users/:id', async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }

    // Don't allow deleting self
    if (user._id.toString() === req.user._id.toString()) {
      return res.status(400).json({
        success: false,
        error: 'Cannot delete your own account'
      });
    }

    // Delete user's datasets
    await Dataset.deleteMany({ userId: user._id });
    await Prediction.deleteMany({ userId: user._id });
    await user.deleteOne();

    res.json({
      success: true,
      message: 'User deleted successfully'
    });
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/v1/admin/stats
// @desc    Get admin dashboard stats
// @access  Admin
router.get('/stats', async (req, res, next) => {
  try {
    const [
      totalUsers,
      activeUsers,
      pendingUsers,
      totalDatasets,
      totalPredictions
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ status: 'active' }),
      User.countDocuments({ status: 'pending' }),
      Dataset.countDocuments(),
      Prediction.countDocuments()
    ]);

    // Recent activity
    const recentUsers = await User.find()
      .sort({ createdAt: -1 })
      .limit(5)
      .select('name email createdAt status');

    const recentDatasets = await Dataset.find()
      .sort({ createdAt: -1 })
      .limit(5)
      .populate('userId', 'name email');

    // User growth (last 7 days)
    const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const userGrowth = await User.aggregate([
      { $match: { createdAt: { $gte: weekAgo } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          count: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    res.json({
      success: true,
      data: {
        users: {
          total: totalUsers,
          active: activeUsers,
          pending: pendingUsers
        },
        datasets: totalDatasets,
        predictions: totalPredictions,
        recentUsers,
        recentDatasets,
        userGrowth
      }
    });
  } catch (error) {
    next(error);
  }
});

export default router;
