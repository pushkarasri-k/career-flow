
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import Certification, Project, ResumeProfile
from ..schemas import (
    CertificationOut,
    ProjectOut,
    ResumeOut,
    ResumeProfileOut,
    ResumeProfileUpdate,
)

router = APIRouter(prefix="/api/resume", tags=["Resume"])


@router.get("", response_model=ResumeOut)
def get_resume(db: Session = Depends(get_db)):
    profile = db.get(ResumeProfile, 1)

    projects = db.query(Project).order_by(Project.id.desc()).all()
    certifications = (
        db.query(Certification).order_by(Certification.id.desc()).all()
    )

    return {
        "profile": profile,
        "projects": projects,
        "certifications": certifications,
    }


@router.put("/profile", response_model=ResumeProfileOut)
def update_resume_profile(
    payload: ResumeProfileUpdate,
    db: Session = Depends(get_db),
):
    profile = db.get(ResumeProfile, 1)

    if profile is None:
        profile = ResumeProfile(id=1, **payload.model_dump())
        db.add(profile)
    else:
        for key, value in payload.model_dump().items():
            setattr(profile, key, value)

    db.commit()
    db.refresh(profile)
    return profile

