"use client";
import { Sparkles } from 'lucide-react';
import { MovieList } from './MovieList';
import { Movie } from "../app/page";

interface RecommendationSectionProps {
  recommendations: Movie[];
  onGenerateRecommendations: () => void;
  onRateMovie: (movieId: number, rating: number) => void;
  hasRatings: boolean;
}

export function RecommendationSection({
  recommendations,
  onGenerateRecommendations,
  onRateMovie,
  hasRatings
}: RecommendationSectionProps) {
  return <section className="mb-8">
      <h2 className="text-2xl font-bold mb-4">Recommendations For You</h2>
      <div className="mb-4">
        <button onClick={onGenerateRecommendations} disabled={!hasRatings} className={`flex items-center px-4 py-2 rounded-md text-white 
            ${hasRatings ? 'bg-blue-600 hover:bg-blue-700' : 'bg-gray-400 cursor-not-allowed'}`}>
          <Sparkles size={18} className="mr-2" />
          Generate Recommendations
        </button>
        {!hasRatings && <p className="mt-2 text-sm text-gray-500">
            Rate some movies first to get recommendations
          </p>}
      </div>
      {recommendations.length > 0 ? <MovieList movies={recommendations} onRateMovie={onRateMovie} /> : <div className="bg-gray-50 border border-gray-200 rounded-lg p-8 text-center">
          <p className="text-gray-600">
            {hasRatings ? 'Click the button above to get personalized recommendations based on your ratings' : 'Rate some movies to get started with recommendations'}
          </p>
        </div>}
    </section>;
}