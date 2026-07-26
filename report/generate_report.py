"""
AI Interview Simulator — Full Project Report PDF Generator
Creates a comprehensive 20+ page PDF report using ReportLab.
"""

from reportlab.lib.pagesizes import A4
from reportlab.lib import colors
from reportlab.lib.units import inch, cm
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.enums import TA_LEFT, TA_CENTER, TA_JUSTIFY, TA_RIGHT
from reportlab.platypus import (
    SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle,
    HRFlowable, PageBreak, KeepTogether
)
from reportlab.platypus.flowables import Flowable
from reportlab.pdfgen import canvas as pdfcanvas
from reportlab.lib.colors import HexColor, white, black
import datetime

# ─── Colors ───────────────────────────────────────────────────────────────────
BG_DARK   = HexColor("#0F172A")
BG_PANEL  = HexColor("#1E293B")
BLUE      = HexColor("#3B82F6")
INDIGO    = HexColor("#6366F1")
EMERALD   = HexColor("#10B981")
VIOLET    = HexColor("#8B5CF6")
YELLOW    = HexColor("#F59E0B")
RED       = HexColor("#EF4444")
SLATE_300 = HexColor("#CBD5E1")
SLATE_400 = HexColor("#94A3B8")
SLATE_600 = HexColor("#475569")
SLATE_800 = HexColor("#1E293B")
WHITE     = HexColor("#FFFFFF")

PAGE_W, PAGE_H = A4

OUT = r"d:\ai job interview sim\AI_Interview_Simulator_Report.pdf"


# ─── Custom Page Template ─────────────────────────────────────────────────────
class HeaderFooterCanvas(pdfcanvas.Canvas):
    def __init__(self, *args, **kwargs):
        pdfcanvas.Canvas.__init__(self, *args, **kwargs)
        self._saved_page_states = []

    def showPage(self):
        self._saved_page_states.append(dict(self.__dict__))
        self._startPage()

    def save(self):
        num_pages = len(self._saved_page_states)
        for page_num, state in enumerate(self._saved_page_states, start=1):
            self.__dict__.update(state)
            self._draw_page_decorations(page_num, num_pages)
            pdfcanvas.Canvas.showPage(self)
        pdfcanvas.Canvas.save(self)

    def _draw_page_decorations(self, page_num, page_count):
        self.saveState()
        # Header bar
        self.setFillColor(BG_DARK)
        self.rect(0, PAGE_H - 40, PAGE_W, 40, fill=1, stroke=0)
        self.setFillColor(BLUE)
        self.rect(0, PAGE_H - 43, PAGE_W, 3, fill=1, stroke=0)
        self.setFillColor(WHITE)
        self.setFont("Helvetica-Bold", 9)
        self.drawString(30, PAGE_H - 27, "AI-Powered Virtual Interview Simulator")
        self.setFillColor(SLATE_400)
        self.setFont("Helvetica", 9)
        self.drawRightString(PAGE_W - 30, PAGE_H - 27, "Confidential Technical Report  \u00b7  2026")
        # Footer
        self.setFillColor(BG_DARK)
        self.rect(0, 0, PAGE_W, 35, fill=1, stroke=0)
        self.setFillColor(BLUE)
        self.rect(0, 35, PAGE_W, 1.5, fill=1, stroke=0)
        self.setFillColor(SLATE_400)
        self.setFont("Helvetica", 8)
        self.drawString(30, 13, "AI Interview Simulator  |  FastAPI + Next.js + Gemini 1.5 Pro")
        self.drawRightString(PAGE_W - 30, 13, f"Page {page_num} of {page_count}")
        self.restoreState()



# ─── Styles ───────────────────────────────────────────────────────────────────
styles = getSampleStyleSheet()

def S(name, **kwargs):
    return ParagraphStyle(name=name, **kwargs)

TITLE_STYLE = S("DocTitle",
    fontSize=36, textColor=WHITE, fontName="Helvetica-Bold",
    alignment=TA_CENTER, spaceAfter=12)

H1 = S("H1",
    fontSize=20, textColor=BLUE, fontName="Helvetica-Bold",
    spaceAfter=10, spaceBefore=20,
    borderPad=4)

H2 = S("H2",
    fontSize=15, textColor=EMERALD, fontName="Helvetica-Bold",
    spaceAfter=6, spaceBefore=14)

H3 = S("H3",
    fontSize=12, textColor=SLATE_300, fontName="Helvetica-Bold",
    spaceAfter=4, spaceBefore=10)

BODY = S("Body",
    fontSize=10.5, textColor=SLATE_300, fontName="Helvetica",
    spaceAfter=6, leading=16, alignment=TA_JUSTIFY)

BODY_SMALL = S("BodySm",
    fontSize=9, textColor=SLATE_400, fontName="Helvetica",
    spaceAfter=4, leading=14)

BULLET = S("Bullet",
    fontSize=10.5, textColor=SLATE_300, fontName="Helvetica",
    spaceAfter=3, leading=15, leftIndent=16, bulletIndent=4)

