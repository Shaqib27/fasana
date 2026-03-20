from pydantic import BaseModel, Field
from datetime import datetime
import uuid


class ReportModel(BaseModel):
    report_id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    post_id: str
    reported_by: str
    reason: str
    timestamp: datetime = Field(default_factory=datetime.utcnow)

    class Config:
        populate_by_name = True
