import io
from fastapi import APIRouter, HTTPException
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
import edge_tts

router = APIRouter()

class SpeakRequest(BaseModel):
    text: str
    voice: str = "en-US-ChristopherNeural"  # Default clean male voice

@router.post("/speak")
async def generate_speech(request: SpeakRequest):
    try:
        if not request.text.strip():
            raise HTTPException(status_code=400, detail="Text is required for speech generation.")
            
        communicate = edge_tts.Communicate(request.text, request.voice)
        audio_data = bytearray()
        
        async for chunk in communicate.stream():
            if chunk["type"] == "audio":
                audio_data.extend(chunk["data"])
                
        # Return an MP3 streaming response
        return StreamingResponse(io.BytesIO(bytes(audio_data)), media_type="audio/mpeg")
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"TTS Engine Error: {str(e)}")