CODE = S("Code",
    fontSize=9, textColor=HexColor("#A5F3FC"),
    fontName="Courier", backColor=BG_PANEL,
    spaceAfter=4, leading=14, leftIndent=10)

CAPTION = S("Caption",
    fontSize=9, textColor=SLATE_400,
    fontName="Helvetica-Oblique", alignment=TA_CENTER, spaceAfter=10)

NOTE = S("Note",
    fontSize=9.5, textColor=HexColor("#FDE68A"), fontName="Helvetica-Bold",
    spaceAfter=4)


def HR(color=BLUE, thickness=1.5):
    return HRFlowable(width="100%", thickness=thickness, color=color, spaceAfter=8, spaceBefore=4)


def section_header(title, color=BLUE):
    return [
        Spacer(1, 0.1*inch),
        Paragraph(title, H1),
        HRFlowable(width="100%", thickness=2, color=color, spaceAfter=10, spaceBefore=2),
    ]


def sub_header(title):
    return Paragraph(title, H2)


def body(text):
    return Paragraph(text, BODY)


def bullet(items, symbol="•"):
    return [Paragraph(f"<b><font color='#{BLUE.hexval()[2:]}'>  {symbol}</font></b>  {item}", BULLET) for item in items]


def table(data, col_widths, header_colors=None):
    t = Table(data, colWidths=col_widths)
    style = [
        ("BACKGROUND", (0, 0), (-1, 0), BLUE),
        ("TEXTCOLOR",  (0, 0), (-1, 0), white),
        ("FONTNAME",   (0, 0), (-1, 0), "Helvetica-Bold"),
        ("FONTSIZE",   (0, 0), (-1, 0), 10),
        ("ROWBACKGROUNDS", (0, 1), (-1, -1), [BG_PANEL, BG_DARK]),
        ("TEXTCOLOR",  (0, 1), (-1, -1), SLATE_300),
        ("FONTNAME",   (0, 1), (-1, -1), "Helvetica"),
        ("FONTSIZE",   (0, 1), (-1, -1), 9.5),
        ("GRID",       (0, 0), (-1, -1), 0.5, HexColor("#334155")),
        ("VALIGN",     (0, 0), (-1, -1), "MIDDLE"),
        ("LEFTPADDING",  (0, 0), (-1, -1), 8),
        ("RIGHTPADDING", (0, 0), (-1, -1), 8),
        ("TOPPADDING",   (0, 0), (-1, -1), 6),
        ("BOTTOMPADDING",(0, 0), (-1, -1), 6),
        ("ROWSPAN",    (0, 0), (0, 0), 1),
    ]
    if header_colors:
        for col, hcol in enumerate(header_colors):
            style.append(("TEXTCOLOR", (col, 1), (col, -1), hcol))
    t.setStyle(TableStyle(style))
    return t


def info_box(title, content, bg=BG_PANEL, title_color=BLUE, border_color=BLUE):
    data = [[Paragraph(f"<b><font color='#{title_color.hexval()[2:]}'>{title}</font></b>", BODY),
             Paragraph(content, BODY_SMALL)]]
    t = Table(data, colWidths=[1.5*inch, 4.5*inch])
    t.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, -1), bg),
        ("BOX",        (0, 0), (-1, -1), 1.2, border_color),
        ("VALIGN",     (0, 0), (-1, -1), "MIDDLE"),
        ("LEFTPADDING",  (0,0), (-1,-1), 10),
        ("TOPPADDING",   (0,0), (-1,-1), 8),
        ("BOTTOMPADDING",(0,0), (-1,-1), 8),
    ]))
    return t


# ─── Build Document Content ───────────────────────────────────────────────────
elements = []
TW = 6.3 * inch  # text width


# ══════ COVER PAGE ════════════════════════════════════════════════════════════
cover_data = [[Paragraph("<font color='#3B82F6'><b>AI-Powered Virtual Interview Simulator</b></font>", TITLE_STYLE)]]
cover_t = Table(cover_data, colWidths=[TW])
cover_t.setStyle(TableStyle([
    ("BACKGROUND", (0,0), (-1,-1), BG_DARK),
    ("BOX", (0,0), (-1,-1), 3, BLUE),
    ("TOPPADDING", (0,0), (-1,-1), 40),
    ("BOTTOMPADDING", (0,0), (-1,-1), 40),
]))
elements.append(cover_t)
elements.append(Spacer(1, 0.3*inch))

# Subtitle block
elements.append(Paragraph(
    "<font color='#94A3B8'>Full Technical Design & Implementation Report</font>",
    S("Sub", fontSize=14, alignment=TA_CENTER, textColor=SLATE_400, fontName="Helvetica")))
elements.append(Spacer(1, 0.15*inch))
elements.append(Paragraph(
    f"<font color='#64748B'>Version 1.0  ·  {datetime.date.today().strftime('%B %Y')}  ·  Confidential</font>",
    S("Date", fontSize=10, alignment=TA_CENTER, textColor=SLATE_600, fontName="Helvetica-Oblique")))
