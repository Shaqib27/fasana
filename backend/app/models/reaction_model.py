from pydantic import BaseModel, Field
from datetime import datetime
import uuid


class ReactionModel(BaseModel):
    reaction_id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    post_id: str
    user_id: str
    reaction_type: str  # like, insightful, relatable
    created_at: datetime = Field(default_factory=datetime.utcnow)

    class Config:
        populate_by_name = True
