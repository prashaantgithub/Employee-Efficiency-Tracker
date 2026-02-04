from sqlalchemy import Column, Integer, String, Float, ForeignKey, DateTime, JSON
from sqlalchemy.orm import relationship
from datetime import datetime
from app.core.database import Base

class Activity(Base):
    __tablename__ = "activities"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    
    type = Column(String) # 'app', 'url', 'idle', 'login', 'logout'
    timestamp = Column(DateTime, default=datetime.utcnow)
    duration_seconds = Column(Integer, default=0)
    
    # Metadata for app/url details
    name = Column(String) 
    category = Column(String) # 'Work', 'Social', 'Entertainment', 'Idle'
    
    user = relationship("User", back_populates="activities")

class ProductivityScore(Base):
    __tablename__ = "productivity_scores"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    
    week_start_date = Column(DateTime)
    score = Column(Float) # 0-100
    burnout_risk = Column(String) # Low, Medium, High
    
    details = Column(JSON) # Store breakdown: focus, idle, etc.
    
    created_at = Column(DateTime, default=datetime.utcnow)
    
    user = relationship("User", back_populates="productivity_scores")