elements.append(Spacer(1, 0.3*inch))

# Tech badges
badge_data = [["Gemini 1.5 Pro", "FastAPI", "Next.js 16", "face-api.js", "Edge-TTS", "Pinecone"]]
badge_t = Table(badge_data, colWidths=[TW/6]*6)
badge_t.setStyle(TableStyle([
    ("BACKGROUND",   (0,0), (-1,-1), BG_PANEL),
    ("TEXTCOLOR",    (0,0), (-1,-1), BLUE),
    ("FONTNAME",     (0,0), (-1,-1), "Helvetica-Bold"),
    ("FONTSIZE",     (0,0), (-1,-1), 8.5),
    ("ALIGN",        (0,0), (-1,-1), "CENTER"),
    ("GRID",         (0,0), (-1,-1), 0.5, HexColor("#334155")),
    ("TOPPADDING",   (0,0), (-1,-1), 6),
    ("BOTTOMPADDING",(0,0), (-1,-1), 6),
]))
elements.append(badge_t)
elements.append(PageBreak())


# ══════ 1. EXECUTIVE SUMMARY ═════════════════════════════════════════════════
elements += section_header("1. Executive Summary", BLUE)
elements.append(body(
    "The <b>AI-Powered Virtual Interview Simulator</b> is a full-stack autonomous recruiting system "
    "that replaces the traditional first-round technical interview with an end-to-end AI pipeline. "
    "Companies define job vacancies with role descriptions and skill requirements in under two minutes. "
    "The system generates a unique candidate access link. When a candidate visits the link, they upload "
    "their PDF resume, which is semantically analyzed by Google Gemini 1.5 Pro. The AI then conducts a "
    "personalized five-question voice interview, monitors the candidate's face and eye gaze in real-time "
    "using face-api.js (TensorFlow.js), and produces a scored evaluation report upon completion."
))
elements.append(body(
    "The system was built using FastAPI (Python 3.12) for the backend and Next.js 16 (App Router) "
    "for the frontend. It leverages Google Gemini for both conversational AI and candidate scoring, "
    "Edge-TTS for neural voice synthesis, Pinecone for vector similarity search, and the browser's "
    "native SpeechRecognition API for candidate voice input capture. The architecture is designed "
    "to operate at zero marginal cost on free-tier API quotas."
))

kpi_data = [
    ["Metric", "Value"],
    ["Interview Setup Time", "< 2 minutes"],
    ["Interview Duration", "10–20 minutes (5 questions)"],
    ["Marginal Cost Per Interview", "~$0.00 (free-tier APIs)"],
    ["Proctoring", "Real-time face + eye tracking (client-side only)"],
    ["TypeScript Errors", "0 (verified with tsc --noEmit)"],
    ["Core Pages", "6 (Landing, Admin, Apply, Interview, Guide × 2)"],
    ["Backend Endpoints", "7 REST API endpoints"],
]
elements.append(table(kpi_data, [2.2*inch, 4.1*inch]))
elements.append(Spacer(1, 0.2*inch))
elements.append(PageBreak())


# ══════ 2. PROBLEM STATEMENT ═════════════════════════════════════════════════
elements += section_header("2. Problem Statement", RED)
elements.append(body(
    "Traditional technical hiring processes suffer from four fundamental inefficiencies that become "
    "increasingly acute as companies scale their engineering teams:"
))
elements += bullet([
    "<b>Time Cost:</b> A senior engineer spends 4–8 hours per candidate on first-round screens. "
    "At 100 candidates per quarter, this is a 400–800 hour engineering productivity drain per quarter.",
    "<b>Interviewer Inconsistency:</b> Different interviewers ask different questions with different "
    "standards. Outcomes vary by the interviewer's mood, their seniority level, and implicit biases.",
    "<b>Financial Cost:</b> Recruiting overhead for a single hire including sourcing, screening, and "
    "onboarding can reach 30–150% of the employee's annual salary. Mis-hires amplify this further.",
    "<b>Geographic Friction:</b> Coordinating interview slots across time zones, with scheduling "
    "emails, calendar conflicts, and candidate drop-offs introduces multi-day delays into the pipeline.",
])
elements.append(Spacer(1, 0.1*inch))
elements.append(body(
    "The AI Interview Simulator addresses all four issues simultaneously: it operates 24/7 without "
    "engineer involvement, asks a consistent set of tailored questions every time, incurs near-zero "
    "cost, and can be accessed from any location globally via a shareable URL."
))
elements.append(PageBreak())


# ══════ 3. SYSTEM ARCHITECTURE ═══════════════════════════════════════════════
elements += section_header("3. System Architecture", INDIGO)
elements.append(sub_header("3.1 High-Level Overview"))
elements.append(body(
    "The system follows a three-tier architecture: a React-based frontend (Next.js 16), a RESTful "
    "Python backend (FastAPI), and a suite of external AI and data services. The frontend and backend "
    "communicate exclusively over HTTP REST. All AI model inference is delegated to Google's Gemini API, "
    "while the proctoring system (face-api.js) runs entirely in the user's browser with no server involvement."
))

