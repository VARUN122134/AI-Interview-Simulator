import uuid
import json
import os
from typing import Dict, Any, List, Optional
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from datetime import datetime

router = APIRouter()

JOBS_FILE = os.path.join(os.path.dirname(__file__), "..", "jobs_db.json")

def _load_jobs() -> Dict[str, Any]:
    if os.path.exists(JOBS_FILE):
        try:
            with open(JOBS_FILE, "r") as f:
                return json.load(f)
        except:
            return {}
    return {}

def _save_jobs(data: Dict[str, Any]):
    with open(JOBS_FILE, "w") as f:
        json.dump(data, f, indent=2)

# Load from disk on startup
active_jobs: Dict[str, Dict[str, Any]] = _load_jobs()

# Seed a demo job that always exists for the landing page
DEMO_JOB_ID = "demo-job-123"
DEMO_JOB_ALIAS = "demo_job_123"

if DEMO_JOB_ID not in active_jobs:
    demo_job = {
        "job_id": DEMO_JOB_ID,
        "role_description": "Senior Full Stack Engineer",
        "must_have_skills": "React, Node.js, Python, System Design",
        "nice_to_have_skills": "AWS, Docker, GraphQL",
        "created_at": datetime.utcnow().isoformat()
    }
    active_jobs[DEMO_JOB_ID] = demo_job
    active_jobs[DEMO_JOB_ALIAS] = demo_job
    _save_jobs(active_jobs)
elif DEMO_JOB_ALIAS not in active_jobs:
    active_jobs[DEMO_JOB_ALIAS] = active_jobs[DEMO_JOB_ID]
    _save_jobs(active_jobs)

class CreateJobRequest(BaseModel):
    role_description: str
    must_have_skills: str
    nice_to_have_skills: str = ""

class JobResponse(BaseModel):
    job_id: str
    role_description: str
    must_have_skills: str
    nice_to_have_skills: str
    created_at: Optional[str] = None

@router.post("", response_model=JobResponse)
@router.post("/", response_model=JobResponse)
async def create_job(request: CreateJobRequest):
    job_id = f"job-{str(uuid.uuid4())[:8]}"
    job_data = {
        "job_id": job_id,
        "role_description": request.role_description,
        "must_have_skills": request.must_have_skills,
        "nice_to_have_skills": request.nice_to_have_skills,
        "created_at": datetime.utcnow().isoformat()
    }
    active_jobs[job_id] = job_data
    _save_jobs(active_jobs)
    return JobResponse(**job_data)

@router.get("", response_model=List[JobResponse])
@router.get("/", response_model=List[JobResponse])
async def list_jobs():
    return [JobResponse(**j) for j in active_jobs.values()]

@router.get("/{job_id}", response_model=JobResponse)
async def get_job(job_id: str):
    if job_id not in active_jobs:
        raise HTTPException(status_code=404, detail=f"Job '{job_id}' not found. It may have expired or the link is invalid.")
    return JobResponse(**active_jobs[job_id])
