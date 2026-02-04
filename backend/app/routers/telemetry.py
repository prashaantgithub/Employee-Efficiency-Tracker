from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.core.security import get_current_user
from app.schemas.activity import TelemetryPayload
from app.models.activity import Activity
from app.models.user import User
from app.services.scoring import calculate_daily_score
from datetime import datetime

router = APIRouter()

@router.post("/ingest")
def ingest_telemetry(payload: TelemetryPayload, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    user_id = current_user.id
    
    for item in payload.activities:
        activity = Activity(
            user_id=user_id,
            type=item.type,
            timestamp=item.timestamp,
            duration_seconds=item.duration_seconds,
            name=item.name,
            category=item.category
        )
        db.add(activity)
    
    db.commit()
    
    # Trigger scoring for today
    calculate_daily_score(db, user_id=user_id, date=datetime.utcnow())
    
    return {"status": "success", "events_processed": len(payload.activities)}