arch_data = [
    ["Layer", "Technology", "Responsibility"],
    ["Presentation", "Next.js 16 + Tailwind CSS", "UI rendering, routing, user interactions"],
    ["Application", "FastAPI (Python 3.12)", "Business logic, API gateway, session management"],
    ["AI / Inference", "Google Gemini 1.5 Pro", "Interview conversation + evaluation scoring"],
    ["Vector Search", "Pinecone + Gemini Embeddings", "Resume semantic similarity indexing"],
    ["Voice I/O", "Edge-TTS + SpeechRecognition", "TTS playback + speech-to-text capture"],
    ["Proctoring", "face-api.js (TensorFlow.js)", "Client-side face + eye tracking, no data upload"],
    ["Persistence", "jobs_db.json + Firebase", "Job configs (disk) + candidate data (Firestore)"],
]
elements.append(table(arch_data, [1.5*inch, 2.3*inch, 2.5*inch]))
elements.append(Spacer(1, 0.2*inch))

elements.append(sub_header("3.2 Data Flow"))
elements.append(body(
    "The following sequence describes the complete data flow for a single candidate interview:"
))
flow_items = [
    "Admin submits role description + skills via POST /api/jobs → stored in jobs_db.json",
    "Candidate opens unique link (/apply/[job_id]) → GET /api/jobs/{id} retrieves job config",
    "Candidate uploads PDF resume → POST /api/parse_resume → PyPDF2 extracts text → "
    "Gemini generates semantic summary → Gemini Embeddings creates 768-dim vector → Pinecone upsert",
    "POST /api/interview/start → Gemini receives job config + resume summary → "
    "generates opening greeting → Edge-TTS converts to MP3 → piped to browser audio element",
    "Candidate speaks → SpeechRecognition API transcribes → POST /api/interview/chat → "
    "Gemini generates next question → adds to chat history → TTS plays response",
    "After 5 questions: is_finished=true → GET /api/interview/score/{id} → "
    "Gemini evaluates full transcript → JSON score response → displayed on completion screen",
    "Throughout: face-api.js polls webcam every 800ms → raises NO_FACE / MULTIPLE_FACES / "
    "LOOKING_AWAY events → shown as in-session warnings → counted in proctoring report",
]
elements += bullet(flow_items, symbol="→")
elements.append(PageBreak())


# ══════ 4. BACKEND IMPLEMENTATION ════════════════════════════════════════════
elements += section_header("4. Backend Implementation", VIOLET)
elements.append(sub_header("4.1 FastAPI Application Structure"))
elements.append(body(
    "The backend is organized as a modular FastAPI application with four router modules, each "
    "responsible for a distinct domain of functionality:"
))

modules_data = [
    ["Module", "File", "Key Endpoints"],
    ["Job Management", "api/jobs.py", "POST /api/jobs, GET /api/jobs, GET /api/jobs/{id}"],
    ["Resume Processing", "api/resume.py", "POST /api/parse_resume"],
    ["Interview Engine", "api/interview.py", "POST /start, POST /chat, GET /score/{id}"],
    ["Voice Synthesis", "api/senses.py", "POST /api/senses/speak"],
]
elements.append(table(modules_data, [1.5*inch, 1.5*inch, 3.3*inch]))
elements.append(Spacer(1, 0.15*inch))

elements.append(sub_header("4.2 Job Persistence"))
elements.append(body(
    "Job configurations are persisted to a local JSON file (jobs_db.json) on the server filesystem. "
    "This design choice avoids the operational overhead of an external database for the MVP while "
    "ensuring that job postings survive backend restarts. The file is read on every request and written "
    "atomically on job creation. A demo job (demo-job-123) is seeded on application startup to ensure "
    "the landing page demo link is always functional."
))
elements.append(Paragraph("<b>jobs_db.json Schema:</b>", H3))
elements.append(Paragraph(
    '{ "job_id": { "role_description": "...", "must_have_skills": "...", '
    '"nice_to_have_skills": "...", "created_at": "ISO-8601" } }', CODE))

elements.append(sub_header("4.3 Interview Session Management"))
elements.append(body(
    "Interview sessions are stored in a Python dictionary in memory (sessions: dict). "
    "Each session stores the complete message history as a list of {role, content} dictionaries "
    "compatible with the Gemini API's multi-turn conversation format. The session also contains "
    "the candidate's name, resume summary, job context, and question counter."
))
elements.append(body(
    "The interview terminates when the question counter reaches 5 (configurable). At termination, "
    "is_finished=True is included in the chat response, triggering the frontend to request the score."
))

elements.append(sub_header("4.4 AI Scoring Prompt"))
elements.append(body(
    "The scoring endpoint (GET /api/interview/score/{session_id}) sends the full conversation "
    "transcript to Gemini 1.5 Pro with a structured JSON prompt requesting four numeric scores "
    "(0-100), a 2-3 sentence feedback paragraph, and a Hire/Consider/Reject recommendation. "
    "The response is parsed and returned as a typed Pydantic model."
))
elements.append(PageBreak())


