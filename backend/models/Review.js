const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User is required']
  },
  movie: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Movie',
    required: [true, 'Movie is required']
  },
  rating: {
    type: Number,
    required: [true, 'Rating is required'],
    min: [1, 'Rating must be at least 1'],
    max: [5, 'Rating cannot exceed 5']
  },
  reviewText: {
    type: String,
    required: [true, 'Review text is required'],
    trim: true,
    minlength: [10, 'Review must be at least 10 characters long'],
    maxlength: [2000, 'Review cannot exceed 2000 characters']
  },
  title: {
    type: String,
    trim: true,
    maxlength: [100, 'Review title cannot exceed 100 characters']
  },
  isSpoiler: {
    type: Boolean,
    default: false
  },
  helpfulVotes: {
    type: Number,
    default: 0,
    min: 0
  },
  totalVotes: {
    type: Number,
    default: 0,
    min: 0
  },
  isEdited: {
    type: Boolean,
    default: false
  },
  editedAt: {
    type: Date
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtual for helpful percentage
reviewSchema.virtual('helpfulPercentage').get(function() {
  if (this.totalVotes === 0) return 0;
  return Math.round((this.helpfulVotes / this.totalVotes) * 100);
});

// Compound index to ensure one review per user per movie
reviewSchema.index({ user: 1, movie: 1 }, { unique: true });

// Indexes for better performance
reviewSchema.index({ movie: 1, createdAt: -1 });
reviewSchema.index({ user: 1, createdAt: -1 });
reviewSchema.index({ rating: 1 });
reviewSchema.index({ helpfulVotes: -1 });
reviewSchema.index({ isActive: 1 });

// Pre-save middleware to update movie rating
reviewSchema.pre('save', async function(next) {
  if (this.isNew || this.isModified('rating')) {
    try {
      const Movie = mongoose.model('Movie');
      const movie = await Movie.findById(this.movie);
      if (movie) {
        await movie.updateRating();
      }
    } catch (error) {
      console.error('Error updating movie rating:', error);
    }
  }
  next();
});

// Pre-remove middleware to update movie rating
reviewSchema.pre('deleteOne', { document: true, query: false }, async function(next) {
  try {
    const Movie = mongoose.model('Movie');
    const movie = await Movie.findById(this.movie);
    if (movie) {
      await movie.updateRating();
    }
  } catch (error) {
    console.error('Error updating movie rating after review deletion:', error);
  }
  next();
});

// Method to mark as edited
reviewSchema.methods.markAsEdited = function() {
  this.isEdited = true;
  this.editedAt = new Date();
  return this.save();
};

// Static method to get reviews with pagination
reviewSchema.statics.getReviewsWithPagination = async function(movieId, page = 1, limit = 10, sortBy = 'createdAt', sortOrder = 'desc') {
  const skip = (page - 1) * limit;
  const sort = { [sortBy]: sortOrder === 'desc' ? -1 : 1 };
  
  const reviews = await this.find({ movie: movieId, isActive: true })
    .populate('user', 'username profilePicture')
    .sort(sort)
    .skip(skip)
    .limit(limit);
    
  const total = await this.countDocuments({ movie: movieId, isActive: true });
  
  return {
    reviews,
    pagination: {
      currentPage: page,
      totalPages: Math.ceil(total / limit),
      totalReviews: total,
      hasNext: page < Math.ceil(total / limit),
      hasPrev: page > 1
    }
  };
};

module.exports = mongoose.model('Review', reviewSchema);
