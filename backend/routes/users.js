const express = require('express');
const User = require('../models/User');
const Review = require('../models/Review');
const Watchlist = require('../models/Watchlist');
const { authenticateToken, requireOwnershipOrAdmin } = require('../middleware/auth');
const { validateUserUpdate, validateObjectId, validatePagination } = require('../middleware/validation');

const router = express.Router();

// @route   GET /api/users/:id
// @desc    Get user profile
// @access  Public
router.get('/:id', validateObjectId('id'), async (req, res) => {
  try {
    const user = await User.findById(req.params.id)
      .populate('reviewCount')
      .populate('watchlistCount');

    if (!user || !user.isActive) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Get user's recent reviews
    const recentReviews = await Review.find({
      user: user._id,
      isActive: true
    })
      .populate('movie', 'title posterUrl releaseYear')
      .sort({ createdAt: -1 })
      .limit(5);

    // Get user's watchlist stats
    const watchlistStats = await Watchlist.getUserStats(user._id);

    res.json({
      success: true,
      data: {
        user: {
          id: user._id,
          username: user.username,
          profilePicture: user.profilePicture,
          bio: user.bio,
          joinDate: user.joinDate,
          preferences: user.preferences,
          reviewCount: user.reviewCount,
          watchlistCount: user.watchlistCount
        },
        recentReviews,
        watchlistStats
      }
    });
  } catch (error) {
    console.error('Get user profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch user profile',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// @route   PUT /api/users/:id
// @desc    Update user profile
// @access  Private (Owner only)
router.put('/:id', validateObjectId('id'), authenticateToken, requireOwnershipOrAdmin, validateUserUpdate, async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user || !user.isActive) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Check for duplicate username/email if being updated
    if (req.body.username || req.body.email) {
      const existingUser = await User.findOne({
        $or: [
          ...(req.body.username ? [{ username: req.body.username }] : []),
          ...(req.body.email ? [{ email: req.body.email }] : [])
        ],
        _id: { $ne: user._id }
      });

      if (existingUser) {
        return res.status(400).json({
          success: false,
          message: existingUser.username === req.body.username 
            ? 'Username already taken' 
            : 'Email already registered'
        });
      }
    }

    // Update user
    Object.assign(user, req.body);
    await user.save();

    res.json({
      success: true,
      message: 'Profile updated successfully',
      data: {
        user: {
          id: user._id,
          username: user.username,
          email: user.email,
          profilePicture: user.profilePicture,
          bio: user.bio,
          preferences: user.preferences
        }
      }
    });
  } catch (error) {
    console.error('Update user profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update profile',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// @route   GET /api/users/:id/reviews
// @desc    Get user's reviews with pagination
// @access  Public
router.get('/:id/reviews', validateObjectId('id'), validatePagination, async (req, res) => {
  try {
    const { page = 1, limit = 10, sortBy = 'createdAt', sortOrder = 'desc' } = req.query;

    const user = await User.findById(req.params.id);
    if (!user || !user.isActive) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    const reviews = await Review.find({
      user: user._id,
      isActive: true
    })
      .populate('movie', 'title posterUrl releaseYear')
      .sort({ [sortBy]: sortOrder === 'desc' ? -1 : 1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    const total = await Review.countDocuments({
      user: user._id,
      isActive: true
    });

    res.json({
      success: true,
      data: {
        reviews,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(total / limit),
          totalReviews: total,
          hasNext: page < Math.ceil(total / limit),
          hasPrev: page > 1
        }
      }
    });
  } catch (error) {
    console.error('Get user reviews error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch user reviews',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// @route   GET /api/users/:id/stats
// @desc    Get user's review and watchlist statistics
// @access  Public
router.get('/:id/stats', validateObjectId('id'), async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user || !user.isActive) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Get review statistics
    const reviewStats = await Review.aggregate([
      { $match: { user: user._id, isActive: true } },
      {
        $group: {
          _id: null,
          totalReviews: { $sum: 1 },
          averageRating: { $avg: '$rating' },
          ratingDistribution: {
            $push: '$rating'
          }
        }
      }
    ]);

    // Get watchlist statistics
    const watchlistStats = await Watchlist.getUserStats(user._id);

    // Get favorite genres from reviews
    const favoriteGenres = await Review.aggregate([
      { $match: { user: user._id, isActive: true } },
      { $lookup: { from: 'movies', localField: 'movie', foreignField: '_id', as: 'movie' } },
      { $unwind: '$movie' },
      { $unwind: '$movie.genre' },
      {
        $group: {
          _id: '$movie.genre',
          count: { $sum: 1 }
        }
      },
      { $sort: { count: -1 } },
      { $limit: 5 }
    ]);

    res.json({
      success: true,
      data: {
        reviewStats: reviewStats[0] || {
          totalReviews: 0,
          averageRating: 0,
          ratingDistribution: []
        },
        watchlistStats,
        favoriteGenres
      }
    });
  } catch (error) {
    console.error('Get user stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch user statistics',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// @route   DELETE /api/users/:id
// @desc    Delete user account (soft delete)
// @access  Private (Owner or Admin)
router.delete('/:id', validateObjectId('id'), authenticateToken, requireOwnershipOrAdmin, async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Soft delete user
    user.isActive = false;
    await user.save();

    // Also soft delete user's reviews
    await Review.updateMany(
      { user: user._id },
      { isActive: false }
    );

    // Also soft delete user's watchlist items
    await Watchlist.updateMany(
      { user: user._id },
      { isActive: false }
    );

    res.json({
      success: true,
      message: 'Account deleted successfully'
    });
  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete account',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// @route   GET /api/users
// @desc    Get all users (admin only)
// @access  Private (Admin)
router.get('/', authenticateToken, requireOwnershipOrAdmin, validatePagination, async (req, res) => {
  try {
    const { page = 1, limit = 20, sortBy = 'joinDate', sortOrder = 'desc' } = req.query;

    const skip = (page - 1) * limit;
    const sort = { [sortBy]: sortOrder === 'desc' ? -1 : 1 };

    const users = await User.find({ isActive: true })
      .select('-password')
      .sort(sort)
      .skip(skip)
      .limit(parseInt(limit));

    const total = await User.countDocuments({ isActive: true });

    res.json({
      success: true,
      data: {
        users,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(total / limit),
          totalUsers: total,
          hasNext: page < Math.ceil(total / limit),
          hasPrev: page > 1
        }
      }
    });
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch users',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

module.exports = router;
