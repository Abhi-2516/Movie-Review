import React from 'react';
import { Link } from 'react-router-dom';
import { FaStar, FaCalendarAlt, FaClock } from 'react-icons/fa';

const MovieCard = ({ movie, showDetails = false }) => {
  const formatRating = (rating) => {
    if (!rating || rating === 0) return 'N/A';
    return rating.toFixed(1);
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

  return (
    <Link to={`/movies/${movie._id}`} className="group">
      <div className="bg-gray-800 rounded-lg overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2">
        {/* Movie Poster */}
        <div className="relative aspect-[2/3] overflow-hidden">
          {movie.posterUrl ? (
            <img
              src={movie.posterUrl}
              alt={movie.title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              onError={(e) => {
                e.target.src = 'https://via.placeholder.com/300x450/1a1a1a/ffffff?text=No+Image';
              }}
            />
          ) : (
            <div className="w-full h-full bg-gray-700 flex items-center justify-center">
              <span className="text-gray-400 text-sm">No Image</span>
            </div>
          )}
          
          {/* Rating Badge */}
          {movie.rating?.average > 0 && (
            <div className="absolute top-2 right-2 bg-black/70 backdrop-blur-sm rounded-full px-2 py-1 flex items-center space-x-1">
              <FaStar className="text-yellow-400 text-xs" />
              <span className="text-white text-xs font-medium">
                {formatRating(movie.rating.average)}
              </span>
            </div>
          )}
        </div>

        {/* Movie Info */}
        <div className="p-4">
          <h3 className="text-white font-semibold text-lg mb-2 line-clamp-2 group-hover:text-blue-400 transition-colors">
            {movie.title}
          </h3>
          
          <div className="flex items-center space-x-4 text-gray-400 text-sm mb-3">
            {movie.releaseYear && (
              <div className="flex items-center space-x-1">
                <FaCalendarAlt />
                <span>{movie.releaseYear}</span>
              </div>
            )}
            {movie.duration && (
              <div className="flex items-center space-x-1">
                <FaClock />
                <span>{formatDuration(movie.duration)}</span>
              </div>
            )}
          </div>

          {/* Genres */}
          {movie.genre && movie.genre.length > 0 && (
            <div className="flex flex-wrap gap-1 mb-3">
              {movie.genre.slice(0, 2).map((genre, index) => (
                <span
                  key={index}
                  className={`px-2 py-1 rounded-full text-xs font-medium text-white ${getGenreColor(genre)}`}
                >
                  {genre}
                </span>
              ))}
              {movie.genre.length > 2 && (
                <span className="px-2 py-1 rounded-full text-xs font-medium text-gray-400 bg-gray-600">
                  +{movie.genre.length - 2}
                </span>
              )}
            </div>
          )}

          {/* Rating and Review Count */}
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <div className="flex items-center space-x-1">
                <FaStar className="text-yellow-400 text-sm" />
                <span className="text-white text-sm font-medium">
                  {formatRating(movie.rating?.average)}
                </span>
              </div>
              {movie.rating?.count > 0 && (
                <span className="text-gray-400 text-xs">
                  ({movie.rating.count} reviews)
                </span>
              )}
            </div>
          </div>

          {/* Additional Details for Show Details Mode */}
          {showDetails && movie.director && (
            <div className="mt-3 pt-3 border-t border-gray-700">
              <p className="text-gray-400 text-sm">
                <span className="font-medium">Director:</span> {movie.director}
              </p>
            </div>
          )}
        </div>
      </div>
    </Link>
  );
};

export default MovieCard;
