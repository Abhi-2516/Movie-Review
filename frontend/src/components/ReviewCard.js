import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { reviewsAPI } from '../services/api';
import StarRating from './StarRating';
import { FaThumbsUp, FaThumbsDown, FaEdit, FaTrash, FaExclamationTriangle } from 'react-icons/fa';
import { toast } from 'react-toastify';

const ReviewCard = ({ review, isUserReview = false, onEdit = null, onDelete = null }) => {
  const { user } = useAuth();
  const [isVoting, setIsVoting] = useState(false);
  const [hasVoted, setHasVoted] = useState(false);

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const handleVote = async (isHelpful) => {
    if (!user || hasVoted) return;

    try {
      setIsVoting(true);
      await reviewsAPI.voteHelpful(review._id, isHelpful);
      setHasVoted(true);
      toast.success('Vote recorded!');
    } catch (error) {
      toast.error('Failed to record vote');
      console.error('Error voting:', error);
    } finally {
      setIsVoting(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this review?')) {
      return;
    }

    try {
      await reviewsAPI.deleteReview(review._id);
      toast.success('Review deleted successfully');
      if (onDelete) {
        onDelete(review._id);
      }
    } catch (error) {
      toast.error('Failed to delete review');
      console.error('Error deleting review:', error);
    }
  };

  return (
    <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
      {/* Review Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-gray-600 rounded-full flex items-center justify-center">
            {review.user?.profilePicture ? (
              <img
                src={review.user.profilePicture}
                alt={review.user.username}
                className="w-10 h-10 rounded-full object-cover"
              />
            ) : (
              <span className="text-white font-medium">
                {review.user?.username?.charAt(0).toUpperCase()}
              </span>
            )}
          </div>
          <div>
            <h4 className="text-white font-medium">{review.user?.username}</h4>
            <p className="text-gray-400 text-sm">{formatDate(review.createdAt)}</p>
          </div>
        </div>

        {/* User Actions */}
        {isUserReview && (
          <div className="flex items-center space-x-2">
            <button
              onClick={() => onEdit && onEdit(review)}
              className="text-gray-400 hover:text-blue-400 transition-colors"
              title="Edit review"
            >
              <FaEdit />
            </button>
            <button
              onClick={handleDelete}
              className="text-gray-400 hover:text-red-400 transition-colors"
              title="Delete review"
            >
              <FaTrash />
            </button>
          </div>
        )}
      </div>

      {/* Rating */}
      <div className="mb-4">
        <StarRating rating={review.rating} size="md" />
      </div>

      {/* Review Title */}
      {review.title && (
        <h3 className="text-lg font-semibold text-white mb-3">{review.title}</h3>
      )}

      {/* Spoiler Warning */}
      {review.isSpoiler && (
        <div className="bg-yellow-500/20 border border-yellow-500/30 rounded-lg p-3 mb-4">
          <div className="flex items-center space-x-2 text-yellow-400">
            <FaExclamationTriangle />
            <span className="font-medium">Spoiler Alert</span>
          </div>
          <p className="text-yellow-200 text-sm mt-1">
            This review contains spoilers for the movie.
          </p>
        </div>
      )}

      {/* Review Text */}
      <div className="mb-4">
        <p className="text-gray-300 leading-relaxed whitespace-pre-wrap">
          {review.reviewText}
        </p>
      </div>

      {/* Review Footer */}
      <div className="flex items-center justify-between pt-4 border-t border-gray-700">
        <div className="flex items-center space-x-4">
          {/* Helpful Votes */}
          {!isUserReview && user && (
            <div className="flex items-center space-x-2">
              <button
                onClick={() => handleVote(true)}
                disabled={isVoting || hasVoted}
                className="flex items-center space-x-1 text-gray-400 hover:text-green-400 transition-colors disabled:opacity-50"
              >
                <FaThumbsUp />
                <span className="text-sm">
                  {review.helpfulVotes || 0}
                </span>
              </button>
              <button
                onClick={() => handleVote(false)}
                disabled={isVoting || hasVoted}
                className="flex items-center space-x-1 text-gray-400 hover:text-red-400 transition-colors disabled:opacity-50"
              >
                <FaThumbsDown />
              </button>
            </div>
          )}

          {/* Helpful Percentage */}
          {review.totalVotes > 0 && (
            <div className="text-gray-400 text-sm">
              {review.helpfulPercentage}% found this helpful
            </div>
          )}
        </div>

        {/* Edit Indicator */}
        {review.isEdited && (
          <div className="text-gray-500 text-sm">
            Edited on {formatDate(review.editedAt)}
          </div>
        )}
      </div>
    </div>
  );
};

export default ReviewCard;
