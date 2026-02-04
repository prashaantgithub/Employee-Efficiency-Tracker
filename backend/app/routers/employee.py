from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import func
from app.core.database import get_db
from app.core.security import get_current_user
from app.models.leave import Leave
from app.models.user import User
from app.models.team import Team
from app.models.activity import Activity, ProductivityScore
from app.schemas.user import LeaveCreate, LeaveResponse, EmployeeSettings
from datetime import datetime, timedelta

router = APIRouter()

@router.get("/settings", response_model=EmployeeSettings)
def get_my_settings(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    if current_user.team_id:
        team = db.query(Team).filter(Team.id == current_user.team_id).first()
        if team:
            return EmployeeSettings(
                working_days=team.working_days or current_user.company.working_days,
                shift_start_time=team.shift_start_time or current_user.company.shift_start_time,
                shift_end_time=team.shift_end_time or current_user.company.shift_end_time,
                lunch_start_time=team.lunch_start_time or current_user.company.lunch_start_time,
                lunch_end_time=team.lunch_end_time or current_user.company.lunch_end_time,
            )
    return EmployeeSettings(
        working_days=current_user.company.working_days,
        shift_start_time=current_user.company.shift_start_time,
        shift_end_time=current_user.company.shift_end_time,
        lunch_start_time=current_user.company.lunch_start_time,
        lunch_end_time=current_user.company.lunch_end_time,
    )

@router.get("/stats")
def get_my_stats(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    today = datetime.utcnow().date()
    start_of_day = datetime.combine(today, datetime.min.time())
    
    score_today = db.query(ProductivityScore).filter(ProductivityScore.user_id == current_user.id, ProductivityScore.week_start_date >= start_of_day).first()
    
    worked_seconds_today = db.query(func.sum(Activity.duration_seconds)).filter(Activity.user_id == current_user.id, Activity.timestamp >= start_of_day).scalar() or 0
    
    dist = db.query(Activity.category, func.sum(Activity.duration_seconds)).filter(Activity.user_id == current_user.id, Activity.timestamp >= start_of_day).group_by(Activity.category).all()
    
    time_distribution = [{"name": d[0], "value": d[1]} for d in dist]

    trend = db.query(ProductivityScore).filter(ProductivityScore.user_id == current_user.id, ProductivityScore.week_start_date >= start_of_day - timedelta(days=7)).order_by(ProductivityScore.week_start_date).all()
    
    weekly_trend = [{"day": t.week_start_date.strftime("%a"), "score": t.score} for t in trend]
    
    burnout_msg = "You are maintaining a healthy balance."
    if score_today and score_today.burnout_risk == 'High':
        burnout_msg = "High workload detected. Consider taking a break."
    elif score_today and score_today.burnout_risk == 'Medium':
        burnout_msg = "Workload is increasing. Be mindful of your hours."

    return {
        "fullName": current_user.full_name, "score": score_today.score if score_today else 0,
        "workedHours": round(worked_seconds_today / 3600, 1),
        "allottedHours": current_user.allotted_hours_week / 5,
        "burnoutRisk": score_today.burnout_risk if score_today else "Low",
        "burnoutMsg": burnout_msg, "timeDistribution": time_distribution, "weeklyTrend": weekly_trend
    }

@router.get("/leaves", response_model=list[LeaveResponse])
def get_my_leaves(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    return db.query(Leave).filter(Leave.user_id == current_user.id).order_by(Leave.created_at.desc()).all()

@router.post("/leaves")
def apply_leave(leave: LeaveCreate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    req_date = datetime.strptime(leave.date, "%Y-%m-%d")
    is_late = False
    
    if leave.type not in ['Permission', 'Sick Leave'] and (req_date - datetime.utcnow()).total_seconds() < 6 * 3600:
        is_late = True
            
    new_leave = Leave(user_id=current_user.id, type=leave.type, start_date=req_date, reason=leave.reason, status="Pending", is_late_request=is_late)
    db.add(new_leave)
    db.commit()
    return {"message": "Leave application submitted successfully"}