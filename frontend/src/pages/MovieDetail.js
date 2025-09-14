import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { moviesAPI, reviewsAPI, watchlistAPI } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import ReviewForm from '../components/ReviewForm';
import ReviewCard from '../components/ReviewCard';
import StarRating from '../components/StarRating';
import { FaPlay, FaPlus, FaCheck, FaHeart, FaShare, FaCalendarAlt, FaClock, FaUser, FaTag } from 'react-icons/fa';
import { toast } from 'react-toastify';

const MovieDetail = () => {
  const { id } = useParams();
  const { user, isAuthenticated } = useAuth();
  const [movie, setMovie] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [userReview, setUserReview] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [isInWatchlist, setIsInWatchlist] = useState(false);
  const [watchlistStatus, setWatchlistStatus] = useState('Want to Watch');

  useEffect(() => {
    fetchMovieDetails();
  }, [id]);

  useEffect(() => {
    if (isAuthenticated && movie) {
      checkWatchlistStatus();
    }
  }, [isAuthenticated, movie]);

  const fetchMovieDetails = async () => {
    try {
      setIsLoading(true);
      setError(null);

      const response = await moviesAPI.getMovie(id);
      const movieData = response.data.data;
      
      setMovie(movieData.movie);
      setReviews(movieData.recentReviews || []);
      setUserReview(movieData.userReview || null);
    } catch (err) {
      setError('Failed to load movie details');
      console.error('Error fetching movie:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const checkWatchlistStatus = async () => {
    try {
      const response = await watchlistAPI.getWatchlist(user.id);
      const watchlistItems = response.data.data.watchlist;
      const movieInWatchlist = watchlistItems.find(item => item.movie._id === id);
      
      if (movieInWatchlist) {
        setIsInWatchlist(true);
        setWatchlistStatus(movieInWatchlist.status);
      }
    } catch (err) {
      console.error('Error checking watchlist:', err);
    }
  };

  const handleAddToWatchlist = async () => {
    if (!isAuthenticated) {
      toast.error('Please login to add movies to your watchlist');
      return;
    }

    try {
      if (isInWatchlist) {
        await watchlistAPI.removeFromWatchlist(user.id, id);
        setIsInWatchlist(false);
        toast.success('Removed from watchlist');
      } else {
        await watchlistAPI.addToWatchlist(user.id, id, { status: 'Want to Watch' });
        setIsInWatchlist(true);
        setWatchlistStatus('Want to Watch');
        toast.success('Added to watchlist');
      }
    } catch (err) {
      toast.error('Failed to update watchlist');
      console.error('Error updating watchlist:', err);
    }
  };

  const handleReviewSubmit = async (reviewData) => {
    try {
      const response = await reviewsAPI.createReview({
        movieId: id,
        ...reviewData
      });
      
      setUserReview(response.data.data.review);
      setShowReviewForm(false);
      toast.success('Review submitted successfully!');
      
      // Refresh movie data to update rating
      fetchMovieDetails();
    } catch (err) {
      toast.error('Failed to submit review');
      console.error('Error submitting review:', err);
    }
  };

  const formatDuration = (duration) => {
    if (!duration) return null;
    const hours = Math.floor(duration / 60);
    const minutes = duration % 60;
    return `${hours}h ${minutes}m`;
  };

  const getGenreColor = (genre) => {
    const colors = {
      'Action': 'bg-red-500',
      'Comedy': 'bg-yellow-500',
      'Drama': 'bg-blue-500',
      'Horror': 'bg-purple-500',
      'Romance': 'bg-pink-500',
      'Sci-Fi': 'bg-green-500',
      'Thriller': 'bg-orange-500',
      'Adventure': 'bg-indigo-500',
      'Animation': 'bg-teal-500',
      'Documentary': 'bg-gray-500',
      'Fantasy': 'bg-violet-500',
      'Mystery': 'bg-slate-500',
      'Crime': 'bg-red-600',
      'Biography': 'bg-amber-500',
      'History': 'bg-stone-500',
      'War': 'bg-red-700',
      'Western': 'bg-yellow-600',
      'Musical': 'bg-purple-600',
      'Family': 'bg-green-600',
      'Sport': 'bg-orange-600',
      'Art House': 'bg-rose-500'
    };
    return colors[genre] || 'bg-gray-500';
  };

  if (isLoading) {
    return <LoadingSpinner text="Loading movie details..." />;
  }

  if (error || !movie) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <div className="text-red-400 text-lg mb-4">{error || 'Movie not found'}</div>
        <Link to="/movies" className="btn btn-primary">
          Back to Movies
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black">
      <div className="container mx-auto px-4 py-8">
        {/* Movie Header */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-12">
          {/* Movie Poster */}
          <div className="lg:col-span-1">
            <div className="relative">
              {movie.posterUrl ? (
                <img
                  src={movie.posterUrl}
                  alt={movie.title}
                  className="w-full rounded-lg shadow-2xl"
                  onError={(e) => {
                    e.target.src = 'https://via.placeholder.com/400x600/1a1a1a/ffffff?text=No+Image';
                  }}
                />
              ) : (
                <div className="w-full aspect-[2/3] bg-gray-800 rounded-lg flex items-center justify-center">
                  <span className="text-gray-400">No Image Available</span>
                </div>
              )}
              
              {/* Rating Badge */}
              {movie.rating?.average > 0 && (
                <div className="absolute top-4 right-4 bg-black/80 backdrop-blur-sm rounded-full px-3 py-2 flex items-center space-x-2">
                  <StarRating rating={movie.rating.average} size="sm" />
                  <span className="text-white font-medium">
                    {movie.rating.average.toFixed(1)}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Movie Info */}
          <div className="lg:col-span-2">
            <h1 className="text-4xl font-bold text-white mb-4">{movie.title}</h1>
            
            {/* Movie Meta */}
            <div className="flex flex-wrap items-center gap-4 mb-6 text-gray-400">
              {movie.releaseYear && (
                <div className="flex items-center space-x-2">
                  <FaCalendarAlt />
                  <span>{movie.releaseYear}</span>
                </div>
              )}
              {movie.duration && (
                <div className="flex items-center space-x-2">
                  <FaClock />
                  <span>{formatDuration(movie.duration)}</span>
                </div>
              )}
              {movie.director && (
                <div className="flex items-center space-x-2">
                  <FaUser />
                  <span>{movie.director}</span>
                </div>
              )}
            </div>

            {/* Genres */}
            {movie.genre && movie.genre.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-6">
                {movie.genre.map((genre, index) => (
                  <span
                    key={index}
                    className={`px-3 py-1 rounded-full text-sm font-medium text-white ${getGenreColor(genre)}`}
                  >
                    {genre}
                  </span>
                ))}
              </div>
            )}

            {/* Synopsis */}
            <div className="mb-8">
              <h3 className="text-xl font-semibold text-white mb-3">Synopsis</h3>
              <p className="text-gray-300 leading-relaxed">{movie.synopsis}</p>
            </div>

            {/* Cast */}
            {movie.cast && movie.cast.length > 0 && (
              <div className="mb-8">
                <h3 className="text-xl font-semibold text-white mb-3">Cast</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {movie.cast.slice(0, 6).map((actor, index) => (
                    <div key={index} className="text-gray-300">
                      <span className="font-medium">{actor.name}</span>
                      {actor.character && (
                        <span className="text-gray-400"> as {actor.character}</span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex flex-wrap gap-4">
              {movie.trailerUrl && (
                <a
                  href={movie.trailerUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-primary flex items-center space-x-2"
                >
                  <FaPlay />
                  <span>Watch Trailer</span>
                </a>
              )}
              
              <button
                onClick={handleAddToWatchlist}
                className={`btn flex items-center space-x-2 ${
                  isInWatchlist ? 'btn-secondary' : 'btn-outline'
                }`}
              >
                {isInWatchlist ? <FaCheck /> : <FaPlus />}
                <span>
                  {isInWatchlist ? 'In Watchlist' : 'Add to Watchlist'}
                </span>
              </button>

              <button className="btn btn-secondary flex items-center space-x-2">
                <FaShare />
                <span>Share</span>
              </button>
            </div>
          </div>
        </div>

        {/* Reviews Section */}
        <div className="bg-gray-900 rounded-lg p-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-white">Reviews</h2>
            {isAuthenticated && !userReview && (
              <button
                onClick={() => setShowReviewForm(true)}
                className="btn btn-primary"
              >
                Write Review
              </button>
            )}
          </div>

          {/* Review Form */}
          {showReviewForm && (
            <div className="mb-8">
              <ReviewForm
                movie={movie}
                onSubmit={handleReviewSubmit}
                onCancel={() => setShowReviewForm(false)}
              />
            </div>
          )}

          {/* User's Review */}
          {userReview && (
            <div className="mb-8">
              <h3 className="text-lg font-semibold text-white mb-4">Your Review</h3>
              <ReviewCard review={userReview} isUserReview={true} />
            </div>
          )}

          {/* Other Reviews */}
          {reviews.length > 0 ? (
            <div className="space-y-6">
              <h3 className="text-lg font-semibold text-white">
                Community Reviews ({movie.rating?.count || 0})
              </h3>
              {reviews.map((review) => (
                <ReviewCard key={review._id} review={review} />
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <p className="text-gray-400 text-lg">No reviews yet</p>
              {isAuthenticated && !userReview && (
                <button
                  onClick={() => setShowReviewForm(true)}
                  className="btn btn-primary mt-4"
                >
                  Be the first to review
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MovieDetail;
