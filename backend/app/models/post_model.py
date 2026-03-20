from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime, timezone
import uuid


class PostModel(BaseModel):
    post_id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    # user_id: str
    user_id: Optional[str] = None
    # anonymous_name: str
    anonymous_name: Optional[str] = None
    content: str
    image_url: Optional[str] = None # New field for image URL
    category: str
    group_id: Optional[str] = None
    mood_tag: Optional[str] = None
    likes_count: int = 0
    comment_count: int = 0
    report_count: int = 0
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    is_flagged: bool = False
    trending_score: float = 0.0

    class Config:
        populate_by_name = True
