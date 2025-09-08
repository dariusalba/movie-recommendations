import { Star } from 'lucide-react';
type RatingStarsProps = {
  rating: number;
  onRate: (rating: number) => void;
};

export function RatingStars({ rating, onRate }: RatingStarsProps) {
  return (
    <div className="flex">
      {[1, 2, 3, 4, 5].map(star => (
        <span key={star} className="relative flex">
          <button
            type="button"
            className="focus:outline-none px-0.5"
            style={{ width: 12 }}
            aria-label={`Rate ${star - 0.5}`}
            onClick={() => onRate(star - 0.5)}
          >
            <Star
              size={24}
              className={`cursor-pointer ${rating >= star - 0.5 ? (rating >= star ? 'fill-yellow-400 text-yellow-400' : 'fill-yellow-200 text-yellow-200') : 'text-gray-300'}`}
              style={{ position: 'absolute', left: 0, clipPath: 'inset(0 50% 0 0)' }}
            />
          </button>
          <button
            type="button"
            className="focus:outline-none px-0.5"
            style={{ width: 12 }}
            aria-label={`Rate ${star}`}
            onClick={() => onRate(star)}
          >
            <Star
              size={24}
              className={`cursor-pointer ${rating >= star ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`}
              style={{ position: 'absolute', right: 0, clipPath: 'inset(0 0 0 50%)' }}
            />
          </button>
        </span>
      ))}
    </div>
  );
}