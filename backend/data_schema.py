from pydantic import BaseModel
from typing import List, Optional

class Movie(BaseModel):
    title: str
    year: int
    userRating: float
    watchedDate: Optional[str] = None
    imageUrl: Optional[str] = None

class RecommendationRequest(BaseModel):
    user_id: int
    movies: List[Movie]
