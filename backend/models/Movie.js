const mongoose = require('mongoose');

const movieSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Movie title is required'],
    trim: true,
    maxlength: [200, 'Title cannot exceed 200 characters']
  },
  genre: [{
    type: String,
    required: [true, 'At least one genre is required'],
    enum: ['Action', 'Comedy', 'Drama', 'Horror', 'Romance', 'Sci-Fi', 'Thriller', 'Adventure', 'Animation', 'Documentary', 'Fantasy', 'Mystery', 'Crime', 'Biography', 'History', 'War', 'Western', 'Musical', 'Family', 'Sport', 'Art House']
  }],
  releaseYear: {
    type: Number,
    required: [true, 'Release year is required'],
    min: [1888, 'Release year must be after 1888'],
    max: [new Date().getFullYear() + 5, 'Release year cannot be more than 5 years in the future']
  },
  director: {
    type: String,
    required: [true, 'Director is required'],
    trim: true,
    maxlength: [100, 'Director name cannot exceed 100 characters']
  },
  cast: [{
    name: {
      type: String,
      required: true,
      trim: true
    },
    character: {
      type: String,
      trim: true
    }
  }],
  synopsis: {
    type: String,
    required: [true, 'Synopsis is required'],
    maxlength: [2000, 'Synopsis cannot exceed 2000 characters']
  },
  posterUrl: {
    type: String,
    default: null,
    validate: {
      validator: function(v) {
        if (!v) return true; // Allow null/empty
        return /^https?:\/\/.+\.(jpg|jpeg|png|gif|webp)$/i.test(v);
      },
      message: 'Poster URL must be a valid image URL'
    }
  },
  trailerUrl: {
    type: String,
    default: null,
    validate: {
      validator: function(v) {
        if (!v) return true; // Allow null/empty
        return /^https?:\/\/(www\.)?(youtube\.com|youtu\.be)\/.+/i.test(v);
      },
      message: 'Trailer URL must be a valid YouTube URL'
    }
  },
  duration: {
    type: Number, // in minutes
    min: [1, 'Duration must be at least 1 minute'],
    max: [600, 'Duration cannot exceed 600 minutes']
  },
  rating: {
    average: {
      type: Number,
      default: 0,
      min: 0,
      max: 5
    },
    count: {
      type: Number,
      default: 0,
      min: 0
    }
  },
  tmdbId: {
    type: Number,
    unique: true,
    sparse: true // Allow multiple null values
  },
  imdbId: {
    type: String,
    unique: true,
    sparse: true,
    validate: {
      validator: function(v) {
        if (!v) return true;
        return /^tt\d{7,8}$/.test(v);
      },
      message: 'IMDb ID must be in format tt followed by 7-8 digits'
    }
  },
  status: {
    type: String,
    enum: ['Released', 'Coming Soon', 'In Production', 'Cancelled'],
    default: 'Released'
  },
  language: {
    type: String,
    default: 'English'
  },
  country: {
    type: String,
    default: 'USA'
  },
  budget: {
    type: Number,
    min: 0
  },
  revenue: {
    type: Number,
    min: 0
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

// Virtual for review count
movieSchema.virtual('reviewCount', {
  ref: 'Review',
  localField: '_id',
  foreignField: 'movie',
  count: true
});

// Virtual for watchlist count
movieSchema.virtual('watchlistCount', {
  ref: 'Watchlist',
  localField: '_id',
  foreignField: 'movie',
  count: true
});

// Indexes for better performance
movieSchema.index({ title: 'text', synopsis: 'text' }); // Text search
movieSchema.index({ genre: 1 });
movieSchema.index({ releaseYear: -1 });
movieSchema.index({ 'rating.average': -1 });
movieSchema.index({ 'rating.count': -1 });
movieSchema.index({ status: 1 });
movieSchema.index({ createdAt: -1 });

// Method to update rating
movieSchema.methods.updateRating = async function() {
  const Review = mongoose.model('Review');
  const stats = await Review.aggregate([
    { $match: { movie: this._id } },
    {
      $group: {
        _id: null,
        average: { $avg: '$rating' },
        count: { $sum: 1 }
      }
    }
  ]);
  
  if (stats.length > 0) {
    this.rating.average = Math.round(stats[0].average * 10) / 10; // Round to 1 decimal
    this.rating.count = stats[0].count;
  } else {
    this.rating.average = 0;
    this.rating.count = 0;
  }
  
  await this.save();
};

module.exports = mongoose.model('Movie', movieSchema);
