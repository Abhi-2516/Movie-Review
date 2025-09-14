import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { usersAPI } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import ReviewCard from '../components/ReviewCard';
import { FaEdit, FaUser, FaCalendarAlt, FaStar, FaFilm, FaHeart } from 'react-icons/fa';
import { toast } from 'react-toastify';

const Profile = () => {
  const { user } = useAuth();
  const [profileData, setProfileData] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [stats, setStats] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showEditForm, setShowEditForm] = useState(false);
  const [editForm, setEditForm] = useState({
    username: '',
    email: '',
    bio: ''
  });

  useEffect(() => {
    if (user) {
      fetchProfileData();
    }
  }, [user]);

  const fetchProfileData = async () => {
    try {
      setIsLoading(true);
      setError(null);

      const [profileResponse, reviewsResponse, statsResponse] = await Promise.all([
        usersAPI.getUser(user.id),
        usersAPI.getUserReviews(user.id, { limit: 10 }),
        usersAPI.getUserStats(user.id)
      ]);

      setProfileData(profileResponse.data.data);
      setReviews(reviewsResponse.data.data.reviews);
      setStats(statsResponse.data.data);
      
      // Set initial form data
      setEditForm({
        username: profileResponse.data.data.user.username,
        email: profileResponse.data.data.user.email,
        bio: profileResponse.data.data.user.bio || ''
      });
    } catch (err) {
      setError('Failed to load profile data');
      console.error('Error fetching profile:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    
    try {
      const response = await usersAPI.updateUser(user.id, editForm);
      setProfileData(prev => ({
        ...prev,
        user: { ...prev.user, ...editForm }
      }));
      setShowEditForm(false);
      toast.success('Profile updated successfully!');
    } catch (err) {
      toast.error('Failed to update profile');
      console.error('Error updating profile:', err);
    }
  };

  const handleInputChange = (e) => {
    setEditForm({
      ...editForm,
      [e.target.name]: e.target.value
    });
  };

  const formatJoinDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  if (isLoading) {
    return <LoadingSpinner text="Loading profile..." />;
  }

  if (error || !profileData) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <div className="text-red-400 text-lg mb-4">{error || 'Profile not found'}</div>
        <button onClick={fetchProfileData} className="btn btn-primary">
          Try Again
        </button>
      </div>
    );
  }

  const { user: profileUser, recentReviews, watchlistStats } = profileData;

  return (
    <div className="min-h-screen bg-black">
      <div className="container mx-auto px-4 py-8">
        {/* Profile Header */}
        <div className="bg-gray-900 rounded-lg p-8 mb-8">
          <div className="flex flex-col md:flex-row items-start md:items-center space-y-4 md:space-y-0 md:space-x-6">
            {/* Profile Picture */}
            <div className="w-24 h-24 bg-gray-600 rounded-full flex items-center justify-center">
              {profileUser.profilePicture ? (
                <img
                  src={profileUser.profilePicture}
                  alt={profileUser.username}
                  className="w-24 h-24 rounded-full object-cover"
                />
              ) : (
                <FaUser className="text-3xl text-gray-400" />
              )}
            </div>

            {/* Profile Info */}
            <div className="flex-1">
              <div className="flex items-center space-x-4 mb-2">
                <h1 className="text-3xl font-bold text-white">{profileUser.username}</h1>
                <button
                  onClick={() => setShowEditForm(true)}
                  className="text-gray-400 hover:text-white transition-colors"
                  title="Edit profile"
                >
                  <FaEdit />
                </button>
              </div>
              
              <div className="flex items-center space-x-4 text-gray-400 mb-4">
                <div className="flex items-center space-x-2">
                  <FaCalendarAlt />
                  <span>Joined {formatJoinDate(profileUser.joinDate)}</span>
                </div>
              </div>

              {profileUser.bio && (
                <p className="text-gray-300 mb-4">{profileUser.bio}</p>
              )}

              {/* Stats */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-blue-400">
                    {stats?.reviewStats?.totalReviews || 0}
                  </div>
                  <div className="text-gray-400 text-sm">Reviews</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-green-400">
                    {watchlistStats?.total || 0}
                  </div>
                  <div className="text-gray-400 text-sm">Watchlist</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-yellow-400">
                    {stats?.reviewStats?.averageRating?.toFixed(1) || 'N/A'}
                  </div>
                  <div className="text-gray-400 text-sm">Avg Rating</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-purple-400">
                    {watchlistStats?.Watched || 0}
                  </div>
                  <div className="text-gray-400 text-sm">Watched</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Edit Profile Form */}
        {showEditForm && (
          <div className="bg-gray-900 rounded-lg p-6 mb-8">
            <h2 className="text-xl font-semibold text-white mb-4">Edit Profile</h2>
            <form onSubmit={handleEditSubmit} className="space-y-4">
              <div>
                <label className="form-label">Username</label>
                <input
                  type="text"
                  name="username"
                  value={editForm.username}
                  onChange={handleInputChange}
                  className="form-input"
                  required
                />
              </div>
              
              <div>
                <label className="form-label">Email</label>
                <input
                  type="email"
                  name="email"
                  value={editForm.email}
                  onChange={handleInputChange}
                  className="form-input"
                  required
                />
              </div>
              
              <div>
                <label className="form-label">Bio</label>
                <textarea
                  name="bio"
                  value={editForm.bio}
                  onChange={handleInputChange}
                  className="form-input form-textarea"
                  rows={3}
                  placeholder="Tell us about yourself..."
                />
              </div>
              
              <div className="flex space-x-4">
                <button type="submit" className="btn btn-primary">
                  Save Changes
                </button>
                <button
                  type="button"
                  onClick={() => setShowEditForm(false)}
                  className="btn btn-secondary"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Recent Reviews */}
        <div className="bg-gray-900 rounded-lg p-8 mb-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-white flex items-center space-x-2">
              <FaStar />
              <span>Recent Reviews</span>
            </h2>
            <a href="/reviews" className="text-blue-400 hover:text-blue-300">
              View All →
            </a>
          </div>
          
          {reviews.length > 0 ? (
            <div className="space-y-6">
              {reviews.map((review) => (
                <ReviewCard key={review._id} review={review} isUserReview={true} />
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <FaStar className="text-4xl text-gray-600 mx-auto mb-4" />
              <p className="text-gray-400 text-lg">No reviews yet</p>
              <p className="text-gray-500">Start reviewing movies to see them here!</p>
            </div>
          )}
        </div>

        {/* Favorite Genres */}
        {stats?.favoriteGenres && stats.favoriteGenres.length > 0 && (
          <div className="bg-gray-900 rounded-lg p-8">
            <h2 className="text-2xl font-bold text-white flex items-center space-x-2 mb-6">
              <FaFilm />
              <span>Favorite Genres</span>
            </h2>
            
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
              {stats.favoriteGenres.map((genre, index) => (
                <div key={index} className="text-center">
                  <div className="text-2xl font-bold text-blue-400 mb-1">
                    {genre.count}
                  </div>
                  <div className="text-gray-400 text-sm">{genre._id}</div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Profile;
