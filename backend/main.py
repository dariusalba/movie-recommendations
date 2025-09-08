from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from data_schema import Movie, RecommendationRequest
import xgboost as xgb
import numpy as np
import pandas as pd
import os
import httpx
import asyncio
from fastapi.responses import StreamingResponse
import io
from dotenv import load_dotenv
import urllib.parse

load_dotenv()
poster_cache = {}
TMDB_API_KEY = os.getenv("TMDB_API_KEY")


def build_poster_map():
    df = pd.read_csv(
        "movie_data/movies_metadata.csv",
        low_memory=False,
        dtype={"popularity": "str"}
    )
    df = df.dropna(subset=["title", "release_date"]).copy()
    df["year"] = df["release_date"].str[:4].astype(int)
    poster_map = {}
    for _, row in df.iterrows():
        title = str(row["title"]).lower()
        year = int(row["year"])
        key = (title, year)
        if pd.notnull(row.get("poster_path", None)):
            poster_map[key] = f"https://image.tmdb.org/t/p/w500{row['poster_path']}"
        elif pd.notnull(row.get("imageUrl", None)):
            poster_map[key] = row["imageUrl"]
    return poster_map


async def fetch_tmdb_poster(title, year):
    if not TMDB_API_KEY:
        return None
    try:
        url = f"https://api.themoviedb.org/3/search/movie?api_key={TMDB_API_KEY}&query={title}&year={year}"
        async with httpx.AsyncClient() as client:
            resp = await client.get(url)
            if resp.status_code == 200:
                results = resp.json().get("results", [])
                if results:
                    poster_path = results[0].get("poster_path")
                    if poster_path:
                        return f"https://image.tmdb.org/t/p/w500{poster_path}"
    except Exception as e:
        print(f"TMDb fetch error for '{title}' ({year}): {e}")
    return None


async def get_poster_for_movie(m, poster_map):
    title = str(m.get("title", "")).strip()
    year = int(m.get("year", 0))
    cache_key = f"{title.lower()}_{year}"

    if cache_key in poster_cache:
        return {**m, "imageUrl": poster_cache[cache_key]}

    # Check poster_map first
    poster = poster_map.get((title.lower(), year))
    broken_posters = [
        None, "", "N/A",
        "https://image.tmdb.org/t/p/w500None",
        "https://image.tmdb.org/t/p/w500",
        "https://via.placeholder.com/500x750?text=No+Poster"
    ]
    if poster and poster not in broken_posters:
        poster_cache[cache_key] = poster
        return {**m, "imageUrl": poster}

    # Use OMDb if not found or broken
    OMDB_API_KEY = os.getenv("OMDB_API_KEY")
    omdb_url = None
    if OMDB_API_KEY:
        try:
            url = f"http://www.omdbapi.com/?t={urllib.parse.quote(title)}&y={year}&apikey={OMDB_API_KEY}"
            async with httpx.AsyncClient() as client:
                resp = await client.get(url)
                if resp.status_code == 200:
                    data = resp.json()
                    omdb_url = data.get("Poster")
        except Exception as e:
            print(f"OMDb fetch error for '{title}' ({year}): {e}")

        # Use OMDb first, fallback to TMDb if OMDb fails/quota exceeded
        tmdb_url = None
        omdb_failed = False
        if omdb_url and omdb_url not in broken_posters and not omdb_failed:
            poster = omdb_url
        else:
            # Fallback to TMDb
            if TMDB_API_KEY:
                try:
                    tmdb_api_url = f"https://api.themoviedb.org/3/search/movie?api_key={TMDB_API_KEY}&query={urllib.parse.quote(title)}&year={year}"
                    async with httpx.AsyncClient() as client:
                        resp = await client.get(tmdb_api_url)
                        if resp.status_code == 200:
                            results = resp.json().get("results", [])
                            if results:
                                poster_path = results[0].get("poster_path")
                                if poster_path:
                                    tmdb_url = f"https://image.tmdb.org/t/p/w500{poster_path}"
                except Exception as e:
                    print(f"TMDb fetch error for '{title}' ({year}): {e}")
            if tmdb_url and tmdb_url not in broken_posters:
                poster = tmdb_url
            else:
                poster = "https://via.placeholder.com/500x750?text=No+Poster"

    poster_cache[cache_key] = poster
    return {**m, "imageUrl": poster}