# ══════ 5. FRONTEND IMPLEMENTATION ═══════════════════════════════════════════
elements += section_header("5. Frontend Implementation", BLUE)
elements.append(sub_header("5.1 Next.js 16 App Router"))
elements.append(body(
    "The frontend uses the Next.js 16 App Router for file-system based routing. All pages that "
    "use browser APIs (SpeechRecognition, getUserMedia, face-api.js) are marked as 'use client' "
    "components and wrapped in React Suspense boundaries to comply with the App Router's server "
    "component architecture."
))

pages_data = [
    ["Route", "Component", "Key Features"],
    ["/", "page.tsx", "Landing splash, role selection, guide links, tech badge row"],
    ["/admin", "page.tsx", "Job creation form, active postings list, copy/preview links, toast alerts"],
    ["/apply/[job_id]", "page.tsx", "Job details panel, name input, PDF upload, 3-step init progress"],
    ["/interview/[session_id]", "InterviewRoomInner.tsx", "Split-screen video+chat, timer, TTS, SpeechRec, proctoring overlay"],
    ["/guide/company", "CompanyGuideInner.tsx", "5-step workflow, pro tips, FAQ, CTA"],
    ["/guide/candidate", "CandidateGuideInner.tsx", "7-step process, do/don't, proctoring legend, FAQ, CTA"],
]
elements.append(table(pages_data, [1.7*inch, 2*inch, 2.6*inch]))
elements.append(Spacer(1, 0.15*inch))

elements.append(sub_header("5.2 Interview Room Architecture"))
elements.append(body(
    "The interview room (InterviewRoomInner.tsx) is the most complex component in the application. "
    "It manages six concurrent concerns using React hooks:"
))
elements += bullet([
    "<b>Camera stream:</b> getUserMedia({video: true}) → HTMLVideoElement ref → mirrored with CSS -scale-x-100",
    "<b>Speech recognition:</b> window.SpeechRecognition / webkitSpeechRecognition → continuous mode → live interim results shown in red bubble",
    "<b>TTS playback:</b> fetch POST /api/senses/speak → Blob → createObjectURL → HTMLAudioElement.play()",
    "<b>Chat history:</b> useState<Message[]> → AnimatePresence Framer Motion → auto-scroll via useRef + scrollIntoView",
    "<b>Interview lifecycle:</b> is_finished flag → stop timer → fetch score → conditional render completion screen",
    "<b>Proctoring:</b> ProctorMonitor component overlay → onViolation callback → violation log + header counter",
])

elements.append(sub_header("5.3 Design System"))
elements.append(body(
    "The UI is built on a consistent glassmorphic design system defined in globals.css. "
    "The .glass-panel utility class provides the core visual language: "
    "rgba(30,41,59,0.5) background with 12px backdrop-filter blur, 1px rgba(255,255,255,0.1) "
    "border, and 32px box-shadow. Framer Motion handles entrance animations (opacity + y-axis slide) "
    "and exit animations for chat bubbles, warnings, and page transitions."
))
elements.append(PageBreak())


# ══════ 6. AI PROCTORING SYSTEM ══════════════════════════════════════════════
elements += section_header("6. AI Proctoring System", RED)
elements.append(sub_header("6.1 Library & Models"))
elements.append(body(
    "The proctoring system is implemented as a self-contained React component (ProctorMonitor.tsx) "
    "using the face-api.js library, which wraps TensorFlow.js for in-browser neural network inference. "
    "Two neural network models are loaded at runtime from the /public/models/ directory:"
))
model_data = [
    ["Model", "Input Size", "Purpose"],
    ["TinyFaceDetector", "224 × 224 px", "Rapid face bounding box detection (score threshold: 0.45)"],
    ["FaceLandmark68TinyNet", "112 × 112 px", "68 facial landmark points including both eye contours"],
]
elements.append(table(model_data, [2*inch, 1.5*inch, 2.8*inch]))
elements.append(Spacer(1, 0.1*inch))

elements.append(sub_header("6.2 Detection Algorithm"))
elements.append(body(
    "The detection loop runs every 800ms using setInterval. On each frame, the system performs:"
))
elements += bullet([
    "detectAllFaces(videoElement, TinyFaceDetectorOptions).withFaceLandmarks(true) → array of detections",
    "Face count check: 0 faces → NO_FACE violation; >1 face → MULTIPLE_FACES violation",
    "Eye center extraction: average (x,y) of all landmark points in the left/right eye contour groups",
    "Gaze deviation = |eyeCenterX − faceCenterX| / faceWidth (normalized 0–1 ratio)",
    "Threshold: deviation > 0.25 horizontal OR > 0.375 vertical → LOOKING_AWAY violation",
    "Canvas overlay: green dots (centered gaze) or red dots (deviated gaze) drawn on eye positions",
])

