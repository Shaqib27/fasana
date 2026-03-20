from pydantic import BaseModel, Field, validator
from typing import Optional, List
from datetime import datetime


VALID_CATEGORIES = [
    "Confession",
    "Life Lessons",
    "Relationships",
    "Journey & Motivation",
    "Fantasy",
    "Humor",
    "Poetry Shayari",
    "Advice"
]

VALID_MOODS = ["Happy", "Sad", "Anxious", "Hopeful", "Angry", "Peaceful", "Confused", "Grateful"]

VALID_REACTIONS = ["like", "insightful", "relatable"]


class CreatePostRequest(BaseModel):
    content: str = Field(..., min_length=1, max_length=3500)
    category: str
    mood_tag: Optional[str] = None

    @validator("category")
    def validate_category(cls, v):
        if v not in VALID_CATEGORIES:
            raise ValueError(f"Invalid category. Must be one of: {VALID_CATEGORIES}")
        return v

    @validator("mood_tag")
    def validate_mood(cls, v):
        if v and v not in VALID_MOODS:
            raise ValueError(f"Invalid mood. Must be one of: {VALID_MOODS}")
        return v


class PostResponse(BaseModel):
    post_id: str
    user_id: str
    anonymous_name: str
    content: str
    image_url: Optional[str] = None
    category: str
    mood_tag: Optional[str]
    likes_count: int
    comment_count: int
    report_count: int
    created_at: datetime
    is_flagged: bool
    trending_score: float
    user_reaction: Optional[str] = None
    level: Optional[str] = None

class FeedResponse(BaseModel):
    posts: List[PostResponse]
    total: int
    page: int
    limit: int
    has_more: bool
    total_likes: Optional[int] = 0

