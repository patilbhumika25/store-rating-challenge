import React, { useState } from 'react';
import { Star } from 'lucide-react';

const RatingStars = ({ rating = 0, onRatingChange, interactive = false, size = 18 }) => {
  const [hoverRating, setHoverRating] = useState(0);

  const stars = [1, 2, 3, 4, 5];
  const activeRating = hoverRating || rating;

  return (
    <div className="star-rating">
      {stars.map((star) => (
        <Star
          key={star}
          size={size}
          className={interactive ? 'star-interactive' : ''}
          fill={star <= activeRating ? '#fbbf24' : 'none'}
          stroke={star <= activeRating ? '#fbbf24' : '#475569'}
          strokeWidth={1.5}
          onClick={() => interactive && onRatingChange && onRatingChange(star)}
          onMouseEnter={() => interactive && setHoverRating(star)}
          onMouseLeave={() => interactive && setHoverRating(0)}
        />
      ))}
    </div>
  );
};

export default RatingStars;
