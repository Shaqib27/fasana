from pydantic import BaseModel, validator
from app.schemas.post_schema import VALID_REACTIONS


class AddReactionRequest(BaseModel):
    post_id: str
    reaction_type: str

    @validator("reaction_type")
    def validate_reaction(cls, v):
        if v not in VALID_REACTIONS:
            raise ValueError(f"Invalid reaction. Must be one of: {VALID_REACTIONS}")
        return v
