from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime

class ActivityData(BaseModel):
    type: str
    timestamp: datetime
    duration_seconds: int
    name: Optional[str] = None
    category: Optional[str] = None

class TelemetryPayload(BaseModel):
    activities: List[ActivityData]