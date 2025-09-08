import { MovieCard } from "./MovieCard";
// If using Next.js app directory, you may need to add 'use client' at the top if this component uses hooks or state
// "use client";
type Movie = {
  id: string | number;
  title: string;
  year: number;
  genres: string[];
  imageUrl?: string;
  userRating?: number;
  watchedDate?: string;
};

interface MovieListProps {
  movies: Movie[];
  onRateMovie: (movieId: number, rating: number) => void;
}

export function MovieList({
  movies,
  onRateMovie
}: MovieListProps) {
  return <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
  {movies.map((movie: Movie, idx: number) => <MovieCard key={(movie.id ?? movie.title + '-' + movie.year + '-' + idx)} movie={movie} onRateMovie={onRateMovie} />)}
    </div>;
}