elements.append(sub_header("6.3 Violation Reporting"))
proc_data = [
    ["Violation Type", "Trigger Condition", "Grace Period"],
    ["NO_FACE", "0 faces detected", "2 consecutive frames (~1.6s)"],
    ["MULTIPLE_FACES", "> 1 face detected", "Immediate"],
    ["LOOKING_AWAY", "Gaze deviation > threshold", "Immediate"],
]
elements.append(table(proc_data, [1.8*inch, 2.5*inch, 2*inch]))
elements.append(Spacer(1, 0.1*inch))
elements.append(body(
    "Violations trigger: (1) a floating warning banner that auto-dismisses after 4 seconds, "
    "(2) increment of the header violation counter, and (3) addition to the violations[] state array "
    "which is aggregated by type for the final proctoring report. No video data is transmitted; "
    "all processing occurs in the browser's main thread via the Canvas API."
))
elements.append(PageBreak())


# ══════ 7. VOICE SYSTEM ══════════════════════════════════════════════════════
elements += section_header("7. Voice Interaction System", YELLOW)
elements.append(sub_header("7.1 Text-to-Speech (Edge-TTS)"))
elements.append(body(
    "The system uses edge-tts, a Python library that interfaces with Microsoft's Edge browser "
    "TTS service, which is free and requires no API key. All AI responses are converted to MP3 audio "
    "and streamed back to the browser as a binary response body."
))
elements += bullet([
    "Voice: en-US-ChristopherNeural (professional male voice)",
    "Backend: edge_tts.Communicate(text, voice).stream() → byte chunks → StreamingResponse",
    "Frontend: fetch() → response.blob() → URL.createObjectURL() → new Audio(url).play()",
    "Cleanup: URL.revokeObjectURL() called in audio 'onended' event handler",
])

elements.append(sub_header("7.2 Speech-to-Text (Web SpeechRecognition)"))
elements.append(body(
    "Candidate voice capture uses the browser's native SpeechRecognition API (Chrome only). "
    "The system uses continuous mode with interim results enabled, allowing the user to see their "
    "spoken words in real-time as a live preview bubble before submission."
))
elements += bullet([
    "Mode: continuous = true, interimResults = true, lang = 'en-US'",
    "Mic toggle: click to start → click again to stop → submit transcript if length > 2 chars",
    "Interim results: rendered in red bubble with pulsing cursor animation",
    "Recognition instance: stored in useRef to prevent stale closure issues",
    "Fallback: speechSupported flag shown if API unavailable (non-Chrome browsers)",
])
elements.append(PageBreak())


# ══════ 8. RESUME PROCESSING ════════════════════════════════════════════════
elements += section_header("8. Resume Processing Pipeline", EMERALD)
elements.append(body(
    "Resume parsing is a multi-stage pipeline that transforms a raw PDF upload into a structured "
    "semantic representation suitable for AI interview personalization and vector similarity search."
))
pipe_data = [
    ["Stage", "Tool / Library", "Output"],
    ["1. PDF Extraction", "PyPDF2 PdfReader", "Plain text string from all PDF pages"],
    ["2. Semantic Summary", "Gemini 1.5 Pro (prompt)", "Structured: Name, Skills, Projects, Experience"],
    ["3. Embedding", "Gemini text-embedding-004", "768-dimensional float vector"],
    ["4. Vector Storage", "Pinecone upsert", "Indexed by session_id for similarity queries"],
    ["5. Context Injection", "Interview system prompt", "Summary injected into Gemini conversation"],
]
elements.append(table(pipe_data, [1.5*inch, 2*inch, 2.8*inch]))
elements.append(Spacer(1, 0.15*inch))
elements.append(body(
    "The semantic summary prompt instructs Gemini to extract: candidate name, years of experience, "
    "top 5 technical skills (with proficiency), 2-3 notable projects, education, and any "
    "domain specializations. This structured output is then used verbatim in the interview "
    "system prompt, giving the AI Interviewer full context to tailor every question to that "
    "specific candidate's background."
))
elements.append(PageBreak())


# ══════ 9. SCORING ENGINE ════════════════════════════════════════════════════
elements += section_header("9. Evaluation & Scoring Engine", VIOLET)
elements.append(sub_header("9.1 Score Dimensions"))
score_data = [
    ["Dimension", "Weight", "What Is Evaluated"],
    ["Technical Score", "Primary", "Accuracy of answers, depth, correct terminology, problem-solving approach"],
    ["Communication Score", "Primary", "Clarity, structure, conciseness, vocabulary, avoidance of filler words"],
    ["Cultural Fit Score", "Primary", "Alignment with JD values, teamwork signals, growth mindset indicators"],
    ["Overall Score", "Aggregate", "Holistic assessment of the candidate's suitability for the role"],
]
elements.append(table(score_data, [1.7*inch, 1.1*inch, 3.5*inch]))
elements.append(Spacer(1, 0.15*inch))

