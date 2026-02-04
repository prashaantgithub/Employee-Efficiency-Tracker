from sqlalchemy import Column, Integer, String, Boolean, ForeignKey, DateTime, JSON
from sqlalchemy.orm import relationship
from datetime import datetime, time
from app.core.database import Base

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True, nullable=False)
    full_name = Column(String)
    hashed_password = Column(String, nullable=False)
    role = Column(String, default="EMPLOYEE")
    
    company_id = Column(Integer, ForeignKey("companies.id"), nullable=True)
    team_id = Column(Integer, ForeignKey("teams.id"), nullable=True)
    
    employee_id = Column(String, unique=True, nullable=True)
    allotted_hours_week = Column(Integer, default=40)
    
    created_at = Column(DateTime, default=datetime.utcnow)
    
    company = relationship("Company", back_populates="users")
    team = relationship("Team", back_populates="members", foreign_keys=[team_id])
    activities = relationship("Activity", back_populates="user")
    leaves = relationship("Leave", back_populates="user")
    productivity_scores = relationship("ProductivityScore", back_populates="user")

class Company(Base):
    __tablename__ = "companies"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    industry = Column(String)
    size = Column(String)
    country = Column(String, nullable=True)
    admin_name = Column(String)
    
    # New Settings
    working_days = Column(JSON, default=lambda: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"])
    shift_start_time = Column(String, default="09:00")
    shift_end_time = Column(String, default="17:00")
    lunch_start_time = Column(String, default="13:00")
    lunch_end_time = Column(String, default="14:00")

    created_at = Column(DateTime, default=datetime.utcnow)
    
    users = relationship("User", back_populates="company")
    teams = relationship("Team", back_populates="company")