app = FastAPI()
poster_cache = {}

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.post("/posters")
async def get_posters(request: Request):
    body = await request.json()
    movies = body.get("movies", [])
    poster_map = build_poster_map()
    movies_with_posters = await asyncio.gather(
        *(get_poster_for_movie(m, poster_map) for m in movies)
    )
    return {"movies": movies_with_posters}


@app.post("/recommend")
async def recommend(request: RecommendationRequest):
    import ast

    # Load full movie dataset
    df = pd.read_csv(
        "movie_data/movies_metadata.csv",
        low_memory=False,
        dtype={"popularity": "str"}
    )
    df = df.dropna(subset=["title", "release_date"]).copy()
    df["year"] = df["release_date"].str[:4].astype(int)

    rated = [m for m in request.movies if m.userRating is not None]
    rated_titles = set(m.title.lower() for m in rated)
    poster_map = build_poster_map()

    for m in rated:
        key = (m.title.lower(), m.year)
        poster = poster_map.get(key)
        print(f"TMDb poster search: title='{m.title}', year={m.year}, result='{poster}'")
        if poster:
            m.imageUrl = poster

    candidate_df = df[~df["title"].str.lower().isin(rated_titles)]
    if "vote_count" in candidate_df.columns:
        candidate_df = candidate_df[candidate_df["vote_count"].astype(float) >= 2000]

    if candidate_df.empty or not rated:
        print(f"No candidates or no rated movies for user {request.user_id}")
        return {"recommendations": []}

    def extract_genre_names(genres_str):
        try:
            genres = ast.literal_eval(genres_str)
            return [g["name"] for g in genres if "name" in g]
        except Exception:
            return []

    all_genres = set()
    for gstr in candidate_df["genres"].dropna():
        all_genres.update(extract_genre_names(gstr))

    genre_list = sorted(list(all_genres))
    genre_to_idx = {g: i for i, g in enumerate(genre_list)}

    def movie_features(movie):
        features = [movie.year]
        features.append(float(movie.userRating))

        genres = []
        if hasattr(movie, 'genres') and isinstance(movie.genres, list):
            genres = movie.genres
        elif hasattr(movie, 'genres') and isinstance(movie.genres, str):
            try:
                genres = ast.literal_eval(movie.genres)
                genres = [g["name"] for g in genres if "name" in g]
            except Exception:
                genres = []

        features_genre_vec = [0] * len(genre_list)
        for g in genres:
            if g in genre_to_idx:
                features_genre_vec[genre_to_idx[g]] = 1
        features.extend(features_genre_vec)
        return features

    def row_features(row):
        features = [row["year"]]
        features.append(float(row.get("vote_average", 0)))

        genre_vec = [0] * len(genre_list)
        for g in extract_genre_names(row["genres"]):
            if g in genre_to_idx:
                genre_vec[genre_to_idx[g]] = 1
        features.extend(genre_vec)
        return features

    try:
        X = np.array([movie_features(m) for m in rated])
        y = np.array([m.userRating for m in rated])
        model = xgb.XGBRegressor()
        model.fit(X, y)

        X_candidates = np.array([row_features(row) for _, row in candidate_df.iterrows()])
        preds = model.predict(X_candidates)
        candidate_df = candidate_df.sample(frac=1).reset_index(drop=True)
        preds = preds[candidate_df.index]
        top_indices = np.argsort(-preds)[:15]
        recommended = candidate_df.iloc[top_indices]

        recs = []
        for _, row in recommended.iterrows():
            recs.append({
                "title": row["title"],
                "year": row["year"],
                "genres": [g for g in extract_genre_names(row["genres"])] if "genres" in row else [],
                "imageUrl": poster_map.get((str(row["title"]).lower(), int(row["year"])), None)
            })

        print(f"Returning {len(recs)} recommendations for user {request.user_id}")
        return {"recommendations": recs}

    except Exception as e:
        print(f"Error generating recommendations: {e}")
        return {"recommendations": []}
