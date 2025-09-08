"use client";
import { useMemo } from 'react';
import { Star } from 'lucide-react';

type Movie = {
  id: string | number;
  title: string;
  year: number;
  genres: string[];
  imageUrl?: string;
  userRating?: number;
  watchedDate?: string;
};

interface ReviewsListProps {
  ratedMovies: Movie[];
}

export function ReviewsList({
  ratedMovies
}: ReviewsListProps) {
  const ratingGroups = useMemo(() => {
    // Initialize groups for 0.5 to 5 in 0.5 increments
    const groups: { [key: string]: any[] } = {};
    for (let r = 0.5; r <= 5; r += 0.5) {
      groups[r.toString()] = [];
    }
    ratedMovies.forEach(movie => {
      if (typeof movie.userRating === 'number') {
        const key = movie.userRating.toString();
        if (!groups[key]) groups[key] = [];
        groups[key].push(movie);
      }
    });
    return groups;
  }, [ratedMovies]);
  if (ratedMovies.length === 0) {
    return <div className="bg-white p-6 rounded-lg shadow-md">
        <h2 className="text-2xl font-bold mb-4">Your Reviews</h2>
        <p className="text-gray-500">You haven't rated any movies yet.</p>
      </div>;
  }
  const ratingRows = [...Array(10)].map((_, i) => {
    const rating = 5 - i * 0.5;
    const key = rating.toString();
    return (
      <div key={key} className="mb-6">
        <div className="flex items-center mb-2">
          <div className="flex mr-2">
            {[...Array(Math.floor(rating))].map((_, j) => <Star key={j} size={16} className="fill-yellow-400 text-yellow-400" />)}
            {rating % 1 !== 0 && <Star size={16} className="fill-yellow-200 text-yellow-200" />}
          </div>
          <h3 className="text-lg font-semibold">
            {rating} Star{rating !== 1 ? 's' : ''} ({ratingGroups[key]?.length || 0})
          </h3>
        </div>
        {ratingGroups[key]?.length > 0 ? (
          <ul className="pl-6 list-disc">
            {ratingGroups[key].map((movie: any) => (
              <li key={movie.id} className="mb-1">
                {movie.title} ({movie.year})
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-gray-500 text-sm">
            No movies rated with {rating} star{rating !== 1 ? 's' : ''}.
          </p>
        )}
      </div>
    );
  });

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <h2 className="text-2xl font-bold mb-4">Your Reviews</h2>
      {ratingRows}
    </div>
  );
}