from pydantic import BaseModel, Field
import uuid
from datetime import datetime, timezone
from pydantic import Field



class CommentModel(BaseModel):
    comment_id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    post_id: str
    user_id: str
    anonymous_name: str
    comment_text: str
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

    class Config:
        populate_by_name = True
