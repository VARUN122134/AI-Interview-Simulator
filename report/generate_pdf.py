from reportlab.pdfgen import canvas

def create_resume():
    c = canvas.Canvas("mock_resume.pdf")
    c.drawString(100, 750, "Jane Doe - Senior Full Stack Engineer")
    c.drawString(100, 730, "Experience: 5 years building scalable AI applications.")
    c.drawString(100, 710, "Skills: React, Next.js, Python FastAPI, WebRTC, Gemini AI.")
    c.save()
    print("PDF successfully generated!")

if __name__ == "__main__":
    create_resume()
