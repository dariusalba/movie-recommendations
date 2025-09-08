# Movie Recommendation System

A full-stack movie recommendation web app that uses your personal ratings and a large movie dataset to suggest new movies, complete with posters and Letterboxd links. Built with FastAPI (Python backend), React (Vite frontend), and XGBoost for personalized recommendations.

## Features
- Import your Letterboxd ratings (CSV)
- Rate movies and get personalized recommendations
- Movie posters fetched directly from TMDb (no proxy, no OMDb fallback)
- Popularity filtering for better suggestions
- Direct links to Letterboxd for each movie
- Responsive, modern UI with Tailwind CSS
- Reviews list grouped by rating
- Recommendations update instantly after rating
- Backend logging for poster fetches and errors
- All CORS proxy logic and OMDb support removed for simplicity

## Tech Stack
- **Frontend:** React, Vite, TypeScript, Tailwind CSS
- **Backend:** FastAPI, Python, XGBoost, pandas
- **Data:** Large movie dataset (`movies_metadata.csv`)
- **APIs:** TMDb (API key required)

## Getting Started

### Prerequisites
- Node.js & npm
- Python 3.13+
- TMDb API key (add to `backend/.env`)

### Setup
1. **Clone the repo:**
	```sh
	git clone <your-repo-url>
	cd movie-recommendation-system
	```
2. **Install backend dependencies:**
	```sh
	cd backend
	pip install -r requirements.txt
	```
3. **Install frontend dependencies:**
	```sh
	cd ../
	npm install
	```
4. **Add API key:**
	- Edit `backend/.env` and add your TMDb API key:
	  ```env
	  TMDB_API_KEY=your_tmdb_key
	  ```
5. **Run the backend:**
	```sh
	cd backend
	uvicorn main:app --reload
	```
6. **Run the frontend:**
	```sh
	npm run dev
	```
7. **Open the app:**
	- Visit `http://localhost:5173` in your browser.

## Usage
- Import your Letterboxd ratings via CSV
- Rate movies in your collection
- Click "Generate Recommendations" to get suggestions
- Browse recommended movies, view posters, and open Letterboxd links
- See your reviews grouped by rating

## Project Structure
```
backend/
  main.py
  data_schema.py
  requirements.txt
  .env
  movie_data/
    movies_metadata.csv
src/
  App.tsx
  app/
    page.tsx
  components/
    MovieList.tsx
    MovieCard.tsx
    RecommendationSection.tsx
    ReviewsList.tsx
    ImportLetterboxd.tsx
  data/
    moviesData.tsx
  index.tsx
  index.css
vite.config.ts
postcss.config.js
tailwind.config.js
tsconfig.json
```

## API Endpoints
- `POST /recommend` — Get movie recommendations
- `POST /posters` — Fetch posters for imported movies

## Notes
- For development, Vite proxy is set up for API calls.
- Poster images are loaded directly from TMDb; CORS proxy logic and OMDb support have been removed.
- Backend logs poster fetches and errors for debugging.
