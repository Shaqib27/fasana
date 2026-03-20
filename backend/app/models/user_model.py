from pydantic import BaseModel, Field, EmailStr
from typing import Optional
from datetime import datetime
import uuid


class UserModel(BaseModel):
    user_id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    anonymous_name: str

    email: Optional[EmailStr] = None
    password: Optional[str] = None

    created_at: datetime = Field(default_factory=datetime.utcnow)
    last_active: datetime = Field(default_factory=datetime.utcnow)
    post_count: int = 0
    total_likes_received: int = 0
    last_username_change: Optional[datetime] = None

    class Config:
        populate_by_name = True