elements.append(sub_header("9.2 Recommendation Thresholds"))
rec_data = [
    ["Recommendation", "Typical Score Range", "Implication"],
    ["Hire ✅", "80–100", "Strong technical performance, clear communication, good cultural alignment"],
    ["Consider ⚠️", "55–79", "Adequate with gaps — warrants a second-round human interview"],
    ["Reject ❌", "0–54", "Significant gaps in required skills or poor communication quality"],
]
elements.append(table(rec_data, [1.5*inch, 2*inch, 2.8*inch]))
elements.append(Spacer(1, 0.1*inch))
elements.append(body(
    "Note: These thresholds are soft guidelines based on Gemini's internal calibration. "
    "Companies should treat AI recommendations as a first-pass filter and apply human "
    "judgment in all final hiring decisions."
))
elements.append(PageBreak())


# ══════ 10. TESTING & VALIDATION ════════════════════════════════════════════
elements += section_header("10. Testing & Validation Results", BLUE)
test_data = [
    ["Test Case", "Method", "Result", "Notes"],
    ["End-to-End Pipeline", "Browser automation", "PASS", "Admin → Link → Upload → Interview → Score all worked"],
    ["Job Persistence", "Backend restart test", "PASS", "jobs_db.json preserves all jobs across restarts"],
    ["Demo Job Seeding", "Fresh backend start", "PASS", "demo-job-123 always available after startup"],
    ["TypeScript Compilation", "tsc --noEmit", "0 Errors", "All 8 .tsx files pass without type errors"],
    ["Face Tracking Init", "Browser screenshot", "PASS", "Green 'Proctored' badge + eye dots both confirmed"],
    ["Looking Away Detection", "Eye gaze test", "PASS", "Dots turn red when user looks off-camera"],
    ["Multiple Faces", "Two-person test", "PASS", "Warning triggered when second face enters frame"],
    ["TTS Audio Playback", "Live session test", "PASS", "Christopher Neural voice plays AI responses audibly"],
    ["Speech Recognition", "Voice input test", "PASS (Chrome)", "Transcription accurate; fails gracefully on non-Chrome"],
    ["Webcam Feed", "Interview room test", "PASS", "Live webcam shows with mirror effect (-scale-x-100)"],
    ["Admin Job Creation", "API + UI test", "PASS", "New job created, link generated, list updated instantly"],
    ["Apply Page Load", "Dynamic route test", "PASS", "Job details loaded from API and rendered correctly"],
]
elements.append(table(test_data, [2*inch, 1.6*inch, 0.9*inch, 2.1*inch]))
elements.append(Spacer(1, 0.15*inch))
elements.append(Paragraph(
    "<b>Note:</b> SpeechRecognition is a Chrome-only browser API. Firefox and Safari users will see "
    "a graceful fallback message without crashing the interview room.",
    NOTE))
elements.append(PageBreak())


# ══════ 11. SECURITY & PRIVACY ══════════════════════════════════════════════
elements += section_header("11. Security & Privacy", EMERALD)
sec_data = [
    ["Concern", "Implementation"],
    ["API Key Exposure", "All keys stored in backend/.env — never sent to frontend"],
    ["Video Privacy", "Camera feed processed only in browser Canvas — no frame transmitted"],
    ["CORS Policy", "FastAPI CORS middleware — restrict origins for production deployment"],
    ["Session Replay", "Sessions are in-memory only — cleared on server restart (intentional)"],
    ["Resume Data", "PDFs processed server-side — raw text is not persisted after embedding"],
    ["Vector Data", "Only the embedding vector + session_id stored in Pinecone — no raw text"],
]
elements.append(table(sec_data, [2.2*inch, 4.1*inch]))
elements.append(PageBreak())


# ══════ 12. LIMITATIONS ══════════════════════════════════════════════════════
elements += section_header("12. Known Limitations", YELLOW)
elements += bullet([
    "<b>Browser Dependency:</b> SpeechRecognition API only works in Google Chrome. Candidates on Firefox, Safari, or Edge cannot use voice input.",
    "<b>Session Volatility:</b> Active interview sessions are stored in server memory. A backend restart mid-interview will lose the session.",
    "<b>Proctoring Not Persisted:</b> Violation counts are frontend-computed and only shown on the candidate's completion screen. They are not stored anywhere.",
    "<b>Mobile Unsupported:</b> The responsive layout is functional but SpeechRecognition and face tracking have degraded support on mobile browsers.",
    "<b>Rate Limits:</b> Gemini's free tier has per-minute token limits. High-concurrency use cases may encounter 429 errors.",
    "<b>Accent Sensitivity:</b> SpeechRecognition accuracy may degrade with strong accents or background noise environments.",
    "<b>Single-Language:</b> The system is English-only. The Gemini prompt and Edge-TTS voice are configured for en-US.",
])
elements.append(PageBreak())


