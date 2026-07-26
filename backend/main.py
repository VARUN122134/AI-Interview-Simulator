from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import os
from dotenv import load_dotenv

load_dotenv()

app = FastAPI(title="AI Virtual Interview Simulator API", version="1.0.0")

# Configure CORS for Next.js frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # In production, restrict to actual frontend URL
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

from api import resume
from api import interview
from api import senses
from api import jobs
from api import reports

app.include_router(resume.router, prefix="/api", tags=["Parser"])
app.include_router(interview.router, prefix="/api/interview", tags=["Interviewer"])
app.include_router(senses.router, prefix="/api/senses", tags=["Senses"])
app.include_router(jobs.router, prefix="/api/jobs", tags=["Jobs"])
app.include_router(reports.router, prefix="/api/reports", tags=["Reports"])

@app.get("/")
def read_root():
    return {"message": "Welcome to AI Virtual Interview Simulator API"}

@app.get("/health")
def read_health():
    return {"status": "healthy"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
