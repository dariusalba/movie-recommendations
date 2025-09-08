"use client";

import { RatingStars } from './RatingStars';

type Movie = {
  id: string | number;
  title: string;
  year: number;
  genres: string[];
  imageUrl?: string;
  userRating?: number;
  watchedDate?: string;
};

interface MovieCardProps {
  movie: Movie;
  onRateMovie: (movieId: number, rating: number) => void;
}

export function MovieCard({ movie, onRateMovie }: MovieCardProps) {
  const { id, title, imageUrl, year, genres = [], userRating } = movie;
  const letterboxdUrl = `https://letterboxd.com/search/${encodeURIComponent(title)}/`;
  const fallbackImage = "https://via.placeholder.com/500x750?text=No+Poster";

  const validImageUrl = imageUrl && imageUrl.startsWith("http") ? imageUrl : fallbackImage;

  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden flex flex-col">
      <div className="relative h-64 overflow-hidden">
        <img src={validImageUrl} alt={title} className="w-full h-full object-cover" />
      </div>
      <div className="p-4 flex flex-col flex-grow">
        <h3 className="text-lg font-semibold mb-1">
          <a
            href={letterboxdUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:underline text-blue-700"
          >
            {title}
          </a>
        </h3>
        <p className="text-gray-500 text-sm mb-2">{year}</p>
        <div className="flex flex-wrap gap-1 mb-3">
          {(Array.isArray(genres) ? genres : []).map((genre, index) => (
            <span
              key={genre + '-' + index}
              className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full"
            >
              {genre}
            </span>
          ))}
        </div>
        <div className="mt-auto">
          <p className="text-sm font-medium mb-1">Your Rating:</p>
          <RatingStars
            rating={typeof userRating === 'number' ? userRating : 0}
            onRate={(rating: number) =>
              onRateMovie(typeof id === 'number' ? id : parseInt(id as string, 10), rating)
            }
          />
        </div>
      </div>
    </div>
  );
}
