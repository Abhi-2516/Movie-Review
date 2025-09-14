import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { watchlistAPI } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import MovieCard from '../components/MovieCard';
import { FaPlus, FaCheck, FaEye, FaEyeSlash, FaTrash, FaFilter, FaSort } from 'react-icons/fa';
import { toast } from 'react-toastify';

const Watchlist = () => {
  const { user } = useAuth();
  const [watchlist, setWatchlist] = useState([]);
  const [stats, setStats] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('Want to Watch');
  const [showFilters, setShowFilters] = useState(false);
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortOrder, setSortOrder] = useState('desc');

  const statusTabs = [
    { key: 'Want to Watch', label: 'Want to Watch', icon: FaPlus },
    { key: 'Watching', label: 'Watching', icon: FaEye },
    { key: 'Watched', label: 'Watched', icon: FaCheck }
  ];

  useEffect(() => {
    if (user) {
      fetchWatchlist();
      fetchStats();
    }
  }, [user, activeTab, sortBy, sortOrder]);

  const fetchWatchlist = async () => {
    try {
      setIsLoading(true);
      setError(null);

      const response = await watchlistAPI.getWatchlist(user.id, {
        status: activeTab,
        sortBy,
        sortOrder,
        limit: 50
      });

      setWatchlist(response.data.data.watchlist);
    } catch (err) {
      setError('Failed to load watchlist');
      console.error('Error fetching watchlist:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await watchlistAPI.getWatchlistStats(user.id);
      setStats(response.data.data.stats);
    } catch (err) {
      console.error('Error fetching watchlist stats:', err);
    }
  };

  const handleStatusChange = async (movieId, newStatus) => {
    try {
      await watchlistAPI.updateWatchlistItem(user.id, movieId, { status: newStatus });
      
      setWatchlist(prev => 
        prev.map(item => 
          item.movie._id === movieId 
            ? { ...item, status: newStatus }
            : item
        )
      );
      
      toast.success(`Movie marked as ${newStatus}`);
      fetchStats(); // Refresh stats
    } catch (err) {
      toast.error('Failed to update status');
      console.error('Error updating status:', err);
    }
  };

  const handleRemoveFromWatchlist = async (movieId) => {
    if (!window.confirm('Are you sure you want to remove this movie from your watchlist?')) {
      return;
    }

    try {
      await watchlistAPI.removeFromWatchlist(user.id, movieId);
      
      setWatchlist(prev => 
        prev.filter(item => item.movie._id !== movieId)
      );
      
      toast.success('Movie removed from watchlist');
      fetchStats(); // Refresh stats
    } catch (err) {
      toast.error('Failed to remove movie');
      console.error('Error removing movie:', err);
    }
  };

  const handleMarkAsWatched = async (movieId, rating = null) => {
    try {
      await watchlistAPI.markAsWatched(user.id, movieId, rating);
      
      setWatchlist(prev => 
        prev.map(item => 
          item.movie._id === movieId 
            ? { ...item, status: 'Watched', watchedDate: new Date(), rating }
            : item
        )
      );
      
      toast.success('Movie marked as watched!');
      fetchStats(); // Refresh stats
    } catch (err) {
      toast.error('Failed to mark as watched');
      console.error('Error marking as watched:', err);
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      'Want to Watch': 'bg-blue-500',
      'Watching': 'bg-yellow-500',
      'Watched': 'bg-green-500'
    };
    return colors[status] || 'bg-gray-500';
  };

  if (isLoading && watchlist.length === 0) {
    return <LoadingSpinner text="Loading watchlist..." />;
  }

  return (
    <div className="min-h-screen bg-black">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white mb-4">My Watchlist</h1>
          <p className="text-gray-400">
            Keep track of movies you want to watch, are currently watching, or have already seen.
          </p>
        </div>

        {/* Stats */}
        {stats && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            {statusTabs.map(tab => (
              <div key={tab.key} className="bg-gray-900 rounded-lg p-4 text-center">
                <div className="text-2xl font-bold text-white mb-1">
                  {stats[tab.key] || 0}
                </div>
                <div className="text-gray-400 text-sm">{tab.label}</div>
              </div>
            ))}
            <div className="bg-gray-900 rounded-lg p-4 text-center">
              <div className="text-2xl font-bold text-white mb-1">
                {stats.total || 0}
              </div>
              <div className="text-gray-400 text-sm">Total</div>
            </div>
          </div>
        )}

        {/* Tabs */}
        <div className="bg-gray-900 rounded-lg p-2 mb-6">
          <div className="flex space-x-2">
            {statusTabs.map(tab => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key)}
                  className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-colors ${
                    activeTab === tab.key
                      ? 'bg-blue-600 text-white'
                      : 'text-gray-400 hover:text-white hover:bg-gray-800'
                  }`}
                >
                  <Icon />
                  <span>{tab.label}</span>
                  {stats && (
                    <span className="text-xs bg-gray-700 px-2 py-1 rounded-full">
                      {stats[tab.key] || 0}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Filters and Sort */}
        <div className="bg-gray-900 rounded-lg p-4 mb-6">
          <div className="flex items-center justify-between">
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="btn btn-secondary flex items-center space-x-2"
            >
              <FaFilter />
              <span>Sort & Filter</span>
            </button>
          </div>

          {showFilters && (
            <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="form-label">Sort by</label>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="form-input form-select"
                >
                  <option value="createdAt">Date Added</option>
                  <option value="movie.title">Title</option>
                  <option value="movie.releaseYear">Release Year</option>
                  <option value="movie.rating.average">Rating</option>
                </select>
              </div>
              <div>
                <label className="form-label">Order</label>
                <select
                  value={sortOrder}
                  onChange={(e) => setSortOrder(e.target.value)}
                  className="form-input form-select"
                >
                  <option value="desc">Descending</option>
                  <option value="asc">Ascending</option>
                </select>
              </div>
            </div>
          )}
        </div>

        {/* Watchlist Items */}
        {error ? (
          <div className="text-center py-12">
            <div className="text-red-400 text-lg mb-4">{error}</div>
            <button onClick={fetchWatchlist} className="btn btn-primary">
              Try Again
            </button>
          </div>
        ) : watchlist.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {watchlist.map((item) => (
              <div key={item._id} className="relative">
                <MovieCard movie={item.movie} />
                
                {/* Status Badge */}
                <div className="absolute top-2 left-2">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium text-white ${getStatusColor(item.status)}`}>
                    {item.status}
                  </span>
                </div>

                {/* Action Buttons */}
                <div className="absolute top-2 right-2 flex flex-col space-y-1">
                  <button
                    onClick={() => handleRemoveFromWatchlist(item.movie._id)}
                    className="bg-black/70 backdrop-blur-sm rounded-full p-2 text-red-400 hover:text-red-300 transition-colors"
                    title="Remove from watchlist"
                  >
                    <FaTrash size={12} />
                  </button>
                </div>

                {/* Status Change Buttons */}
                <div className="mt-4 flex flex-wrap gap-2">
                  {item.status !== 'Want to Watch' && (
                    <button
                      onClick={() => handleStatusChange(item.movie._id, 'Want to Watch')}
                      className="btn btn-sm btn-secondary"
                    >
                      <FaPlus size={12} />
                      Want to Watch
                    </button>
                  )}
                  {item.status !== 'Watching' && (
                    <button
                      onClick={() => handleStatusChange(item.movie._id, 'Watching')}
                      className="btn btn-sm btn-secondary"
                    >
                      <FaEye size={12} />
                      Watching
                    </button>
                  )}
                  {item.status !== 'Watched' && (
                    <button
                      onClick={() => handleMarkAsWatched(item.movie._id)}
                      className="btn btn-sm btn-primary"
                    >
                      <FaCheck size={12} />
                      Mark Watched
                    </button>
                  )}
                </div>

                {/* Notes */}
                {item.notes && (
                  <div className="mt-2 p-2 bg-gray-800 rounded text-sm text-gray-300">
                    <strong>Note:</strong> {item.notes}
                  </div>
                )}

                {/* Watched Date */}
                {item.watchedDate && (
                  <div className="mt-2 text-xs text-gray-400">
                    Watched on {new Date(item.watchedDate).toLocaleDateString()}
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <div className="text-gray-400 text-lg mb-4">
              No movies in your {activeTab.toLowerCase()} list
            </div>
            <p className="text-gray-500 mb-6">
              {activeTab === 'Want to Watch' 
                ? 'Start adding movies you want to watch!'
                : `No movies marked as ${activeTab.toLowerCase()} yet.`
              }
            </p>
            <a href="/movies" className="btn btn-primary">
              Browse Movies
            </a>
          </div>
        )}
      </div>
    </div>
  );
};

export default Watchlist;
