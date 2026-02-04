from sqlalchemy import Column, Integer, String, ForeignKey, DateTime, JSON
from sqlalchemy.orm import relationship, Mapped
from datetime import datetime
from app.core.database import Base

class Team(Base):
    __tablename__ = "teams"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    description = Column(String)
    
    company_id = Column(Integer, ForeignKey("companies.id"))
    lead_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    
    allotted_hours_week = Column(Integer, default=40)
    
    working_days = Column(JSON, nullable=True)
    shift_start_time = Column(String, nullable=True)
    shift_end_time = Column(String, nullable=True)
    lunch_start_time = Column(String, nullable=True)
    lunch_end_time = Column(String, nullable=True)
    
    created_at = Column(DateTime, default=datetime.utcnow)
    
    company = relationship("Company", back_populates="teams")
    members = relationship("User", back_populates="team", foreign_keys="User.team_id")
    
    leader = relationship("User", foreign_keys=[lead_id])

    @property
    def allottedHours(self) -> int:
        return self.allotted_hours_week
    
    @property
    def memberCount(self) -> int:
        return len(self.members)