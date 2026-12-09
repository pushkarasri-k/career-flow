from pydantic import BaseModel, Field
from typing import List

from fastapi import APIRouter, Depends, HTTPException, Response
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import Deadline
from ..schemas import DeadlineCreate, DeadlineOut
from ..ml.deadline_risk import predict_deadline_risk, TEST_ACCURACY

router = APIRouter(prefix="/api/deadlines", tags=["Deadlines"])


@router.get("", response_model=List[DeadlineOut])
def list_deadlines(db: Session = Depends(get_db)):
    return db.query(Deadline).order_by(Deadline.due_date, Deadline.id).all()


@router.post("", response_model=DeadlineOut, status_code=201)
def create_deadline(payload: DeadlineCreate, db: Session = Depends(get_db)):
    obj = Deadline(**payload.model_dump())
    db.add(obj)
    db.commit()
    db.refresh(obj)
    return obj


@router.delete("/{deadline_id}", status_code=204)
def delete_deadline(deadline_id: int, db: Session = Depends(get_db)):
    obj = db.get(Deadline, deadline_id)
    if obj is None:
        raise HTTPException(status_code=404, detail="Deadline not found")
    db.delete(obj)
    db.commit()
    return Response(status_code=204)

class DeadlineRiskInput(BaseModel):
    days_remaining: int = Field(ge=0, le=365)
    priority: int = Field(ge=1, le=3)
    completion_percent: int = Field(ge=0, le=100)


@router.post("/predict-risk")
def predict_risk(payload: DeadlineRiskInput):
    risk = predict_deadline_risk(
        payload.days_remaining,
        payload.priority,
        payload.completion_percent,
    )
    return {
        "predicted_risk": risk,
        "model_accuracy": round(TEST_ACCURACY, 3),
        "model": "Decision Tree Classifier",
    }
