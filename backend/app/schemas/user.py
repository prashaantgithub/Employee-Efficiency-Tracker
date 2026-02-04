from pydantic import BaseModel, EmailStr
from typing import Optional, List
from datetime import datetime

class UserBase(BaseModel):
    email: EmailStr
    full_name: str
    role: str

class UserCreate(UserBase):
    password: str
    company_id: int
    team_id: Optional[int] = None
    employee_id: Optional[str] = None
    allotted_hours_week: Optional[int] = 40

class EmployeeCreate(BaseModel):
    fullName: str
    email: EmailStr
    password: str
    role: str = "EMPLOYEE"
    teamId: Optional[int] = None
    allottedHours: int = 40

class UserResponse(BaseModel):
    id: int
    email: EmailStr
    full_name: str
    role: str
    company_id: Optional[int]
    team_id: Optional[int]
    created_at: datetime
    
    class Config:
        from_attributes = True

class LeaveCreate(BaseModel):
    type: str
    date: str
    reason: str

class LeaveResponse(BaseModel):
    id: int
    user_id: int
    type: str
    start_date: datetime
    status: str
    is_late_request: bool
    
    class Config:
        from_attributes = True

class EmployeeSettings(BaseModel):
    working_days: List[str]
    shift_start_time: str
    shift_end_time: str
    lunch_start_time: str
    lunch_end_time: str