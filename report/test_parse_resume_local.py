import sys
sys.path.append('backend')
import asyncio
from backend.api import resume
import io
from fastapi import UploadFile

async def test():
    print("Testing locally...")
    with open("mock_resume.pdf", "rb") as f:
        content = f.read()
    
    file = UploadFile(filename="mock_resume.pdf", file=io.BytesIO(content))
    
    try:
        res = await resume.parse_resume(file)
        print("Success:", res)
    except Exception as e:
        import traceback
        traceback.print_exc()

if __name__ == "__main__":
    asyncio.run(test())
