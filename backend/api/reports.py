import os
import json
from fastapi import APIRouter
from config import db

router = APIRouter()

@router.get("/")
async def get_reports():
    reports = []
    
    # Try reading from local JSON first
    db_path = "scores_db.json"
    if os.path.exists(db_path):
        try:
            with open(db_path, "r") as f:
                reports = json.load(f)
        except Exception as e:
            print(f"Error reading local scores_db.json: {e}")
            
    # Try reading from firestore and merge (prefer firestore)
    if db:
        try:
            docs = db.collection("interview_scores").stream()
            fs_reports = []
            for doc in docs:
                data = doc.to_dict()
                if "session_id" not in data:
                    data["session_id"] = doc.id
                fs_reports.append(data)
                
            # Merge logic: if session_id is in fs_reports, use that
            fs_session_ids = {r["session_id"] for r in fs_reports if "session_id" in r}
            filtered_local = [r for r in reports if r.get("session_id") not in fs_session_ids]
            reports = filtered_local + fs_reports
        except Exception as e:
            print(f"Error reading from Firestore: {e}")

    # compute stats
    total_applied = len(reports)
    total_hired = sum(1 for r in reports if r.get("recommendation") == "Hire")
    total_rejected = sum(1 for r in reports if r.get("recommendation") == "Reject" and r.get("status") != "Exited Early")
    total_exited_early = sum(1 for r in reports if r.get("status") == "Exited Early")
    
    return {
        "stats": {
            "total_applied": total_applied,
            "total_hired": total_hired,
            "total_rejected": total_rejected,
            "total_exited_early": total_exited_early
        },
        "candidates": reports
    }
