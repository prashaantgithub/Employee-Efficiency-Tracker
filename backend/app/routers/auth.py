from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.core.security import verify_password, get_password_hash, create_access_token
from app.models.user import User, Company
from app.schemas.auth import Login, Token, CompanyRegister

router = APIRouter()

@router.post("/register-company", response_model=Token)
def register_company(data: CompanyRegister, db: Session = Depends(get_db)):
    clean_email = data.email.lower().strip()
    user = db.query(User).filter(User.email == clean_email).first()
    if user:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    new_company = Company(
        name=data.companyName,
        industry=data.industry,
        size=data.companySize,
        country=data.country,
        admin_name=data.fullName
    )
    db.add(new_company)
    db.commit()
    db.refresh(new_company)
    
    new_user = User(
        email=clean_email,
        full_name=data.fullName,
        hashed_password=get_password_hash(data.password),
        role="COMPANY_ADMIN",
        company_id=new_company.id
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    
    access_token = create_access_token(data={"sub": new_user.email, "role": new_user.role})
    
    return {
        "access_token": access_token, 
        "token_type": "bearer",
        "user": {
            "id": new_user.id,
            "email": new_user.email,
            "full_name": new_user.full_name,
            "role": new_user.role,
            "company_id": new_company.id
        }
    }

@router.post("/login", response_model=Token)
def login(creds: Login, db: Session = Depends(get_db)):
    clean_email = creds.email.lower().strip()
    user = db.query(User).filter(User.email == clean_email).first()
    if not user or not verify_password(creds.password, user.hashed_password):
        raise HTTPException(status_code=401, detail="Incorrect email or password")
    
    access_token = create_access_token(data={"sub": user.email, "role": user.role})
    
    return {
        "access_token": access_token, 
        "token_type": "bearer",
        "user": {
            "id": user.id,
            "email": user.email,
            "full_name": user.full_name,
            "role": user.role,
            "team_id": user.team_id,
            "company_id": user.company_id
        }
    }

@router.get("/me")
def read_users_me():
    return {"status": "ok"}