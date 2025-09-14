import React, { useState } from 'react';
import StarRating from './StarRating';
import { FaTimes } from 'react-icons/fa';

const ReviewForm = ({ movie, onSubmit, onCancel, initialData = null }) => {
  const [formData, setFormData] = useState({
    rating: initialData?.rating || 0,
    title: initialData?.title || '',
    reviewText: initialData?.reviewText || '',
    isSpoiler: initialData?.isSpoiler || false
  });
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
    
    // Clear error for this field
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const handleRatingChange = (rating) => {
    setFormData(prev => ({
      ...prev,
      rating
    }));
    
    if (errors.rating) {
      setErrors(prev => ({
        ...prev,
        rating: ''
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (formData.rating === 0) {
      newErrors.rating = 'Please select a rating';
    }

    if (!formData.reviewText.trim()) {
      newErrors.reviewText = 'Review text is required';
    } else if (formData.reviewText.trim().length < 10) {
      newErrors.reviewText = 'Review must be at least 10 characters long';
    } else if (formData.reviewText.trim().length > 2000) {
      newErrors.reviewText = 'Review cannot exceed 2000 characters';
    }

    if (formData.title && formData.title.length > 100) {
      newErrors.title = 'Review title cannot exceed 100 characters';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);
    
    try {
      await onSubmit(formData);
    } catch (error) {
      console.error('Error submitting review:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-xl font-semibold text-white">
          {initialData ? 'Edit Review' : 'Write a Review'}
        </h3>
        {onCancel && (
          <button
            onClick={onCancel}
            className="text-gray-400 hover:text-white transition-colors"
          >
            <FaTimes size={20} />
          </button>
        )}
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Rating */}
        <div>
          <label className="form-label">Rating *</label>
          <div className="flex items-center space-x-4">
            <StarRating
              rating={formData.rating}
              interactive={true}
              onRatingChange={handleRatingChange}
              size="lg"
            />
            <span className="text-gray-400">
              {formData.rating > 0 ? `${formData.rating}/5` : 'Select a rating'}
            </span>
          </div>
          {errors.rating && (
            <p className="mt-1 text-sm text-red-400">{errors.rating}</p>
          )}
        </div>

        {/* Review Title */}
        <div>
          <label htmlFor="title" className="form-label">
            Review Title (Optional)
          </label>
          <input
            type="text"
            id="title"
            name="title"
            value={formData.title}
            onChange={handleChange}
            className={`form-input ${errors.title ? 'border-red-500' : ''}`}
            placeholder="Give your review a catchy title..."
            maxLength={100}
          />
          {errors.title && (
            <p className="mt-1 text-sm text-red-400">{errors.title}</p>
          )}
          <p className="mt-1 text-xs text-gray-400">
            {formData.title.length}/100 characters
          </p>
        </div>

        {/* Review Text */}
        <div>
          <label htmlFor="reviewText" className="form-label">
            Your Review *
          </label>
          <textarea
            id="reviewText"
            name="reviewText"
            value={formData.reviewText}
            onChange={handleChange}
            className={`form-input form-textarea ${errors.reviewText ? 'border-red-500' : ''}`}
            placeholder="Share your thoughts about this movie. What did you like or dislike? How did it make you feel? Be specific and help other viewers decide if they should watch it..."
            maxLength={2000}
            rows={6}
          />
          {errors.reviewText && (
            <p className="mt-1 text-sm text-red-400">{errors.reviewText}</p>
          )}
          <p className="mt-1 text-xs text-gray-400">
            {formData.reviewText.length}/2000 characters
          </p>
        </div>

        {/* Spoiler Warning */}
        <div className="flex items-center">
          <input
            type="checkbox"
            id="isSpoiler"
            name="isSpoiler"
            checked={formData.isSpoiler}
            onChange={handleChange}
            className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
          />
          <label htmlFor="isSpoiler" className="ml-2 block text-sm text-gray-300">
            This review contains spoilers
          </label>
        </div>

        {/* Movie Info */}
        <div className="bg-gray-700 rounded-lg p-4">
          <h4 className="text-white font-medium mb-2">Reviewing:</h4>
          <p className="text-gray-300">{movie.title} ({movie.releaseYear})</p>
        </div>

        {/* Submit Buttons */}
        <div className="flex items-center justify-end space-x-4">
          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              className="btn btn-secondary"
              disabled={isSubmitting}
            >
              Cancel
            </button>
          )}
          <button
            type="submit"
            disabled={isSubmitting || formData.rating === 0}
            className="btn btn-primary"
          >
            {isSubmitting ? (
              <div className="flex items-center">
                <div className="spinner w-4 h-4 mr-2"></div>
                {initialData ? 'Updating...' : 'Submitting...'}
              </div>
            ) : (
              initialData ? 'Update Review' : 'Submit Review'
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default ReviewForm;
