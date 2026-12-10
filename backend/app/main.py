import os
from contextlib import asynccontextmanager
from pathlib import Path

from fastapi import FastAPI, HTTPException
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles

from .database import Base, SessionLocal, engine
from .routes import applications, certifications, deadlines, leads, projects, resume 
from .seed import seed


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Create tables
    Base.metadata.create_all(bind=engine)

    # Add description column to existing projects table if missing
    from sqlalchemy import inspect, text

    inspector = inspect(engine)
    project_columns = [column["name"] for column in inspector.get_columns("projects")]

    if "description" not in project_columns:
        with engine.begin() as connection:
            connection.execute(
                text("ALTER TABLE projects ADD COLUMN description VARCHAR DEFAULT '' NOT NULL")
            )

    db = SessionLocal()
    try:
        seed(db)
    finally:
        db.close()

    yield


app = FastAPI(title="PlacePilot API", lifespan=lifespan)

app.include_router(applications.router)
app.include_router(projects.router)
app.include_router(leads.router)
app.include_router(deadlines.router)
app.include_router(certifications.router)
app.include_router(resume.router)

@app.get("/api/health")
def health():
    return {"status": "ok"}


# In Docker/production the built React app is copied to "static" and served here.
# Locally this folder doesn't exist, so Vite serves the frontend instead.
STATIC_DIR = Path(os.getenv("STATIC_DIR", Path(__file__).resolve().parent.parent / "static"))

if STATIC_DIR.is_dir():
    app.mount("/assets", StaticFiles(directory=STATIC_DIR / "assets"), name="assets")

    @app.get("/{full_path:path}")
    def serve_frontend(full_path: str):
        if full_path.startswith("api"):
            raise HTTPException(status_code=404, detail="Not found")
        candidate = (STATIC_DIR / full_path).resolve()
        if full_path and candidate.is_file() and candidate.is_relative_to(STATIC_DIR.resolve()):
            return FileResponse(candidate)
        # Any other path (/applications, /projects) is handled by React Router.
        return FileResponse(STATIC_DIR / "index.html")