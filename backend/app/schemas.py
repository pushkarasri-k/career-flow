from datetime import date
from typing import List, Literal, Optional

from pydantic import BaseModel, ConfigDict, Field

Status = Literal["Applied", "Online Assessment", "Interview", "Offer", "Rejected"]


class _Input(BaseModel):
    # Trim spaces so "   " is rejected as empty.
    model_config = ConfigDict(str_strip_whitespace=True)


# ---------- Applications ----------
class ApplicationCreate(_Input):
    company: str = Field(min_length=1, max_length=100)
    logo_url: Optional[str] = None
    role: str = Field(min_length=1, max_length=150)
    package: str = Field(default="", max_length=50)
    location: str = Field(default="", max_length=100)
    date_applied: date
    status: Status = "Applied"


class ApplicationOut(ApplicationCreate):
    id: int
    model_config = ConfigDict(from_attributes=True)


class StatusUpdate(_Input):
    status: Status


# ---------- Projects ----------
class ProjectCreate(_Input):
    title: str = Field(min_length=1, max_length=120)
    description: str = Field(default="", max_length=2000)
    github_url: str = Field(min_length=1, max_length=300)
    tech_stack: List[str] = Field(min_length=1)


class ProjectOut(ProjectCreate):
    id: int
    model_config = ConfigDict(from_attributes=True)


# ---------- Hot Leads ----------
class HotLeadCreate(_Input):
    company: str = Field(min_length=1, max_length=100)
    role: str = Field(min_length=1, max_length=150)
    deadline: Optional[date] = None


class HotLeadOut(HotLeadCreate):
    id: int
    model_config = ConfigDict(from_attributes=True)


# ---------- Deadlines ----------
class DeadlineCreate(_Input):
    title: str = Field(min_length=1, max_length=150)
    company: str = Field(default="", max_length=100)
    due_date: date


class DeadlineOut(DeadlineCreate):
    id: int
    model_config = ConfigDict(from_attributes=True)



# ---------- Certifications ----------
class CertificationCreate(_Input):
    name: str = Field(min_length=1, max_length=150)
    organization: str = Field(default="", max_length=150)
    certificate_url: str = Field(default="", max_length=500)


class CertificationOut(CertificationCreate):
    id: int
    model_config = ConfigDict(from_attributes=True)

# ---------- Resume ----------
class ResumeProfileUpdate(_Input):
    full_name: str = Field(default="", max_length=150)
    email: str = Field(default="", max_length=150)
    phone: str = Field(default="", max_length=30)
    location: str = Field(default="", max_length=150)
    linkedin_url: str = Field(default="", max_length=300)
    github_url: str = Field(default="", max_length=300)
    summary: str = Field(default="", max_length=1000)
    education: str = Field(default="", max_length=2000)
    skills: str = Field(default="", max_length=1000)


class ResumeProfileOut(ResumeProfileUpdate):
    id: int
    model_config = ConfigDict(from_attributes=True)


class ResumeOut(BaseModel):
    profile: Optional[ResumeProfileOut] = None
    projects: List[ProjectOut]
    certifications: List[CertificationOut]