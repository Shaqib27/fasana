from pydantic import BaseModel, EmailStr
from datetime import datetime
from typing import Optional

class UserResponse(BaseModel):
    user_id: str
    anonymous_name: str

    email: Optional[EmailStr] = None

    created_at: datetime
    last_active: datetime
    post_count: int
    total_likes_received: int
    # last_username_change: datetime = None
    last_username_change: Optional[datetime] = None

class AuthResponse(BaseModel):
    token: str
    user: UserResponse
