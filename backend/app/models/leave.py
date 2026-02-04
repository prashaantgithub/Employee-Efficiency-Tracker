from sqlalchemy import Column, Integer, String, ForeignKey, DateTime, Boolean
from sqlalchemy.orm import relationship, Mapped
from datetime import datetime
from app.core.database import Base

class Leave(Base):
    __tablename__ = "leaves"

    id: Mapped[int] = Column(Integer, primary_key=True, index=True)
    user_id: Mapped[int] = Column(Integer, ForeignKey("users.id"))
    
    type: Mapped[str] = Column(String)
    start_date: Mapped[datetime] = Column(DateTime, nullable=False)
    end_date: Mapped[datetime] = Column(DateTime, nullable=True)
    
    reason: Mapped[str] = Column(String)
    status: Mapped[str] = Column(String, default="Pending")
    
    is_late_request: Mapped[bool] = Column(Boolean, default=False)
    created_at: Mapped[datetime] = Column(DateTime, default=datetime.utcnow)
    
    user = relationship("User", back_populates="leaves")

    @property
    def employeeName(self) -> str:
        return self.user.full_name if self.user else ""