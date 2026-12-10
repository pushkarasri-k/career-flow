from typing import List

from fastapi import APIRouter, Depends, HTTPException, Response
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import Certification
from ..schemas import CertificationCreate, CertificationOut

router = APIRouter(
    prefix="/api/certifications",
    tags=["Certifications"]
)


@router.get("", response_model=List[CertificationOut])
def list_certifications(db: Session = Depends(get_db)):
    return db.query(Certification).order_by(Certification.id).all()


@router.post("", response_model=CertificationOut, status_code=201)
def create_certification(
    payload: CertificationCreate,
    db: Session = Depends(get_db)
):
    obj = Certification(**payload.model_dump())
    db.add(obj)
    db.commit()
    db.refresh(obj)
    return obj


@router.delete("/{certification_id}", status_code=204)
def delete_certification(
    certification_id: int,
    db: Session = Depends(get_db)
):
    obj = db.get(Certification, certification_id)

    if obj is None:
        raise HTTPException(
            status_code=404,
            detail="Certification not found"
        )

    db.delete(obj)
    db.commit()
    return Response(status_code=204)