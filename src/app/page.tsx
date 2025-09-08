
"use client";
import { useEffect, useState } from "react";
import { MovieList } from "../components/MovieList";
import { ReviewsList } from "../components/ReviewsList";
import { RecommendationSection } from "../components/RecommendationSection";
import { ImportLetterboxd } from "../components/ImportLetterboxd";

export type Movie = {
  id: string | number;
  title: string;
  year: number;
  genres: string[];
  imageUrl?: string;
  userRating?: number;
  watchedDate?: string;
};

export default function Home() {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [ratedMovies, setRatedMovies] = useState<Movie[]>([]);
  const [recommendations, setRecommendations] = useState<Movie[]>([]);

  const handleRateMovie = (movieId: number, rating: number) => {
    setMovies(prevMovies => prevMovies.map(movie => movie.id === movieId ? {
      ...movie,
      userRating: parseFloat(rating.toString())
    } : movie));
  };

  useEffect(() => {
    const rated = movies.filter(movie => movie.userRating !== undefined);
    setRatedMovies(rated);
  }, [movies]);

  const generateRecommendations = async () => {
    try {
      const res = await fetch("/recommend", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ user_id: 1, movies: ratedMovies }),
      });
      const data = await res.json();
  setRecommendations((data && data.recommendations) ? data.recommendations : []);
    } catch (error) {
      console.error("Failed to fetch recommendations:", error);
    }
  };

  const handleImportLetterboxd = (importedMovies: { title: string; year: number; userRating: number; watchedDate: string | null }[]) => {
    // Convert imported movies to Movie type (add genres as empty array)
    const convertedMovies: Movie[] = importedMovies.map((m, idx) => ({
      ...m,
      id: idx.toString(),
      genres: [],
      watchedDate: m.watchedDate ?? undefined
    }));
    // Fetch posters and update movies only after posters are fetched
    (async () => {
      try {
        const res = await fetch("/posters", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ movies: convertedMovies }),
        });
        const data = await res.json();
        let updatedMovies = convertedMovies;
        if (data && Array.isArray(data.movies)) {
          updatedMovies = convertedMovies.map((movie, idx) => ({
            ...movie,
            imageUrl: data.movies[idx]?.imageUrl || movie.imageUrl
          }));
        }
        setMovies(updatedMovies);
      } catch (error) {
        console.error("Failed to fetch posters for imported movies:", error);
        setMovies(convertedMovies);
      }
    })();
    return { matched: convertedMovies.length, unmatched: 0 };
  };

  return (
    <div className="min-h-screen bg-gray-100 text-gray-900">
      <header className="bg-blue-600 text-white p-4 shadow-md">
        <div className="container mx-auto">
          <h1 className="text-3xl font-bold">Movie Recommender</h1>
          <p className="text-blue-100">Rate movies and get personalized recommendations</p>
        </div>
      </header>
      <main className="container mx-auto p-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="md:col-span-2">
            <ImportLetterboxd onImport={(movies) => {
              return handleImportLetterboxd(movies);
            }} />
            <section className="mb-8">
              <h2 className="text-2xl font-bold mb-4">Your Movie Collection</h2>
              <p className="mb-4 text-gray-600">Movies from your Letterboxd ratings and more</p>
              <MovieList movies={movies} onRateMovie={handleRateMovie} />
            </section>
            <RecommendationSection recommendations={recommendations} onGenerateRecommendations={generateRecommendations} onRateMovie={handleRateMovie} hasRatings={ratedMovies.length > 0} />
          </div>
          <div className="md:col-span-1">
            <ReviewsList ratedMovies={ratedMovies} />
          </div>
        </div>
      </main>
    </div>
  );
}
