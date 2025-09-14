import React from 'react';
import { FaStar } from 'react-icons/fa';

const StarRating = ({ 
  rating = 0, 
  maxRating = 5, 
  size = 'md', 
  interactive = false, 
  onRatingChange = null,
  showValue = false 
}) => {
  const sizeClasses = {
    sm: 'text-sm',
    md: 'text-base',
    lg: 'text-lg',
    xl: 'text-xl'
  };

  const handleClick = (newRating) => {
    if (interactive && onRatingChange) {
      onRatingChange(newRating);
    }
  };

  const handleMouseEnter = (newRating) => {
    if (interactive) {
      // You could add hover effects here
    }
  };

  return (
    <div className="flex items-center space-x-1">
      <div className="flex items-center">
        {Array.from({ length: maxRating }, (_, index) => {
          const starRating = index + 1;
          const isFilled = starRating <= rating;
          const isHalfFilled = starRating - 0.5 <= rating && starRating > rating;
          
          return (
            <button
              key={index}
              type="button"
              onClick={() => handleClick(starRating)}
              onMouseEnter={() => handleMouseEnter(starRating)}
              disabled={!interactive}
              className={`${sizeClasses[size]} ${
                interactive 
                  ? 'cursor-pointer hover:scale-110 transition-transform' 
                  : 'cursor-default'
              } ${
                isFilled 
                  ? 'text-yellow-400' 
                  : isHalfFilled 
                    ? 'text-yellow-400' 
                    : 'text-gray-400'
              }`}
            >
              <FaStar className={`${isHalfFilled ? 'opacity-50' : ''}`} />
            </button>
          );
        })}
      </div>
      {showValue && (
        <span className="text-gray-400 text-sm ml-2">
          {rating.toFixed(1)}/{maxRating}
        </span>
      )}
    </div>
  );
};

export default StarRating;
