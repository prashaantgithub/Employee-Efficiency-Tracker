from pydantic import BaseModel
from typing import Optional, List
from .user import UserResponse

class WorkingSettings(BaseModel):
    working_days: Optional[List[str]] = None
    shift_start_time: Optional[str] = None
    shift_end_time: Optional[str] = None
    lunch_start_time: Optional[str] = None
    lunch_end_time: Optional[str] = None

class TeamBase(BaseModel):
    name: str

class TeamCreate(TeamBase, WorkingSettings):
    allottedHours: int

class TeamUpdate(BaseModel):
    name: Optional[str] = None
    allottedHours: Optional[int] = None
    leaderId: Optional[int] = None
    working_days: Optional[List[str]] = None
    shift_start_time: Optional[str] = None
    shift_end_time: Optional[str] = None
    lunch_start_time: Optional[str] = None
    lunch_end_time: Optional[str] = None

class TeamResponse(TeamBase, WorkingSettings):
    id: int
    company_id: int
    lead_id: Optional[int] = None
    memberCount: Optional[int] = 0
    avgScore: Optional[float] = 0.0
    allottedHours: int

    class Config:
        from_attributes = True

class TeamStats(BaseModel):
    id: int
    name: str
    avgScore: float
    activeCount: int
    totalCount: int
    idleCount: int
    burnoutCount: int

class TeamMemberUpdate(BaseModel):
    user_ids: List[int]