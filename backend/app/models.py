
from sqlalchemy import JSON, Column, Date, Integer, String

from .database import Base


class Application(Base):
    __tablename__ = "applications"

    id = Column(Integer, primary_key=True, index=True)
    company = Column(String, nullable=False)
    logo_url = Column(String, nullable=True)
    role = Column(String, nullable=False)
    package = Column(String, nullable=False, default="")
    location = Column(String, nullable=False, default="")
    date_applied = Column(Date, nullable=False)
    status = Column(String, nullable=False, default="Applied")


class Project(Base):
    __tablename__ = "projects"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String, nullable=False)
    description = Column(String, nullable=False, default="")
    github_url = Column(String, nullable=False)
    tech_stack = Column(JSON, nullable=False, default=list)


class HotLead(Base):
    __tablename__ = "hot_leads"

    id = Column(Integer, primary_key=True, index=True)
    company = Column(String, nullable=False)
    role = Column(String, nullable=False)
    deadline = Column(Date, nullable=True)


class Deadline(Base):
    __tablename__ = "deadlines"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String, nullable=False)
    company = Column(String, nullable=False, default="")
    due_date = Column(Date, nullable=False)


class Certification(Base):
    __tablename__ = "certifications"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    organization = Column(String, nullable=False, default="")
    certificate_url = Column(String, nullable=False, default="")


class ResumeProfile(Base):
    __tablename__ = "resume_profiles"

    id = Column(Integer, primary_key=True, index=True)
    full_name = Column(String, nullable=False, default="")
    email = Column(String, nullable=False, default="")
    phone = Column(String, nullable=False, default="")
    location = Column(String, nullable=False, default="")
    linkedin_url = Column(String, nullable=False, default="")
    github_url = Column(String, nullable=False, default="")
    summary = Column(String, nullable=False, default="")
    education = Column(String, nullable=False, default="")
    skills = Column(String, nullable=False, default="")