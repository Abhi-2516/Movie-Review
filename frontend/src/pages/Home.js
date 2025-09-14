import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { moviesAPI } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import MovieCard from '../components/MovieCard';
import { FaPlay, FaStar, FaFire, FaTrendingUp } from 'react-icons/fa';

const Home = () => {
  const [featuredMovies, setFeaturedMovies] = useState([]);
  const [trendingMovies, setTrendingMovies] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);
        const [featuredResponse, trendingResponse] = await Promise.all([
          moviesAPI.getFeaturedMovies(8),
          moviesAPI.getTrendingMovies(8)
        ]);

        setFeaturedMovies(featuredResponse.data.data.movies);
        setTrendingMovies(trendingResponse.data.data.movies);
      } catch (err) {
        setError('Failed to load movies');
        console.error('Error fetching movies:', err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, []);

  if (isLoading) {
    return <LoadingSpinner text="Loading featured movies..." />;
  }

  if (error) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <div className="text-red-400 text-lg mb-4">{error}</div>
        <button
          onClick={() => window.location.reload()}
          className="btn btn-primary"
        >
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-r from-purple-900 via-blue-900 to-indigo-900 py-20">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-4xl md:text-6xl font-bold text-white mb-6">
            Discover Your Next
            <span className="block text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-400">
              Favorite Movie
            </span>
          </h1>
          <p className="text-xl text-gray-300 mb-8 max-w-2xl mx-auto">
            Join thousands of movie lovers sharing reviews, ratings, and recommendations. 
            Find your next cinematic adventure today.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/movies" className="btn btn-primary btn-lg">
              <FaPlay className="mr-2" />
              Browse Movies
            </Link>
            <Link to="/register" className="btn btn-outline btn-lg">
              Join Community
            </Link>
          </div>
        </div>
      </section>

      {/* Featured Movies Section */}
      <section className="py-16 bg-gray-900">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center space-x-3">
              <FaStar className="text-yellow-400 text-2xl" />
              <h2 className="text-3xl font-bold text-white">Featured Movies</h2>
            </div>
            <Link
              to="/movies?sortBy=rating&sortOrder=desc"
              className="text-blue-400 hover:text-blue-300 transition-colors"
            >
              View All →
            </Link>
          </div>
          
          {featuredMovies.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {featuredMovies.map((movie) => (
                <MovieCard key={movie._id} movie={movie} />
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <p className="text-gray-400 text-lg">No featured movies available</p>
            </div>
          )}
        </div>
      </section>

      {/* Trending Movies Section */}
      <section className="py-16 bg-black">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center space-x-3">
              <FaFire className="text-orange-400 text-2xl" />
              <h2 className="text-3xl font-bold text-white">Trending Now</h2>
            </div>
            <Link
              to="/movies?sortBy=createdAt&sortOrder=desc"
              className="text-blue-400 hover:text-blue-300 transition-colors"
            >
              View All →
            </Link>
          </div>
          
          {trendingMovies.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {trendingMovies.map((movie) => (
                <MovieCard key={movie._id} movie={movie} />
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <p className="text-gray-400 text-lg">No trending movies available</p>
            </div>
          )}
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-gray-900">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-white mb-4">
              Join Our Growing Community
            </h2>
            <p className="text-gray-400 text-lg">
              Discover what makes our platform special
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="text-4xl font-bold text-blue-400 mb-2">10K+</div>
              <div className="text-gray-300">Movies Reviewed</div>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold text-purple-400 mb-2">50K+</div>
              <div className="text-gray-300">User Reviews</div>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold text-green-400 mb-2">5K+</div>
              <div className="text-gray-300">Active Users</div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-gradient-to-r from-blue-600 to-purple-600">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold text-white mb-4">
            Ready to Start Your Movie Journey?
          </h2>
          <p className="text-xl text-blue-100 mb-8 max-w-2xl mx-auto">
            Join our community today and start discovering, reviewing, and rating movies.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/register" className="btn bg-white text-blue-600 hover:bg-gray-100 btn-lg">
              Get Started Free
            </Link>
            <Link to="/movies" className="btn border-2 border-white text-white hover:bg-white hover:text-blue-600 btn-lg">
              Browse Movies
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
