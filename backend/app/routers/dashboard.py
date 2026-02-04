from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session, noload
from sqlalchemy import func
from app.core.database import get_db
from app.core.security import get_current_user
from app.models.team import Team
from app.models.user import User
from app.models.activity import ProductivityScore, Activity
from app.models.leave import Leave
from datetime import datetime, time, timedelta

router = APIRouter()

@router.get("/teams/{team_id}/stats")
def get_team_stats(team_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    team = db.query(Team).options(noload(Team.members)).filter(Team.id == team_id).first()
    if not team or team.company_id != current_user.company_id:
        raise HTTPException(status_code=404, detail="Team not found")

    member_ids_query = db.query(User.id).filter(User.team_id == team_id)
    member_ids = [m[0] for m in member_ids_query.all()]

    if not member_ids:
        lead_name = db.query(User.full_name).filter(User.id == team.lead_id).scalar()
        return {"id": team_id, "avgScore": 0, "activeCount": 0, "totalCount": 0, "idleCount": 0, "burnoutCount": 0, "leadName": lead_name or "Not Assigned"}

    today = datetime.utcnow().date()
    start_of_day = datetime.combine(today, time.min)

    avg_score = db.query(func.avg(ProductivityScore.score)).filter(ProductivityScore.user_id.in_(member_ids), ProductivityScore.week_start_date >= start_of_day).scalar()
    total_count = len(member_ids)
    
    five_minutes_ago = datetime.utcnow() - timedelta(minutes=5)
    active_members = db.query(func.count(func.distinct(Activity.user_id))).filter(
        Activity.user_id.in_(member_ids),
        Activity.timestamp >= five_minutes_ago
    ).scalar()

    burnout_count = db.query(ProductivityScore).filter(ProductivityScore.user_id.in_(member_ids), ProductivityScore.week_start_date >= start_of_day, ProductivityScore.burnout_risk == "High").count()

    lead_name = db.query(User.full_name).filter(User.id == team.lead_id).scalar()

    return {
        "id": team_id,
        "avgScore": round(avg_score, 1) if avg_score else 0,
        "activeCount": active_members,
        "totalCount": total_count,
        "idleCount": 0,
        "burnoutCount": burnout_count,
        "leadName": lead_name or "Not Assigned"
    }

@router.get("/teams/{team_id}/members")
def get_team_members(team_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    members = db.query(User).filter(User.team_id == team_id).all()
    results = []
    today = datetime.combine(datetime.utcnow().date(), time.min)
    five_minutes_ago = datetime.utcnow() - timedelta(minutes=5)

    for m in members:
        score_today = db.query(ProductivityScore.score).filter(ProductivityScore.user_id == m.id, ProductivityScore.week_start_date >= today).scalar()
        
        last_activity = db.query(func.max(Activity.timestamp)).filter(
            Activity.user_id == m.id, Activity.timestamp >= today
        ).scalar()
        is_online = bool(last_activity and last_activity >= five_minutes_ago)

        results.append({
            "id": m.id, "name": m.full_name, "email": m.email,
            "isOnline": is_online,
            "score": score_today or 0,
        })
    return results

@router.get("/teams/{team_id}/leaves")
def get_team_leave_requests(team_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    return db.query(Leave).join(User).filter(User.team_id == team_id, Leave.status == "Pending").all()

@router.post("/teams/leaves/{leave_id}/approve")
def approve_leave(leave_id: int, status: str, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    leave = db.query(Leave).filter(Leave.id == leave_id).first()
    if not leave:
        raise HTTPException(status_code=404, detail="Leave request not found")

    leave.status = status
    db.commit()
    return {"message": f"Leave status updated to {status}"}