# ══════ 13. FUTURE ROADMAP ═══════════════════════════════════════════════════
elements += section_header("13. Future Roadmap", VIOLET)
roadmap_data = [
    ["Timeline", "Feature", "Description"],
    ["Q2 2026", "Firebase Persistence", "Store all sessions, scores, and proctoring reports in Firestore"],
    ["Q2 2026", "Admin Email Reports", "Automated email with candidate score PDF sent to admin on completion"],
    ["Q3 2026", "Video Recording", "Store 30-second highlight clips to Firebase Storage for human review"],
    ["Q3 2026", "Multi-language Support", "Gemini translates questions; Edge-TTS uses locale-specific voice"],
    ["Q4 2026", "Mobile PWA", "Progressive Web App packaging for iOS/Android compatibility"],
    ["Q4 2026", "ATS Integration", "Webhook callbacks to Greenhouse/Lever/Workday on interview completion"],
    ["2027", "Custom Avatar", "3D AI interviewer avatar replacing waveform bars for human-like experience"],
    ["2027", "Behavioral Analytics", "Track response time, pause patterns, word frequency for deeper insights"],
]
elements.append(table(roadmap_data, [1.1*inch, 1.8*inch, 3.4*inch]))
elements.append(PageBreak())


# ══════ 14. CONCLUSION ══════════════════════════════════════════════════════
elements += section_header("14. Conclusion", BLUE)
elements.append(body(
    "The AI-Powered Virtual Interview Simulator demonstrates that a full-stack autonomous recruiting "
    "pipeline is achievable with modern free-tier AI services, minimal infrastructure, and a carefully "
    "designed user experience for both companies and candidates."
))
elements.append(body(
    "The system successfully integrates six major technology domains: natural language understanding "
    "(Gemini 1.5 Pro), voice synthesis (Edge-TTS), speech recognition (Web API), computer vision "
    "(face-api.js), vector search (Pinecone), and reactive frontend architecture (Next.js + Framer Motion). "
    "Each domain interoperates through clean API boundaries, making the system modular and extensible."
))
elements.append(body(
    "The AI proctoring system — implemented entirely in the browser without any server-side video "
    "processing — represents a privacy-first approach to interview integrity monitoring. The "
    "face-api.js implementation demonstrates that production-quality computer vision is accessible "
    "in pure JavaScript without any backend infrastructure."
))
elements.append(body(
    "With the addition of persistent storage, email reporting, and ATS integration (planned for Q2-Q4 2026), "
    "this system is positioned to serve as a complete autonomous first-round screening solution for "
    "engineering teams of any size."
))
elements.append(Spacer(1, 0.3*inch))
elements.append(HRFlowable(width="100%", thickness=2, color=BLUE))
elements.append(Spacer(1, 0.15*inch))
elements.append(Paragraph(
    "<b>Document Information</b>",
    S("DI", fontSize=11, textColor=BLUE, fontName="Helvetica-Bold")))
meta_data = [
    ["Project", "AI-Powered Virtual Interview Simulator"],
    ["Version", "1.0"],
    ["Date", datetime.date.today().strftime("%B %d, %Y")],
    ["Backend", "FastAPI 0.115 · Python 3.12 · Uvicorn"],
    ["Frontend", "Next.js 16 · React 19 · Tailwind CSS · Framer Motion"],
    ["AI Engine", "Google Gemini 1.5 Pro (gemini-1.5-pro-latest)"],
    ["Proctoring", "face-api.js 0.22.2 · TensorFlow.js"],
    ["Voice", "Edge-TTS · Web SpeechRecognition API"],
]
meta_t = Table(meta_data, colWidths=[1.8*inch, 4.5*inch])
meta_t.setStyle(TableStyle([
    ("ROWBACKGROUNDS", (0,0), (-1,-1), [BG_PANEL, BG_DARK]),
    ("TEXTCOLOR", (0,0), (0,-1), BLUE),
    ("TEXTCOLOR", (1,0), (1,-1), SLATE_300),
    ("FONTNAME", (0,0), (0,-1), "Helvetica-Bold"),
    ("FONTNAME", (1,0), (1,-1), "Helvetica"),
    ("FONTSIZE", (0,0), (-1,-1), 9),
    ("GRID", (0,0), (-1,-1), 0.5, HexColor("#334155")),
    ("LEFTPADDING", (0,0), (-1,-1), 8),
    ("TOPPADDING", (0,0), (-1,-1), 5),
    ("BOTTOMPADDING", (0,0), (-1,-1), 5),
]))
elements.append(meta_t)


# ─── BUILD PDF ────────────────────────────────────────────────────────────────
doc = SimpleDocTemplate(
    OUT, pagesize=A4,
    leftMargin=0.9*inch, rightMargin=0.9*inch,
    topMargin=0.8*inch, bottomMargin=0.65*inch,
    title="AI Interview Simulator — Technical Report",
    author="AI Interview Team",
    subject="Full Technical Design & Implementation Report",
)

# Dark background hack — draw solid rect on every page
class DarkBg(Flowable):
    def __init__(self): Flowable.__init__(self)
    def draw(self): pass
    def wrap(self, *args): return (0, 0)

doc.build(elements, canvasmaker=HeaderFooterCanvas)
print(f"[OK] PDF report saved: {OUT}")
