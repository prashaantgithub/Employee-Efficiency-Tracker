from pydantic import BaseModel, EmailStr
from typing import Optional

class Token(BaseModel):
    access_token: str
    token_type: str
    user: dict

class TokenData(BaseModel):
    email: Optional[str] = None
    role: Optional[str] = None

class Login(BaseModel):
    email: str
    password: str

class CompanyRegister(BaseModel):
    companyName: str
    industry: str
    companySize: str
    country: str  # Added Country
    fullName: str
    email: EmailStr
    password: str