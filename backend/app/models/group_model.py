from datetime import datetime
from pydantic import BaseModel
from typing import Optional


class GroupModel(BaseModel):
    name: str
    description: Optional[str] = None
    creator_id: str
    type: str  # public | invite
    invite_code: Optional[str] = None
    members_count: int = 1
    created_at: datetime = datetime.utcnow()


class GroupMemberModel(BaseModel):
    group_id: str
    user_id: str
    anonymous_name: str
    role: str = "member"  # admin | member
    joined_at: datetime = datetime.utcnow()