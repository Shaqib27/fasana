from pydantic import BaseModel, validator

VALID_REASONS = ["Hate speech", "Harassment", "Explicit content", "Spam", "Illegal activity"]


class CreateReportRequest(BaseModel):
    post_id: str
    reason: str

    @validator("reason")
    def validate_reason(cls, v):
        if v not in VALID_REASONS:
            raise ValueError(f"Invalid reason. Must be one of: {VALID_REASONS}")
        return v
