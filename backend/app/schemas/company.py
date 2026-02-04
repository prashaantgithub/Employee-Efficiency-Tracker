from pydantic import BaseModel
from typing import List, Optional

class CompanySettings(BaseModel):
    working_days: List[str]
    shift_start_time: str
    shift_end_time: str
    lunch_start_time: str
    lunch_end_time: str