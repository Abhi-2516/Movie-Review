const mongoose = require('mongoose');

const watchlistSchema = new mongoose.Schema({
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
  status: {
    type: String,
    enum: ['Want to Watch', 'Watching', 'Watched'],
    default: 'Want to Watch'
  },
  priority: {
    type: String,
    enum: ['Low', 'Medium', 'High'],
    default: 'Medium'
  },
  notes: {
    type: String,
    maxlength: [500, 'Notes cannot exceed 500 characters'],
    default: ''
  },
  watchedDate: {
    type: Date
  },
  rating: {
    type: Number,
    min: 1,
    max: 5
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

// Compound index to ensure one entry per user per movie
watchlistSchema.index({ user: 1, movie: 1 }, { unique: true });

// Indexes for better performance
watchlistSchema.index({ user: 1, status: 1 });
watchlistSchema.index({ user: 1, createdAt: -1 });
watchlistSchema.index({ movie: 1 });
watchlistSchema.index({ isActive: 1 });

// Method to mark as watched
watchlistSchema.methods.markAsWatched = function(rating = null) {
  this.status = 'Watched';
  this.watchedDate = new Date();
  if (rating) {
    this.rating = rating;
  }
  return this.save();
};

// Method to update status
watchlistSchema.methods.updateStatus = function(newStatus) {
  this.status = newStatus;
  if (newStatus === 'Watched' && !this.watchedDate) {
    this.watchedDate = new Date();
  }
  return this.save();
};

// Static method to get user's watchlist with pagination
watchlistSchema.statics.getUserWatchlist = async function(userId, page = 1, limit = 20, status = null, sortBy = 'createdAt', sortOrder = 'desc') {
  const skip = (page - 1) * limit;
  const sort = { [sortBy]: sortOrder === 'desc' ? -1 : 1 };
  
  const filter = { user: userId, isActive: true };
  if (status) {
    filter.status = status;
  }
  
  const watchlist = await this.find(filter)
    .populate({
      path: 'movie',
      select: 'title posterUrl releaseYear genre rating duration'
    })
    .sort(sort)
    .skip(skip)
    .limit(limit);
    
  const total = await this.countDocuments(filter);
  
  return {
    watchlist,
    pagination: {
      currentPage: page,
      totalPages: Math.ceil(total / limit),
      totalItems: total,
      hasNext: page < Math.ceil(total / limit),
      hasPrev: page > 1
    }
  };
};

// Static method to get watchlist statistics
watchlistSchema.statics.getUserStats = async function(userId) {
    const stats = await this.aggregate([
      { $match: { user: new mongoose.Types.ObjectId(userId), isActive: true } },
    {
      $group: {
        _id: '$status',
        count: { $sum: 1 }
      }
    }
  ]);
  
  const result = {
    'Want to Watch': 0,
    'Watching': 0,
    'Watched': 0,
    total: 0
  };
  
  stats.forEach(stat => {
    result[stat._id] = stat.count;
    result.total += stat.count;
  });
  
  return result;
};

module.exports = mongoose.model('Watchlist', watchlistSchema);
