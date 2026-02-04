from sqlalchemy.orm import Session
from sqlalchemy import func
from app.models.activity import Activity, ProductivityScore
from app.services.ml_engine import ml_engine
from datetime import datetime, timedelta

def calculate_daily_score(db: Session, user_id: int, date: datetime):
    start_of_day = date.replace(hour=0, minute=0, second=0, microsecond=0)
    end_of_day = date.replace(hour=23, minute=59, second=59, microsecond=999999)
    
    activities = db.query(Activity).filter(
        Activity.user_id == user_id,
        Activity.timestamp >= start_of_day,
        Activity.timestamp <= end_of_day
    ).all()
    
    if not activities:
        return 0

    raw_data = [
        {"category": a.category, "duration_seconds": a.duration_seconds, "timestamp": a.timestamp}
        for a in activities
    ]
    
    features = ml_engine.feature_engineering(raw_data)
    score = ml_engine.predict_productivity_score(features)
    
    # Burnout Check
    seven_days_ago = start_of_day - timedelta(days=7)
    
    # Query total work seconds per day for the last 7 days
    daily_work_seconds = db.query(
        func.date(Activity.timestamp),
        func.sum(Activity.duration_seconds)
    ).filter(
        Activity.user_id == user_id,
        Activity.timestamp >= seven_days_ago,
        Activity.timestamp < start_of_day,
        Activity.category.in_(['Work', 'Communication'])
    ).group_by(
        func.date(Activity.timestamp)
    ).order_by(
        func.date(Activity.timestamp)
    ).all()

    daily_hours = [s / 3600 for _, s in daily_work_seconds]
    # Add today's hours
    today_hours = features.get('total_duration', 0) / 3600
    daily_hours.append(today_hours)

    risk = ml_engine.assess_burnout_risk(daily_hours)
    
    existing = db.query(ProductivityScore).filter(
        ProductivityScore.user_id == user_id,
        ProductivityScore.week_start_date == start_of_day
    ).first()
    
    if existing:
        existing.score = score
        existing.burnout_risk = risk
        existing.details = features
    else:
        new_score = ProductivityScore(
            user_id=user_id,
            week_start_date=start_of_day,
            score=score,
            burnout_risk=risk,
            details=features
        )
        db.add(new_score)
    
    db.commit()
    return score