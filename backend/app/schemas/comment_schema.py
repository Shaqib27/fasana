from pydantic import BaseModel, Field
from typing import List
from datetime import datetime


class CreateCommentRequest(BaseModel):
    post_id: str
    comment_text: str = Field(..., min_length=1, max_length=300)


class CommentResponse(BaseModel):
    comment_id: str
    post_id: str
    user_id: str
    anonymous_name: str
    comment_text: str
    created_at: datetime


class CommentsListResponse(BaseModel):
    comments: List[CommentResponse]
    total: int
