import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { moviesAPI } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import MovieCard from '../components/MovieCard';
import { FaSearch, FaFilter, FaSort, FaTimes } from 'react-icons/fa';

const Movies = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [movies, setMovies] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [pagination, setPagination] = useState({});
  const [showFilters, setShowFilters] = useState(false);

  // Filter states
  const [filters, setFilters] = useState({
    search: searchParams.get('search') || '',
    genre: searchParams.get('genre') || '',
    year: searchParams.get('year') || '',
    minRating: searchParams.get('minRating') || '',
    maxRating: searchParams.get('maxRating') || '',
    sortBy: searchParams.get('sortBy') || 'createdAt',
    sortOrder: searchParams.get('sortOrder') || 'desc',
    page: parseInt(searchParams.get('page')) || 1,
    limit: parseInt(searchParams.get('limit')) || 20
  });

  const genres = [
    'Action', 'Comedy', 'Drama', 'Horror', 'Romance', 'Sci-Fi', 'Thriller',
    'Adventure', 'Animation', 'Documentary', 'Fantasy', 'Mystery', 'Crime',
    'Biography', 'History', 'War', 'Western', 'Musical', 'Family', 'Sport', 'Art House'
  ];

  const sortOptions = [
    { value: 'createdAt', label: 'Recently Added' },
    { value: 'title', label: 'Title A-Z' },
    { value: 'releaseYear', label: 'Release Year' },
    { value: 'rating', label: 'Rating' }
  ];

  useEffect(() => {
    fetchMovies();
  }, [filters]);

  const fetchMovies = async () => {
    try {
      setIsLoading(true);
      setError(null);

      // Build query parameters
      const params = {};
      Object.keys(filters).forEach(key => {
        if (filters[key] && filters[key] !== '') {
          params[key] = filters[key];
        }
      });

      const response = await moviesAPI.getMovies(params);
      setMovies(response.data.data.movies);
      setPagination(response.data.data.pagination);
    } catch (err) {
      setError('Failed to load movies');
      console.error('Error fetching movies:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleFilterChange = (key, value) => {
    const newFilters = { ...filters, [key]: value, page: 1 };
    setFilters(newFilters);
    updateURL(newFilters);
  };

  const handleSearch = (e) => {
    e.preventDefault();
    const newFilters = { ...filters, search: e.target.search.value, page: 1 };
    setFilters(newFilters);
    updateURL(newFilters);
  };

  const clearFilters = () => {
    const clearedFilters = {
      search: '',
      genre: '',
      year: '',
      minRating: '',
      maxRating: '',
      sortBy: 'createdAt',
      sortOrder: 'desc',
      page: 1,
      limit: 20
    };
    setFilters(clearedFilters);
    updateURL(clearedFilters);
  };

  const updateURL = (newFilters) => {
    const params = new URLSearchParams();
    Object.keys(newFilters).forEach(key => {
      if (newFilters[key] && newFilters[key] !== '') {
        params.set(key, newFilters[key]);
      }
    });
    setSearchParams(params);
  };

  const handlePageChange = (newPage) => {
    const newFilters = { ...filters, page: newPage };
    setFilters(newFilters);
    updateURL(newFilters);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const hasActiveFilters = filters.search || filters.genre || filters.year || filters.minRating || filters.maxRating;

  if (isLoading && movies.length === 0) {
    return <LoadingSpinner text="Loading movies..." />;
  }

  return (
    <div className="min-h-screen bg-black">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white mb-4">Movies</h1>
          <p className="text-gray-400">
            Discover and explore our collection of movies
          </p>
        </div>

        {/* Search and Filters */}
        <div className="bg-gray-900 rounded-lg p-6 mb-8">
          {/* Search Bar */}
          <form onSubmit={handleSearch} className="mb-4">
            <div className="relative">
              <input
                type="text"
                name="search"
                placeholder="Search movies by title, director, or synopsis..."
                defaultValue={filters.search}
                className="w-full px-4 py-3 pl-12 pr-4 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
              />
              <FaSearch className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" />
            </div>
          </form>

          {/* Filter Toggle */}
          <div className="flex items-center justify-between mb-4">
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="btn btn-secondary flex items-center space-x-2"
            >
              <FaFilter />
              <span>Filters</span>
            </button>

            {hasActiveFilters && (
              <button
                onClick={clearFilters}
                className="btn btn-outline btn-sm flex items-center space-x-2"
              >
                <FaTimes />
                <span>Clear Filters</span>
              </button>
            )}
          </div>

          {/* Filters Panel */}
          {showFilters && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 p-4 bg-gray-800 rounded-lg">
              {/* Genre Filter */}
              <div>
                <label className="form-label">Genre</label>
                <select
                  value={filters.genre}
                  onChange={(e) => handleFilterChange('genre', e.target.value)}
                  className="form-input form-select"
                >
                  <option value="">All Genres</option>
                  {genres.map(genre => (
                    <option key={genre} value={genre}>{genre}</option>
                  ))}
                </select>
              </div>

              {/* Year Filter */}
              <div>
                <label className="form-label">Release Year</label>
                <input
                  type="number"
                  value={filters.year}
                  onChange={(e) => handleFilterChange('year', e.target.value)}
                  placeholder="e.g., 2023"
                  min="1888"
                  max={new Date().getFullYear() + 5}
                  className="form-input"
                />
              </div>

              {/* Min Rating Filter */}
              <div>
                <label className="form-label">Min Rating</label>
                <input
                  type="number"
                  value={filters.minRating}
                  onChange={(e) => handleFilterChange('minRating', e.target.value)}
                  placeholder="0.0"
                  min="0"
                  max="5"
                  step="0.1"
                  className="form-input"
                />
              </div>

              {/* Max Rating Filter */}
              <div>
                <label className="form-label">Max Rating</label>
                <input
                  type="number"
                  value={filters.maxRating}
                  onChange={(e) => handleFilterChange('maxRating', e.target.value)}
                  placeholder="5.0"
                  min="0"
                  max="5"
                  step="0.1"
                  className="form-input"
                />
              </div>
            </div>
          )}

          {/* Sort Options */}
          <div className="flex items-center space-x-4 mt-4">
            <div className="flex items-center space-x-2">
              <FaSort className="text-gray-400" />
              <span className="text-gray-300">Sort by:</span>
            </div>
            <select
              value={filters.sortBy}
              onChange={(e) => handleFilterChange('sortBy', e.target.value)}
              className="form-input form-select w-auto"
            >
              {sortOptions.map(option => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            <select
              value={filters.sortOrder}
              onChange={(e) => handleFilterChange('sortOrder', e.target.value)}
              className="form-input form-select w-auto"
            >
              <option value="desc">Descending</option>
              <option value="asc">Ascending</option>
            </select>
          </div>
        </div>

        {/* Results Summary */}
        {!isLoading && (
          <div className="mb-6">
            <p className="text-gray-400">
              {pagination.totalMovies ? (
                <>
                  Showing {((pagination.currentPage - 1) * pagination.totalPages) + 1} to{' '}
                  {Math.min(pagination.currentPage * pagination.totalPages, pagination.totalMovies)} of{' '}
                  {pagination.totalMovies} movies
                </>
              ) : (
                'No movies found'
              )}
            </p>
          </div>
        )}

        {/* Movies Grid */}
        {error ? (
          <div className="text-center py-12">
            <div className="text-red-400 text-lg mb-4">{error}</div>
            <button onClick={fetchMovies} className="btn btn-primary">
              Try Again
            </button>
          </div>
        ) : movies.length > 0 ? (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 mb-8">
              {movies.map((movie) => (
                <MovieCard key={movie._id} movie={movie} />
              ))}
            </div>

            {/* Pagination */}
            {pagination.totalPages > 1 && (
              <div className="flex items-center justify-center space-x-2">
                <button
                  onClick={() => handlePageChange(pagination.currentPage - 1)}
                  disabled={!pagination.hasPrev}
                  className="btn btn-secondary btn-sm disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Previous
                </button>

                {Array.from({ length: Math.min(5, pagination.totalPages) }, (_, i) => {
                  const pageNum = Math.max(1, pagination.currentPage - 2) + i;
                  if (pageNum > pagination.totalPages) return null;
                  
                  return (
                    <button
                      key={pageNum}
                      onClick={() => handlePageChange(pageNum)}
                      className={`btn btn-sm ${
                        pageNum === pagination.currentPage
                          ? 'btn-primary'
                          : 'btn-secondary'
                      }`}
                    >
                      {pageNum}
                    </button>
                  );
                })}

                <button
                  onClick={() => handlePageChange(pagination.currentPage + 1)}
                  disabled={!pagination.hasNext}
                  className="btn btn-secondary btn-sm disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Next
                </button>
              </div>
            )}
          </>
        ) : (
          <div className="text-center py-12">
            <div className="text-gray-400 text-lg mb-4">
              {hasActiveFilters ? 'No movies match your filters' : 'No movies available'}
            </div>
            {hasActiveFilters && (
              <button onClick={clearFilters} className="btn btn-primary">
                Clear Filters
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Movies;
