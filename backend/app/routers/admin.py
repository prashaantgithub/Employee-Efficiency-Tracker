from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import func
from app.core.database import get_db
from app.core.security import get_current_user, get_password_hash
from app.models.user import User, Company
from app.models.team import Team
from app.models.activity import ProductivityScore
from app.schemas.team import TeamCreate, TeamResponse, TeamMemberUpdate, TeamUpdate
from app.schemas.user import EmployeeCreate, UserResponse
from app.schemas.company import CompanySettings
from typing import List
from datetime import datetime, timedelta

router = APIRouter()

@router.get("/settings", response_model=CompanySettings)
def get_company_settings(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    company = db.query(Company).filter(Company.id == current_user.company_id).first()
    return company

@router.put("/settings", response_model=CompanySettings)
def update_company_settings(settings: CompanySettings, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    company = db.query(Company).filter(Company.id == current_user.company_id).first()
    company.working_days = settings.working_days
    company.shift_start_time = settings.shift_start_time
    company.shift_end_time = settings.shift_end_time
    company.lunch_start_time = settings.lunch_start_time
    company.lunch_end_time = settings.lunch_end_time
    db.commit()
    db.refresh(company)
    return company

@router.get("/stats")
def get_company_stats(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    company_id = current_user.company_id
    avg_productivity = db.query(func.avg(ProductivityScore.score)).join(User).filter(User.company_id == company_id).scalar()
    teams_count = db.query(Team).filter(Team.company_id == company_id).count()
    employees_count = db.query(User).filter(User.company_id == company_id, User.role == 'EMPLOYEE').count()
    high_burnout_count = db.query(ProductivityScore).join(User).filter(User.company_id == company_id, ProductivityScore.burnout_risk == 'High').count()
    burnout_risk_percent = (high_burnout_count / employees_count * 100) if employees_count > 0 else 0
    today = datetime.utcnow().date()
    trend_data = []
    for i in range(7):
        day = today - timedelta(days=i)
        day_score = db.query(func.avg(ProductivityScore.score)).join(User).filter(User.company_id == company_id, func.date(ProductivityScore.week_start_date) == day).scalar()
        trend_data.append({"name": day.strftime("%a"), "score": round(day_score, 1) if day_score else 0})
    return {"avgProductivity": round(avg_productivity, 1) if avg_productivity else 0, "activeTeams": teams_count, "totalEmployees": employees_count, "burnoutRisk": round(burnout_risk_percent), "trendData": list(reversed(trend_data))}

@router.get("/teams", response_model=List[TeamResponse])
def get_teams(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    return db.query(Team).filter(Team.company_id == current_user.company_id).all()

@router.post("/teams", response_model=TeamResponse)
def create_team(team_data: TeamCreate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    new_team = Team(name=team_data.name, allotted_hours_week=team_data.allottedHours, company_id=current_user.company_id, working_days=team_data.working_days, shift_start_time=team_data.shift_start_time, shift_end_time=team_data.shift_end_time, lunch_start_time=team_data.lunch_start_time, lunch_end_time=team_data.lunch_end_time)
    db.add(new_team)
    db.commit()
    db.refresh(new_team)
    return new_team

@router.put("/teams/{team_id}", response_model=TeamResponse)
def update_team(team_id: int, team_data: TeamUpdate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    team = db.query(Team).filter(Team.id == team_id, Team.company_id == current_user.company_id).first()
    if not team:
        raise HTTPException(status_code=404, detail="Team not found")
    
    update_data = team_data.model_dump(exclude_unset=True)
    if 'leaderId' in update_data:
        team.lead_id = update_data.pop('leaderId')
    if 'allottedHours' in update_data:
        team.allotted_hours_week = update_data.pop('allottedHours')
        
    for key, value in update_data.items():
        setattr(team, key, value)
        
    db.commit()
    db.refresh(team)
    return team

@router.get("/employees", response_model=List[UserResponse])
def get_employees(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    return db.query(User).filter(User.company_id == current_user.company_id).all()

@router.post("/employees", response_model=UserResponse)
def add_employee(employee_data: EmployeeCreate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    if db.query(User).filter(User.email == employee_data.email).first():
        raise HTTPException(status_code=400, detail="Email already registered")
    team_id = employee_data.teamId if employee_data.teamId else None
    new_employee = User(email=employee_data.email, full_name=employee_data.fullName, hashed_password=get_password_hash(employee_data.password), role=employee_data.role, company_id=current_user.company_id, team_id=team_id, allotted_hours_week=employee_data.allottedHours)
    db.add(new_employee)
    db.commit()
    db.refresh(new_employee)
    return new_employee

@router.post("/teams/{team_id}/members")
def add_team_members(team_id: int, payload: TeamMemberUpdate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    db.query(User).filter(User.id.in_(payload.user_ids), User.company_id == current_user.company_id).update({"team_id": team_id}, synchronize_session=False)
    db.commit()
    return {"message": "Members added successfully"}

@router.delete("/teams/{team_id}/members/{user_id}")
def remove_team_member(team_id: int, user_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    user = db.query(User).filter(User.id == user_id, User.team_id == team_id, User.company_id == current_user.company_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found in this team")
    user.team_id = None
    db.commit()
    return {"message": "Member removed successfully"}