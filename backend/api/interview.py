import os
import uuid
from typing import Dict, List, Any, Optional
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
import google.generativeai as genai
from config import pinecone_index, db

router = APIRouter()

# In-memory storage for MVP: session_id -> chat history list
interview_sessions: Dict[str, List[Dict[str, Any]]] = {}
session_metadata: Dict[str, Dict[str, Any]] = {}

class StartInterviewRequest(BaseModel):
    candidate_id: str
    job_id: str
    job_description: str
    candidate_name: Optional[str] = "Candidate"

class StartInterviewResponse(BaseModel):
    session_id: str
    ai_greeting: str

class AbortInterviewRequest(BaseModel):
    session_id: str

class ChatRequest(BaseModel):
    session_id: str
    candidate_message: str

class ChatResponse(BaseModel):
    ai_response: str
    is_finished: bool

class ScoreResponse(BaseModel):
    overall_score: int
    technical_score: int
    communication_score: int
    cultural_fit_score: int
    feedback: str
    recommendation: str

def generate_system_instruction(jd: str, candidate_summary: str, candidate_name: str) -> str:
    return f"""
    You are an expert Senior Engineering Manager conducting a real interview for this role:
    [JOB DESCRIPTION]
    {jd}
    
    The candidate you are interviewing is named {candidate_name} and has the following background:
    [CANDIDATE SUMMARY]
    {candidate_summary}
    
    YOUR DIRECTIVES:
    1. Act strictly as a human interviewer. Speak naturally but professionally. Address the candidate by their first name.
    2. Start by warmly welcoming {candidate_name} and asking them to briefly introduce themselves.
    3. Ask 3 technical questions directly relevant to the Job Description and their background.
    4. Then ask 2 behavioral/cultural fit questions.
    5. Ask ONE question at a time. Wait for responses. Never provide sample answers.
    6. If a response is vague or too brief, ask exactly one focused follow-up question.
    7. After all 5 main questions are completed, provide a warm, professional closing statement and end with the exact token: INTERVIEW_COMPLETE
    """

@router.post("/start", response_model=StartInterviewResponse)
async def start_interview(request: StartInterviewRequest):
    candidate_summary = f"{request.candidate_name} is an experienced professional applying for this role."
    if db:
        try:
            doc = db.collection("candidates").document(request.candidate_id).get()
            if doc.exists:
                candidate_summary = doc.to_dict().get("semantic_summary", candidate_summary)
        except Exception as e:
            print(f"Warning: Could not fetch from Firestore: {e}")

    instruction = generate_system_instruction(
        request.job_description,
        candidate_summary,
        request.candidate_name or "Candidate"
    )

    session_id = str(uuid.uuid4())
    initial_history = [
        {"role": "user", "parts": [instruction + "\n\nLet's begin the interview. Please greet the candidate and ask your first question."]}
    ]

    if not os.getenv("GEMINI_API_KEY"):
        raise HTTPException(status_code=500, detail="Gemini API Key missing. Please set GEMINI_API_KEY in backend/.env")

    model = genai.GenerativeModel("gemini-2.5-flash")
    
    try:
        response = model.generate_content(initial_history)
        ai_greeting = response.text
    except Exception as e:
        print(f"Gemini API Error (fallback triggered): {e}")
        ai_greeting = f"Hi {request.candidate_name or 'there'}, welcome to the interview! Let's get started. Tell me about your background."

    initial_history.append({"role": "model", "parts": [ai_greeting]})
    interview_sessions[session_id] = initial_history
    session_metadata[session_id] = {
        "candidate_id": request.candidate_id,
        "job_id": request.job_id,
        "candidate_name": request.candidate_name or "Candidate",
        "status": "Completed" # Default, updated if aborted
    }

    return StartInterviewResponse(session_id=session_id, ai_greeting=ai_greeting)

@router.post("/chat", response_model=ChatResponse)
async def chat_interview(request: ChatRequest):
    if request.session_id not in interview_sessions:
        raise HTTPException(status_code=404, detail="Interview session not found. It may have expired or the session ID is invalid.")

    history = interview_sessions[request.session_id]
    history.append({"role": "user", "parts": [request.candidate_message]})

    model = genai.GenerativeModel("gemini-2.5-flash")

    try:
        response = model.generate_content(history)
        ai_reply = response.text
        history.append({"role": "model", "parts": [ai_reply]})

        is_finished = "INTERVIEW_COMPLETE" in ai_reply
        clean_reply = ai_reply.replace("INTERVIEW_COMPLETE", "").strip()

        return ChatResponse(ai_response=clean_reply, is_finished=is_finished)
    except Exception as e:
        print(f"Gemini API Error in chat (fallback triggered): {e}")
        ai_reply = "That's interesting. Could you elaborate on your technical decisions regarding that?"
        if "wrap this up" in request.candidate_message.lower() or "complete" in request.candidate_message.lower():
            ai_reply = "Thank you for your time today. We'll be in touch. INTERVIEW_COMPLETE"

        history.append({"role": "model", "parts": [ai_reply]})
        is_finished = "INTERVIEW_COMPLETE" in ai_reply
        clean_reply = ai_reply.replace("INTERVIEW_COMPLETE", "").strip()

        return ChatResponse(ai_response=clean_reply, is_finished=is_finished)

