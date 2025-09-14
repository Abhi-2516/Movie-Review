const express = require('express');
const Movie = require('../models/Movie');
const Review = require('../models/Review');
const { authenticateToken, requireAdmin, optionalAuth } = require('../middleware/auth');
const { validateMovie, validateObjectId, validatePagination, validateMovieFilters } = require('../middleware/validation');

const router = express.Router();

// @route   GET /api/movies
// @desc    Get all movies with pagination and filtering
// @access  Public
router.get('/', validatePagination, validateMovieFilters, async (req, res) => {
  try {
    const {
      page = 1,
      limit = 20,
      sortBy = 'createdAt',
      sortOrder = 'desc',
      genre,
      year,
      minRating,
      maxRating,
      search
    } = req.query;

    const skip = (page - 1) * limit;
    const sort = { [sortBy]: sortOrder === 'desc' ? -1 : 1 };

    // Build filter object
    const filter = { isActive: true };

    if (genre) {
      filter.genre = genre;
    }

    if (year) {
      filter.releaseYear = parseInt(year);
    }

    if (minRating || maxRating) {
      filter['rating.average'] = {};
      if (minRating) filter['rating.average'].$gte = parseFloat(minRating);
      if (maxRating) filter['rating.average'].$lte = parseFloat(maxRating);
    }

    if (search) {
      filter.$text = { $search: search };
    }

    // Execute query
    const movies = await Movie.find(filter)
      .select('title posterUrl releaseYear genre rating duration director')
      .sort(sort)
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Movie.countDocuments(filter);

    res.json({
      success: true,
      data: {
        movies,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(total / limit),
          totalMovies: total,
          hasNext: page < Math.ceil(total / limit),
          hasPrev: page > 1
        }
      }
    });
  } catch (error) {
    console.error('Get movies error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch movies',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// @route   GET /api/movies/featured
// @desc    Get featured movies (highly rated, recent)
// @access  Public
router.get('/featured', async (req, res) => {
  try {
    const { limit = 10 } = req.query;

    // Get highly rated movies with at least 10 reviews
    const featuredMovies = await Movie.find({
      isActive: true,
      'rating.count': { $gte: 10 },
      'rating.average': { $gte: 4.0 }
    })
      .select('title posterUrl releaseYear genre rating')
      .sort({ 'rating.average': -1, 'rating.count': -1 })
      .limit(parseInt(limit));

    // Get recent movies if we don't have enough featured
    if (featuredMovies.length < limit) {
      const recentMovies = await Movie.find({
        isActive: true,
        _id: { $nin: featuredMovies.map(m => m._id) }
      })
        .select('title posterUrl releaseYear genre rating')
        .sort({ releaseYear: -1 })
        .limit(parseInt(limit) - featuredMovies.length);

      featuredMovies.push(...recentMovies);
    }

    res.json({
      success: true,
      data: { movies: featuredMovies }
    });
  } catch (error) {
    console.error('Get featured movies error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch featured movies',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// @route   GET /api/movies/trending
// @desc    Get trending movies (most reviewed recently)
// @access  Public
router.get('/trending', async (req, res) => {
  try {
    const { limit = 10 } = req.query;
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    // Get movies with most reviews in the last 30 days
    const trendingMovies = await Movie.aggregate([
      {
        $match: { isActive: true }
      },
      {
        $lookup: {
          from: 'reviews',
          localField: '_id',
          foreignField: 'movie',
          as: 'recentReviews',
          pipeline: [
            {
              $match: {
                createdAt: { $gte: thirtyDaysAgo },
                isActive: true
              }
            }
          ]
        }
      },
      {
        $addFields: {
          recentReviewCount: { $size: '$recentReviews' }
        }
      },
      {
        $match: {
          recentReviewCount: { $gt: 0 }
        }
      },
      {
        $sort: { recentReviewCount: -1, 'rating.average': -1 }
      },
      {
        $limit: parseInt(limit)
      },
      {
        $project: {
          title: 1,
          posterUrl: 1,
          releaseYear: 1,
          genre: 1,
          rating: 1,
          recentReviewCount: 1
        }
      }
    ]);

    res.json({
      success: true,
      data: { movies: trendingMovies }
    });
  } catch (error) {
    console.error('Get trending movies error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch trending movies',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// @route   GET /api/movies/:id
// @desc    Get a specific movie with reviews
// @access  Public
router.get('/:id', validateObjectId('id'), optionalAuth, async (req, res) => {
  try {
    const movie = await Movie.findById(req.params.id);
    
    if (!movie || !movie.isActive) {
      return res.status(404).json({
        success: false,
        message: 'Movie not found'
      });
    }

    // Get recent reviews
    const reviews = await Review.find({ movie: movie._id, isActive: true })
      .populate('user', 'username profilePicture')
      .sort({ createdAt: -1 })
      .limit(5);

    // Check if user has reviewed this movie
    let userReview = null;
    if (req.user) {
      userReview = await Review.findOne({
        movie: movie._id,
        user: req.user._id,
        isActive: true
      });
    }

    res.json({
      success: true,
      data: {
        movie,
        recentReviews: reviews,
        userReview
      }
    });
  } catch (error) {
    console.error('Get movie error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch movie',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// @route   POST /api/movies
// @desc    Add a new movie (admin only)
// @access  Private (Admin)
router.post('/', authenticateToken, requireAdmin, validateMovie, async (req, res) => {
  try {
    const movieData = req.body;
    
    // Check for duplicate title and year
    const existingMovie = await Movie.findOne({
      title: movieData.title,
      releaseYear: movieData.releaseYear,
      isActive: true
    });

    if (existingMovie) {
      return res.status(400).json({
        success: false,
        message: 'A movie with this title and release year already exists'
      });
    }

    const movie = new Movie(movieData);
    await movie.save();

    res.status(201).json({
      success: true,
      message: 'Movie added successfully',
      data: { movie }
    });
  } catch (error) {
    console.error('Add movie error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to add movie',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// @route   PUT /api/movies/:id
// @desc    Update a movie (admin only)
// @access  Private (Admin)
router.put('/:id', validateObjectId('id'), authenticateToken, requireAdmin, validateMovie, async (req, res) => {
  try {
    const movie = await Movie.findById(req.params.id);
    
    if (!movie || !movie.isActive) {
      return res.status(404).json({
        success: false,
        message: 'Movie not found'
      });
    }

    // Check for duplicate title and year (excluding current movie)
    const existingMovie = await Movie.findOne({
      title: req.body.title,
      releaseYear: req.body.releaseYear,
      isActive: true,
      _id: { $ne: movie._id }
    });

    if (existingMovie) {
      return res.status(400).json({
        success: false,
        message: 'A movie with this title and release year already exists'
      });
    }

    Object.assign(movie, req.body);
    await movie.save();

    res.json({
      success: true,
      message: 'Movie updated successfully',
      data: { movie }
    });
  } catch (error) {
    console.error('Update movie error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update movie',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// @route   DELETE /api/movies/:id
// @desc    Delete a movie (admin only)
// @access  Private (Admin)
router.delete('/:id', validateObjectId('id'), authenticateToken, requireAdmin, async (req, res) => {
  try {
    const movie = await Movie.findById(req.params.id);
    
    if (!movie) {
      return res.status(404).json({
        success: false,
        message: 'Movie not found'
      });
    }

    // Soft delete
    movie.isActive = false;
    await movie.save();

    res.json({
      success: true,
      message: 'Movie deleted successfully'
    });
  } catch (error) {
    console.error('Delete movie error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete movie',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// @route   GET /api/movies/:id/reviews
// @desc    Get reviews for a specific movie
// @access  Public
router.get('/:id/reviews', validateObjectId('id'), validatePagination, async (req, res) => {
  try {
    const { page = 1, limit = 10, sortBy = 'createdAt', sortOrder = 'desc' } = req.query;
    
    const movie = await Movie.findById(req.params.id);
    if (!movie || !movie.isActive) {
      return res.status(404).json({
        success: false,
        message: 'Movie not found'
      });
    }

    const result = await Review.getReviewsWithPagination(
      req.params.id,
      parseInt(page),
      parseInt(limit),
      sortBy,
      sortOrder
    );

    res.json({
      success: true,
      data: result
    });
  } catch (error) {
    console.error('Get movie reviews error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch movie reviews',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

module.exports = router;
