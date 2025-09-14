const express = require('express');
const Watchlist = require('../models/Watchlist');
const Movie = require('../models/Movie');
const { authenticateToken, requireOwnershipOrAdmin } = require('../middleware/auth');
const { validateWatchlistItem, validateObjectId, validatePagination } = require('../middleware/validation');

const router = express.Router();

// @route   GET /api/watchlist/:userId
// @desc    Get user's watchlist
// @access  Private (Owner only)
router.get('/:userId', validateObjectId('userId'), authenticateToken, requireOwnershipOrAdmin, validatePagination, async (req, res) => {
  try {
    const { page = 1, limit = 20, status, sortBy = 'createdAt', sortOrder = 'desc' } = req.query;

    const result = await Watchlist.getUserWatchlist(
      req.params.userId,
      parseInt(page),
      parseInt(limit),
      status,
      sortBy,
      sortOrder
    );

    res.json({
      success: true,
      data: result
    });
  } catch (error) {
    console.error('Get watchlist error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch watchlist',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// @route   POST /api/watchlist/:userId
// @desc    Add movie to user's watchlist
// @access  Private (Owner only)
router.post('/:userId', validateObjectId('userId'), authenticateToken, requireOwnershipOrAdmin, validateWatchlistItem, async (req, res) => {
  try {
    const { movieId, status, priority, notes } = req.body;

    // Validate movie ID
    if (!movieId || !movieId.match(/^[0-9a-fA-F]{24}$/)) {
      return res.status(400).json({
        success: false,
        message: 'Valid movie ID is required'
      });
    }

    // Check if movie exists
    const movie = await Movie.findById(movieId);
    if (!movie || !movie.isActive) {
      return res.status(404).json({
        success: false,
        message: 'Movie not found'
      });
    }

    // Check if movie is already in watchlist
    const existingItem = await Watchlist.findOne({
      user: req.params.userId,
      movie: movieId,
      isActive: true
    });

    if (existingItem) {
      return res.status(400).json({
        success: false,
        message: 'Movie is already in your watchlist'
      });
    }

    // Create watchlist item
    const watchlistItem = new Watchlist({
      user: req.params.userId,
      movie: movieId,
      status: status || 'Want to Watch',
      priority: priority || 'Medium',
      notes: notes || ''
    });

    await watchlistItem.save();
    await watchlistItem.populate('movie', 'title posterUrl releaseYear genre rating duration');

    res.status(201).json({
      success: true,
      message: 'Movie added to watchlist successfully',
      data: { watchlistItem }
    });
  } catch (error) {
    console.error('Add to watchlist error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to add movie to watchlist',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// @route   PUT /api/watchlist/:userId/:movieId
// @desc    Update watchlist item
// @access  Private (Owner only)
router.put('/:userId/:movieId', validateObjectId('userId'), validateObjectId('movieId'), authenticateToken, requireOwnershipOrAdmin, validateWatchlistItem, async (req, res) => {
  try {
    const watchlistItem = await Watchlist.findOne({
      user: req.params.userId,
      movie: req.params.movieId,
      isActive: true
    });

    if (!watchlistItem) {
      return res.status(404).json({
        success: false,
        message: 'Watchlist item not found'
      });
    }

    // Update watchlist item
    Object.assign(watchlistItem, req.body);
    
    // If marking as watched, set watched date
    if (req.body.status === 'Watched' && !watchlistItem.watchedDate) {
      watchlistItem.watchedDate = new Date();
    }

    await watchlistItem.save();
    await watchlistItem.populate('movie', 'title posterUrl releaseYear genre rating duration');

    res.json({
      success: true,
      message: 'Watchlist item updated successfully',
      data: { watchlistItem }
    });
  } catch (error) {
    console.error('Update watchlist item error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update watchlist item',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// @route   DELETE /api/watchlist/:userId/:movieId
// @desc    Remove movie from user's watchlist
// @access  Private (Owner only)
router.delete('/:userId/:movieId', validateObjectId('userId'), validateObjectId('movieId'), authenticateToken, requireOwnershipOrAdmin, async (req, res) => {
  try {
    const watchlistItem = await Watchlist.findOne({
      user: req.params.userId,
      movie: req.params.movieId,
      isActive: true
    });

    if (!watchlistItem) {
      return res.status(404).json({
        success: false,
        message: 'Watchlist item not found'
      });
    }

    // Soft delete
    watchlistItem.isActive = false;
    await watchlistItem.save();

    res.json({
      success: true,
      message: 'Movie removed from watchlist successfully'
    });
  } catch (error) {
    console.error('Remove from watchlist error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to remove movie from watchlist',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// @route   GET /api/watchlist/:userId/stats
// @desc    Get user's watchlist statistics
// @access  Private (Owner only)
router.get('/:userId/stats', validateObjectId('userId'), authenticateToken, requireOwnershipOrAdmin, async (req, res) => {
  try {
    const stats = await Watchlist.getUserStats(req.params.userId);

    // Get recently added items
    const recentItems = await Watchlist.find({
      user: req.params.userId,
      isActive: true
    })
      .populate('movie', 'title posterUrl releaseYear')
      .sort({ createdAt: -1 })
      .limit(5);

    // Get most watched genres
    const genreStats = await Watchlist.aggregate([
      { $match: { user: req.params.userId, isActive: true } },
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
        stats,
        recentItems,
        genreStats
      }
    });
  } catch (error) {
    console.error('Get watchlist stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch watchlist statistics',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// @route   POST /api/watchlist/:userId/:movieId/mark-watched
// @desc    Mark movie as watched with optional rating
// @access  Private (Owner only)
router.post('/:userId/:movieId/mark-watched', validateObjectId('userId'), validateObjectId('movieId'), authenticateToken, requireOwnershipOrAdmin, async (req, res) => {
  try {
    const { rating } = req.body;

    if (rating && (rating < 1 || rating > 5)) {
      return res.status(400).json({
        success: false,
        message: 'Rating must be between 1 and 5'
      });
    }

    const watchlistItem = await Watchlist.findOne({
      user: req.params.userId,
      movie: req.params.movieId,
      isActive: true
    });

    if (!watchlistItem) {
      return res.status(404).json({
        success: false,
        message: 'Watchlist item not found'
      });
    }

    await watchlistItem.markAsWatched(rating);
    await watchlistItem.populate('movie', 'title posterUrl releaseYear genre rating duration');

    res.json({
      success: true,
      message: 'Movie marked as watched successfully',
      data: { watchlistItem }
    });
  } catch (error) {
    console.error('Mark as watched error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to mark movie as watched',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

module.exports = router;
