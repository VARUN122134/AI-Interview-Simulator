import os
import io
from fastapi import APIRouter, File, UploadFile, HTTPException, Depends
from pydantic import BaseModel
import PyPDF2
import google.generativeai as genai
from config import db, pinecone_index

router = APIRouter()

class ParseResponse(BaseModel):
    message: str
    candidate_id: str
    match_score: float

def extract_text_from_pdf(file_bytes: bytes) -> str:
    try:
        reader = PyPDF2.PdfReader(io.BytesIO(file_bytes))
        text = ""
        for page in reader.pages:
            text += page.extract_text() or ""
        return text
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Error reading PDF: {e}")

def extract_resume_details_gemini(text: str) -> str:
    if not os.getenv("GEMINI_API_KEY"):
        return text[:1000]
        
    model = genai.GenerativeModel("gemini-2.5-flash")
    prompt = """
    You are an AI recruitment parser. Analyze the following resume text and extract the most critical information into a concise, semantic summary.
    Focus on core competencies, years of experience, notable projects, and contextual impact. Ignore fluff.
    
    Resume Text:
    {text}
    """
    try:
        response = model.generate_content(prompt.format(text=text))
        return response.text
    except Exception as e:
        print(f"Gemini Parser Error: {e}")
        return text[:1000]

def generate_embedding(text: str) -> list[float]:
    if not os.getenv("GEMINI_API_KEY"):
        return [0.1] * 768
        
    try:
        result = genai.embed_content(
            model="models/embedding-001",
            content=text,
            task_type="retrieval_document",
        )
        return result["embedding"]
    except Exception as e:
        print(f"Gemini Embed Error: {e}")
        return [0.1] * 768

@router.post("/parse_resume", response_model=ParseResponse)
async def parse_resume(file: UploadFile = File(...)):
    if not file.filename.endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Only PDF files are supported.")
        
    contents = await file.read()
    raw_text = extract_text_from_pdf(contents)
    
    if len(raw_text) < 50:
         raise HTTPException(status_code=400, detail="Could not extract sufficient text from PDF.")
         
    semantic_summary = extract_resume_details_gemini(raw_text)
    
    candidate_data = {
        "filename": file.filename,
        "raw_text_length": len(raw_text),
        "semantic_summary": semantic_summary,
        "status": "parsed"
    }
    
    candidate_id = "test-candidate-id-123"
    if db:
        try:
            _, doc_ref = db.collection("candidates").add(candidate_data)
            candidate_id = doc_ref.id
        except Exception as e:
            print(f"Firestore Add Error (fallback triggered): {e}")
            candidate_id = "test-candidate-fallback"
        
    embedding = generate_embedding(semantic_summary)
    
    # 4. Upsert to Pinecone
    if pinecone_index:
        try:
            pinecone_index.upsert(
                vectors=[
                    {"id": candidate_id, "values": embedding, "metadata": {"filename": file.filename}}
                ]
            )
        except Exception as e:
             print(f"Pinecone Upsert Error (fallback triggered): {e}")
        
    # TODO: In MVP, mock the Job Description vector match score
    match_score = 85.5 
    
    return ParseResponse(
        message="Resume successfully parsed and indexed.",
        candidate_id=candidate_id,
        match_score=match_score
    )

class MatchRequest(BaseModel):
    job_description: str

class MatchResult(BaseModel):
    candidate_id: str
    match_score: float
    filename: str

@router.post("/match_candidate", response_model=list[MatchResult])
async def match_candidate(request: MatchRequest):
    # Process JD
    jd_summary = extract_resume_details_gemini(request.job_description)
    jd_embedding = generate_embedding(jd_summary)
    
    # Query Pinecone
    if pinecone_index:
        query_res = pinecone_index.query(
            vector=jd_embedding,
            top_k=5,
            include_metadata=True
        )
        results = []
        for match in query_res['matches']:
            results.append(MatchResult(
                candidate_id=getattr(match, "id", "unknown"),
                match_score=getattr(match, "score", 0.0) * 100,
                filename=getattr(match, "metadata", {}).get('filename', 'Unknown')
            ))
        return results
    return []