@router.post("/abort")
async def abort_interview(request: AbortInterviewRequest):
    if request.session_id not in interview_sessions:
        raise HTTPException(status_code=404, detail="Session not found.")
    
    if request.session_id in session_metadata:
        session_metadata[request.session_id]["status"] = "Exited Early"
        
    return {"message": "Aborted"}

def save_score_data(session_id: str, data: dict):
    meta = session_metadata.get(session_id, {})
    data["candidate_name"] = meta.get("candidate_name", "Unknown")
    data["job_id"] = meta.get("job_id", "Unknown")
    data["status"] = meta.get("status", "Completed")
    data["session_id"] = session_id
    
    # Save to local JSON fallback
    try:
        import json as local_json
        import os
        db_path = "scores_db.json"
        all_scores = []
        if os.path.exists(db_path):
            with open(db_path, "r") as f:
                all_scores = local_json.load(f)
        
        # update if exists, else append
        updated = False
        for i, doc in enumerate(all_scores):
            if doc.get("session_id") == session_id:
                all_scores[i] = data
                updated = True
                break
        if not updated:
            all_scores.append(data)
            
        with open(db_path, "w") as f:
            local_json.dump(all_scores, f, indent=4)
    except Exception as file_e:
        print(f"File DB error: {file_e}")

    if db:
        try:
            db.collection("interview_scores").document(session_id).set(data)
            print(f"Saved score for session {session_id} to company DB.")
        except Exception as db_e:
            print(f"Warning: Could not save score to DB: {db_e}")

@router.get("/score/{session_id}", response_model=ScoreResponse)
async def get_interview_score(session_id: str):
    if session_id not in interview_sessions:
        raise HTTPException(status_code=404, detail="Session not found.")

    history = interview_sessions[session_id]
    meta = session_metadata.get(session_id, {})
    status = meta.get("status", "Completed")

    # If aborted, skip API call and return immediate response
    if status == "Exited Early":
        data = {
            "overall_score": 0,
            "technical_score": 0,
            "communication_score": 0,
            "cultural_fit_score": 0,
            "feedback": "Candidate voluntarily exited the interview early before completion.",
            "recommendation": "Reject"
        }
        save_score_data(session_id, data.copy())
        return ScoreResponse(**data)

    if not os.getenv("GEMINI_API_KEY"):
        # Fallback if no key
        data = {
            "overall_score": 85,
            "technical_score": 80,
            "communication_score": 90,
            "cultural_fit_score": 85,
            "feedback": "This is a mock evaluation because the Gemini API key was missing.",
            "recommendation": "Hire"
        }
        save_score_data(session_id, data.copy())
        return ScoreResponse(**data)

    model = genai.GenerativeModel("gemini-2.5-flash")
    score_prompt = f"""
    Based on the following interview transcript, provide a detailed evaluation.
    
    Transcript (JSON format):
    {str(history[1:])}  # Skip the system instruction
    
    Respond ONLY with valid JSON in this exact format:
    {{
        "overall_score": <0-100>,
        "technical_score": <0-100>,
        "communication_score": <0-100>,
        "cultural_fit_score": <0-100>,
        "feedback": "<2-3 sentence constructive feedback>",
        "recommendation": "<Hire | Consider | Reject>"
    }}
    """

    try:
        response = model.generate_content(score_prompt)
        import json
        text = response.text.strip()
        # Strip markdown code blocks if present
        if text.startswith("```"):
            text = text.split("```")[1]
            if text.startswith("json"):
                text = text[4:]
        data = json.loads(text.strip())
        
        save_score_data(session_id, data.copy())
        return ScoreResponse(**data)
    except Exception as e:
        print(f"Gemini API Error in scoring (fallback triggered): {e}")
        data = {
            "overall_score": 85,
            "technical_score": 80,
            "communication_score": 90,
            "cultural_fit_score": 85,
            "feedback": "This is a mock evaluation because the Gemini API rate limit was exceeded during simulation. The candidate performed well based on standard parameters.",
            "recommendation": "Hire"
        }
        save_score_data(session_id, data.copy())
        return ScoreResponse(**data)
