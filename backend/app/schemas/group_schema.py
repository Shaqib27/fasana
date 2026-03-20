from pydantic import BaseModel
from typing import Optional


class GroupCreate(BaseModel):
    name: str
    description: Optional[str] = None
    type: str  # public | invite


class GroupResponse(BaseModel):
    group_id: str
    name: str
    description: Optional[str]
    members_count: int
    type: str
    invite_code: Optional[str] = None
    creator_id: Optional[str] = None


class GroupJoinResponse(BaseModel):
    message: str