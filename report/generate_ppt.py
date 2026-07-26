"""
AI Interview Simulator — PowerPoint Generator
Creates a professional 14-slide deck with gradient backgrounds,
icons, and structured content.
"""

from pptx import Presentation
from pptx.util import Inches, Pt, Emu
from pptx.dml.color import RGBColor
from pptx.enum.text import PP_ALIGN
from pptx.util import Inches, Pt
import pptx.oxml.ns as nsmap
from lxml import etree
import os

# ─── Color Palette ───────────────────────────────────────────────────────────
BG_DARK    = RGBColor(0x0F, 0x17, 0x2A)   # slate-950
BG_PANEL   = RGBColor(0x1E, 0x29, 0x3B)   # slate-800
BLUE       = RGBColor(0x3B, 0x82, 0xF6)   # primary blue
INDIGO     = RGBColor(0x60, 0x6B, 0xF6)   # indigo
EMERALD    = RGBColor(0x10, 0xB9, 0x81)   # emerald
VIOLET     = RGBColor(0x8B, 0x5C, 0xF6)   # violet
YELLOW     = RGBColor(0xF5, 0x9E, 0x0B)   # amber
WHITE      = RGBColor(0xFF, 0xFF, 0xFF)
SLATE_300  = RGBColor(0xCB, 0xD5, 0xE1)
SLATE_400  = RGBColor(0x94, 0xA3, 0xB8)
SLATE_500  = RGBColor(0x64, 0x74, 0x8B)
RED        = RGBColor(0xEF, 0x44, 0x44)

SLIDE_W = Inches(13.33)
SLIDE_H = Inches(7.5)

prs = Presentation()
prs.slide_width  = SLIDE_W
prs.slide_height = SLIDE_H

blank_layout = prs.slide_layouts[6]  # completely blank


# ─── Helper Functions ─────────────────────────────────────────────────────────

def add_rect(slide, left, top, width, height, fill_color, alpha=None):
    shape = slide.shapes.add_shape(1, left, top, width, height)
    shape.line.fill.background()
    shape.fill.solid()
    shape.fill.fore_color.rgb = fill_color
    return shape

def add_text(slide, text, left, top, width, height,
             font_size=18, bold=False, color=WHITE,
             align=PP_ALIGN.LEFT, italic=False, wrap=True):
    txBox = slide.shapes.add_textbox(left, top, width, height)
    tf = txBox.text_frame
    tf.word_wrap = wrap
    p = tf.paragraphs[0]
    p.alignment = align
    run = p.add_run()
    run.text = text
    run.font.size = Pt(font_size)
    run.font.bold = bold
    run.font.italic = italic
    run.font.color.rgb = color
    return txBox

def add_gradient_bg(slide, c1=BG_DARK, c2=BG_PANEL):
    """Fill slide background with solid dark color."""
    bg = slide.background
    fill = bg.fill
    fill.solid()
    fill.fore_color.rgb = BG_DARK

def add_accent_bar(slide, color=BLUE, left=0, top=Inches(0.55), width=Inches(13.33), height=Pt(3)):
    bar = add_rect(slide, left, top, width, int(height), color)
    return bar

def bullet_block(slide, items, left, top, width, height, bullet="•", item_color=SLATE_300,
                 font_size=14, line_height_pt=28, icon_color=BLUE):
    txBox = slide.shapes.add_textbox(left, top, width, height)
    tf = txBox.text_frame
    tf.word_wrap = True
    first = True
    for item in items:
        if first:
            p = tf.paragraphs[0]
            first = False
        else:
            p = tf.add_paragraph()
        p.space_before = Pt(4)
        r1 = p.add_run()
        r1.text = bullet + "  "
        r1.font.size = Pt(font_size)
        r1.font.color.rgb = icon_color
        r1.font.bold = True
        r2 = p.add_run()
        r2.text = item
        r2.font.size = Pt(font_size)
        r2.font.color.rgb = item_color
    return txBox

def card(slide, left, top, width, height, title, body_lines,
         title_color=BLUE, body_color=SLATE_300, bg_color=BG_PANEL,
         border_color=None):
    rect = add_rect(slide, left, top, width, height, bg_color)
    if border_color:
        rect.line.color.rgb = border_color
        rect.line.width = Pt(1)
    add_text(slide, title, left + Inches(0.2), top + Inches(0.1),
             width - Inches(0.4), Inches(0.4),
             font_size=13, bold=True, color=title_color)
    body_txt = "\n".join(body_lines)
    add_text(slide, body_txt, left + Inches(0.2), top + Inches(0.5),
             width - Inches(0.4), height - Inches(0.6),
             font_size=11, color=body_color)


# ─── SLIDE 1: TITLE ──────────────────────────────────────────────────────────
slide = prs.slides.add_slide(blank_layout)
add_gradient_bg(slide)

# Glow circle simulation via large oval
glow = slide.shapes.add_shape(9, Inches(7), Inches(1), Inches(5), Inches(5))
glow.fill.solid()
glow.fill.fore_color.rgb = RGBColor(0x1E, 0x3A, 0x5F)
glow.line.fill.background()

# Badge
badge_bg = add_rect(slide, Inches(3.5), Inches(0.8), Inches(6.3), Inches(0.42), RGBColor(0x1E, 0x35, 0x5E))
add_text(slide, "🤖  AI-Powered  ·  AI-Proctored  ·  100% Free to Run",
         Inches(3.5), Inches(0.82), Inches(6.3), Inches(0.35),
         font_size=11, color=BLUE, align=PP_ALIGN.CENTER, bold=True)

# Main title
add_text(slide,
         "AI-Powered Virtual\nInterview Simulator",
         Inches(1.2), Inches(1.5), Inches(10.9), Inches(2.4),
         font_size=52, bold=True, color=WHITE, align=PP_ALIGN.CENTER)

# Subtitle
add_text(slide,
         "An autonomous AI recruiting pipeline that conducts personalized video interviews,\n"
         "scores candidates, and detects dishonesty — end-to-end.",
         Inches(1.5), Inches(3.95), Inches(10.3), Inches(1.0),
         font_size=17, color=SLATE_400, align=PP_ALIGN.CENTER)

# Divider
add_accent_bar(slide, BLUE, top=Inches(5.1), height=Pt(2))

# Tech pills
techs = ["Gemini 1.5 Pro", "FastAPI", "Next.js 16", "Edge-TTS", "face-api.js", "Pinecone"]
pill_w = Inches(1.8)
start_x = Inches(1.3)
for i, t in enumerate(techs):
    px = start_x + i * Inches(1.85)
    bg = add_rect(slide, px, Inches(5.35), pill_w, Inches(0.38), RGBColor(0x1E, 0x29, 0x3B))
    bg.line.color.rgb = SLATE_500
    bg.line.width = Pt(0.8)
    add_text(slide, t, px, Inches(5.38), pill_w, Inches(0.32),
             font_size=10, color=SLATE_300, align=PP_ALIGN.CENTER)

add_text(slide, "Prepared for internal review  |  2026",
         Inches(1.2), Inches(6.9), Inches(10.9), Inches(0.4),
         font_size=10, color=SLATE_500, align=PP_ALIGN.CENTER)


# ─── SLIDE 2: PROBLEM STATEMENT ──────────────────────────────────────────────
slide = prs.slides.add_slide(blank_layout)
add_gradient_bg(slide)
add_accent_bar(slide, RED)
add_text(slide, "The Problem With Traditional Hiring",
         Inches(0.4), Inches(0.65), Inches(12.5), Inches(0.6),
         font_size=30, bold=True, color=WHITE)
add_text(slide, "Current technical screening is slow, inconsistent, expensive — and biased.",
         Inches(0.4), Inches(1.25), Inches(12.5), Inches(0.4),
         font_size=15, color=SLATE_400)

problems = [
    ("⏱  Time-Consuming", "Engineers spend 4–8 hours per candidate conducting first-round interviews.\nAt scale, this becomes the single biggest engineering productivity drain."),
    ("⚖️  Inconsistency", "Different interviewers ask different questions. Results vary by\nmood, bias, or seniority of the interviewer on that day."),
    ("💸  Expensive", "A single mis-hire costs companies 30–150% of the salary.\nHigh-volume screening burn rates exceed $50K/month at scale."),
    ("🌍  Geography Barrier", "Scheduling interviews across time zones is a logistical\nnightmare — candidates drop off, slots clash, emails pile up."),
]

for i, (title, body) in enumerate(problems):
    col = i % 2
    row = i // 2
    left = Inches(0.4) + col * Inches(6.45)
    top  = Inches(2.0) + row * Inches(2.3)
    card(slide, left, top, Inches(6.2), Inches(2.1),
         title, body.split("\n"), title_color=RED,
         border_color=RGBColor(0x4B, 0x18, 0x18))


# ─── SLIDE 3: OUR SOLUTION ───────────────────────────────────────────────────
slide = prs.slides.add_slide(blank_layout)
add_gradient_bg(slide)
add_accent_bar(slide, EMERALD)
add_text(slide, "Our Solution — Autonomous AI Interviewer",
         Inches(0.4), Inches(0.65), Inches(12.5), Inches(0.6),
         font_size=30, bold=True, color=WHITE)

# Central concept text
add_text(slide,
         "Replace the entire first-round phone screen and technical evaluation with\n"
         "a fully autonomous AI session — available 24/7, anywhere in the world.",
         Inches(0.4), Inches(1.3), Inches(12.5), Inches(0.7),
         font_size=15, color=SLATE_400)

features = [
    ("🎯  Personalized Questions", "AI reads the candidate's resume\nand crafts tailored questions\nbased on their specific background."),
    ("🗣  Voice-Driven Interview", "Candidate speaks answers aloud.\nAI listens, transcribes, and\nresponds in natural speech."),
    ("👁  Live Eye Tracking", "face-api.js monitors face\nand gaze throughout. Flags\nlooking away or extra people."),
    ("📊  Instant AI Scoring", "Gemini scores Technical,\nCommunication, Cultural Fit\nwith written feedback summary."),
    ("🔗  One-Click Setup", "Admin creates a job in 60 seconds.\nGenerates a shareable link.\nCandidate joins from anywhere."),
    ("💰  Zero Marginal Cost", "No per-interview charges. Uses\nfree-tier Gemini API + edge-tts.\nRuns on any $5/mo VPS server."),
]

for i, (title, body) in enumerate(features):
    col = i % 3
    row = i // 3
    left = Inches(0.25) + col * Inches(4.35)
    top  = Inches(2.15) + row * Inches(2.35)
    card(slide, left, top, Inches(4.15), Inches(2.2),
         title, body.split("\n"), title_color=EMERALD,
         border_color=RGBColor(0x05, 0x4F, 0x3C))


# ─── SLIDE 4: SYSTEM ARCHITECTURE ────────────────────────────────────────────
slide = prs.slides.add_slide(blank_layout)
add_gradient_bg(slide)
add_accent_bar(slide, INDIGO)
add_text(slide, "System Architecture",
         Inches(0.4), Inches(0.65), Inches(12.5), Inches(0.55),
         font_size=30, bold=True, color=WHITE)

# Frontend box
fe_box = add_rect(slide, Inches(0.3), Inches(1.4), Inches(3.6), Inches(5.6), RGBColor(0x14, 0x24, 0x3E))
fe_box.line.color.rgb = BLUE
fe_box.line.width = Pt(1.5)
add_text(slide, "FRONTEND  (Next.js 16)", Inches(0.35), Inches(1.45), Inches(3.5), Inches(0.4),
         font_size=11, bold=True, color=BLUE, align=PP_ALIGN.CENTER)
for i, route in enumerate(["/ — Landing Splash", "/admin — Control Tower",
                             "/apply/[id] — Candidate Gateway",
                             "/interview/[id] — Live Room",
                             "/guide/company", "/guide/candidate"]):
    add_text(slide, route, Inches(0.4), Inches(1.9) + i * Inches(0.75),
             Inches(3.4), Inches(0.65), font_size=12, color=SLATE_300)

# Arrow
add_text(slide, "HTTP REST\n↔", Inches(3.95), Inches(3.8), Inches(1.1), Inches(0.8),
         font_size=13, bold=True, color=SLATE_400, align=PP_ALIGN.CENTER)

# Backend box
be_box = add_rect(slide, Inches(5.1), Inches(1.4), Inches(3.6), Inches(5.6), RGBColor(0x14, 0x24, 0x3E))
be_box.line.color.rgb = VIOLET
be_box.line.width = Pt(1.5)
add_text(slide, "BACKEND  (FastAPI)", Inches(5.15), Inches(1.45), Inches(3.5), Inches(0.4),
         font_size=11, bold=True, color=VIOLET, align=PP_ALIGN.CENTER)
for i, ep in enumerate(["POST /api/jobs", "GET  /api/jobs",
                          "POST /api/parse_resume",
                          "POST /api/interview/start",
                          "POST /api/interview/chat",
                          "GET  /api/interview/score",
                          "POST /api/senses/speak"]):
    add_text(slide, ep, Inches(5.2), Inches(1.9) + i * Inches(0.67),
             Inches(3.4), Inches(0.6), font_size=11.5, color=SLATE_300,
             italic=(ep.startswith("GET")))

# Arrow 2
add_text(slide, "SDK / API\ncalls", Inches(8.75), Inches(3.8), Inches(1.0), Inches(0.8),
         font_size=13, bold=True, color=SLATE_400, align=PP_ALIGN.CENTER)

# Services box
sv_box = add_rect(slide, Inches(9.85), Inches(1.4), Inches(3.15), Inches(5.6), RGBColor(0x14, 0x24, 0x3E))
sv_box.line.color.rgb = EMERALD
sv_box.line.width = Pt(1.5)
add_text(slide, "AI SERVICES", Inches(9.9), Inches(1.45), Inches(3.05), Inches(0.4),
         font_size=11, bold=True, color=EMERALD, align=PP_ALIGN.CENTER)
services = [
    ("Gemini 1.5 Pro", "Interview AI + Scoring"),
    ("Gemini Embeddings", "Resume semantic search"),
    ("Pinecone", "Vector similarity DB"),
    ("Edge-TTS", "Neural voice synthesis"),
    ("face-api.js", "Client-side face tracking"),
    ("Firebase", "Candidate storage (opt.)"),
]
for i, (name, desc) in enumerate(services):
    add_text(slide, name, Inches(9.95), Inches(1.9) + i * Inches(0.78),
             Inches(2.9), Inches(0.3), font_size=12, bold=True, color=EMERALD)
    add_text(slide, desc, Inches(9.95), Inches(2.18) + i * Inches(0.78),
             Inches(2.9), Inches(0.3), font_size=10, color=SLATE_400)


# ─── SLIDE 5: TECH STACK ─────────────────────────────────────────────────────
slide = prs.slides.add_slide(blank_layout)
add_gradient_bg(slide)
add_accent_bar(slide, YELLOW)
add_text(slide, "Technology Stack",
         Inches(0.4), Inches(0.65), Inches(12.5), Inches(0.55),
         font_size=30, bold=True, color=WHITE)

categories = [
    ("Frontend", BLUE, ["Next.js 16 (App Router)", "React 19", "Tailwind CSS", "Framer Motion",
                         "Lucide Icons", "TypeScript"]),
    ("Backend", VIOLET, ["FastAPI (Python 3.12)", "Uvicorn ASGI", "Pydantic v2",
                          "python-dotenv", "python-multipart"]),
    ("AI / ML", EMERALD, ["Google Gemini 1.5 Pro", "Gemini Embeddings (768-dim)",
                            "face-api.js + TensorFlow.js", "TinyFaceDetector model",
                            "68-point landmark net"]),
    ("Data", YELLOW, ["Pinecone (vector search)", "Firebase Firestore",
                       "jobs_db.json (persistence)", "PyPDF2 (PDF extract)"]),
    ("Voice", RED, ["Edge-TTS (Microsoft Neural)", "Browser SpeechRecognition API",
                     "Web Audio API (MP3 playback)", "en-US-ChristopherNeural voice"]),
    ("DevOps", SLATE_300, ["npm / Node.js 18+", "pip / venv312", "CORS middleware",
                             "Concurrent dev servers"]),
]

for i, (cat, color, items) in enumerate(categories):
    col = i % 3
    row = i // 2
    left = Inches(0.25) + col * Inches(4.35)
    top  = Inches(1.4) + row * Inches(2.8)
    bg = add_rect(slide, left, top, Inches(4.15), Inches(2.65), BG_PANEL)
    bg.line.color.rgb = RGBColor(0x33, 0x41, 0x55)
    bg.line.width = Pt(1)
    add_rect(slide, left, top, Inches(4.15), Inches(0.38), color)
    add_text(slide, cat.upper(), left, top + Inches(0.04), Inches(4.15), Inches(0.3),
             font_size=11, bold=True, color=BG_DARK, align=PP_ALIGN.CENTER)
    bullet_block(slide, items, left + Inches(0.15), top + Inches(0.48),
                 Inches(3.85), Inches(2.1),
                 bullet="→", font_size=11, item_color=SLATE_300, icon_color=color)


# ─── SLIDE 6: ADMIN WORKFLOW ──────────────────────────────────────────────────
slide = prs.slides.add_slide(blank_layout)
add_gradient_bg(slide)
add_accent_bar(slide, BLUE)
add_text(slide, "Admin (Company) Workflow",
         Inches(0.4), Inches(0.65), Inches(12.5), Inches(0.55),
         font_size=30, bold=True, color=WHITE)

admin_steps = [
    ("01", BLUE,    "Create Job Vacancy",        "Fill Role Description,\nMust-Haves, Nice-To-Haves.\nAI adapts questions to these."),
    ("02", INDIGO,  "Generate Candidate Link",   "Click 'Generate URL'.\nUnique link is created &\npersisted in jobs_db.json."),
    ("03", VIOLET,  "Share the Link",            "Copy URL and send via\nemail, WhatsApp, or\nLinkedIn DMs to candidates."),
    ("04", EMERALD, "AI Interviews Candidates",  "Fully autonomous. 5 tailored\nquestions asked. 0 human\ntime required at this stage."),
    ("05", YELLOW,  "Review Evaluation Report",  "Gemini Score (0-100),\nTechnical / Communication /\nCultural Fit breakdown."),
]

arrow_x_positions = [Inches(1.05), Inches(3.6), Inches(6.15), Inches(8.7), Inches(11.25)]

for i, (num, color, title, body) in enumerate(admin_steps):
    left = Inches(0.2) + i * Inches(2.6)
    top  = Inches(1.5)
    # Circle
    circ = slide.shapes.add_shape(9, left + Inches(0.55), top, Inches(1.2), Inches(1.2))
    circ.fill.solid()
    circ.fill.fore_color.rgb = color
    circ.line.fill.background()
    add_text(slide, num, left + Inches(0.55), top + Inches(0.17), Inches(1.2), Inches(0.85),
             font_size=28, bold=True, color=BG_DARK, align=PP_ALIGN.CENTER)
    # Arrow (not after last)
    if i < 4:
        add_text(slide, "→", left + Inches(1.85), top + Inches(0.35), Inches(0.6), Inches(0.5),
                 font_size=22, bold=True, color=SLATE_500, align=PP_ALIGN.CENTER)
    # Title
    add_text(slide, title, left, top + Inches(1.35), Inches(2.4), Inches(0.7),
             font_size=13, bold=True, color=color, align=PP_ALIGN.CENTER)
    # Body
    add_text(slide, body, left, top + Inches(2.1), Inches(2.4), Inches(1.6),
             font_size=11, color=SLATE_400, align=PP_ALIGN.CENTER)

# Extra: Admin panel feature list
add_rect(slide, Inches(0.3), Inches(5.3), Inches(12.7), Inches(1.7), BG_PANEL)
add_text(slide, "Admin Panel Features", Inches(0.5), Inches(5.38), Inches(4), Inches(0.4),
         font_size=13, bold=True, color=BLUE)
extras = ["Persistent job listing  •  Copy & preview links anytime  •  Toast notifications (no alert() dialogs)  •  "
          "Back button navigation  •  Active job counter  •  Seeded demo job (demo-job-123) always available"]
add_text(slide, extras[0], Inches(0.5), Inches(5.78), Inches(12.3), Inches(1.1),
         font_size=12, color=SLATE_300)


# ─── SLIDE 7: CANDIDATE WORKFLOW ─────────────────────────────────────────────
slide = prs.slides.add_slide(blank_layout)
add_gradient_bg(slide)
add_accent_bar(slide, EMERALD)
add_text(slide, "Candidate Workflow",
         Inches(0.4), Inches(0.65), Inches(12.5), Inches(0.55),
         font_size=30, bold=True, color=WHITE)

cand_steps = [
    ("01", EMERALD, "Open Link\nin Chrome",    "Receives unique URL\nfrom company.\nOpens in Chrome."),
    ("02", BLUE,    "Enter Name\n& Upload CV", "Types full name.\nUploads PDF resume.\nAI reads it live."),
    ("03", INDIGO,  "3-Step Init\nPipeline",   "Parse PDF →\nInit AI Session →\nRedirect to Room."),
    ("04", VIOLET,  "Live Video\nInterview",   "AI speaks questions.\nCandidate speaks\nanswers via mic."),
    ("05", YELLOW,  "Receive\nAI Score",       "Score report shown:\nTechnical, Comm,\nCulture + Verdict."),
]

for i, (num, color, title, body) in enumerate(cand_steps):
    left = Inches(0.2) + i * Inches(2.6)
    top  = Inches(1.5)
    circ = slide.shapes.add_shape(9, left + Inches(0.55), top, Inches(1.2), Inches(1.2))
    circ.fill.solid()
    circ.fill.fore_color.rgb = color
    circ.line.fill.background()
    add_text(slide, num, left + Inches(0.55), top + Inches(0.17), Inches(1.2), Inches(0.85),
             font_size=28, bold=True, color=BG_DARK, align=PP_ALIGN.CENTER)
    if i < 4:
        add_text(slide, "→", left + Inches(1.85), top + Inches(0.35), Inches(0.6), Inches(0.5),
                 font_size=22, bold=True, color=SLATE_500, align=PP_ALIGN.CENTER)
    add_text(slide, title, left, top + Inches(1.35), Inches(2.4), Inches(0.85),
             font_size=13, bold=True, color=color, align=PP_ALIGN.CENTER)
    add_text(slide, body, left, top + Inches(2.2), Inches(2.4), Inches(1.5),
             font_size=11, color=SLATE_400, align=PP_ALIGN.CENTER)

# Resume pipeline detail box
add_rect(slide, Inches(0.3), Inches(5.3), Inches(12.7), Inches(1.8), BG_PANEL)
add_text(slide, "Resume Processing Pipeline", Inches(0.5), Inches(5.38), Inches(5), Inches(0.4),
         font_size=13, bold=True, color=EMERALD)
pipe = ("Upload PDF  →  PyPDF2 extracts raw text  →  Gemini 1.5 Pro generates semantic summary  →  "
        "Gemini Embeddings creates 768-dim vector  →  Pinecone upsert  →  "
        "Interview AI loads candidate context  →  5 personalized questions generated")
add_text(slide, pipe, Inches(0.5), Inches(5.82), Inches(12.3), Inches(1.1),
         font_size=11.5, color=SLATE_300)


# ─── SLIDE 8: INTERVIEW ROOM ─────────────────────────────────────────────────
slide = prs.slides.add_slide(blank_layout)
add_gradient_bg(slide)
add_accent_bar(slide, VIOLET)
add_text(slide, "The AI Interview Room",
         Inches(0.4), Inches(0.65), Inches(12.5), Inches(0.55),
         font_size=30, bold=True, color=WHITE)

# Left panel description
lp = add_rect(slide, Inches(0.3), Inches(1.4), Inches(5.9), Inches(5.7), BG_PANEL)
lp.line.color.rgb = RGBColor(0x3B, 0x45, 0x5E)
add_text(slide, "LEFT PANEL — Candidate Video", Inches(0.4), Inches(1.5), Inches(5.7), Inches(0.4),
         font_size=12, bold=True, color=VIOLET)
bullet_block(slide, [
    "Live webcam feed (mirrored with -scale-x-100)",
    "AI Proctoring badge: Loading AI Proctor → Proctored → Violation Detected",
    "Green/Red dots rendered on eye landmarks via Canvas overlay",
    "Warning banner slides up from bottom when violation detected",
    "Mic toggle button — Red pulsing = recording, click to submit",
    "Live speech transcript appears as user speaks",
], Inches(0.5), Inches(2.0), Inches(5.6), Inches(4.8),
   bullet="→", font_size=12, item_color=SLATE_300, icon_color=VIOLET)

# Right panel
rp = add_rect(slide, Inches(6.5), Inches(1.4), Inches(6.5), Inches(5.7), BG_PANEL)
rp.line.color.rgb = RGBColor(0x3B, 0x45, 0x5E)
add_text(slide, "RIGHT PANEL — AI Chat Interface", Inches(6.6), Inches(1.5), Inches(6.3), Inches(0.4),
         font_size=12, bold=True, color=BLUE)
bullet_block(slide, [
    "Full scrollable chat history (AI + Candidate bubbles)",
    "Animated waveform bars when AI is speaking",
    "Green status dot: Gemini AI Interviewer is online",
    "Thinking indicator (spinner) while Gemini processes",
    "Session ID shown in header (truncated UUID)",
    "Live elapsed timer: MM:SS counting from start",
    "Violation counter in header (pulses red if flags > 0)",
    "Edge-TTS plays AI voice through hidden <audio> element",
], Inches(6.65), Inches(2.0), Inches(6.2), Inches(5.0),
   bullet="→", font_size=12, item_color=SLATE_300, icon_color=BLUE)


# ─── SLIDE 9: AI PROCTORING ──────────────────────────────────────────────────
slide = prs.slides.add_slide(blank_layout)
add_gradient_bg(slide)
add_accent_bar(slide, RED)
add_text(slide, "AI Proctoring System — face-api.js",
         Inches(0.4), Inches(0.65), Inches(12.5), Inches(0.55),
         font_size=30, bold=True, color=WHITE)

add_text(slide,
         "Runs 100% client-side using TensorFlow.js — no video is recorded or sent to any server.",
         Inches(0.4), Inches(1.25), Inches(12.5), Inches(0.4),
         font_size=14, color=SLATE_400)

# Models used
add_rect(slide, Inches(0.3), Inches(1.75), Inches(5.8), Inches(1.35), BG_PANEL)
add_text(slide, "Neural Models Loaded", Inches(0.45), Inches(1.82), Inches(5.5), Inches(0.4),
         font_size=12, bold=True, color=YELLOW)
add_text(slide,
         "TinyFaceDetector  (224×224 input, 0.45 threshold)  —  for rapid face bounding-box detection\n"
         "FaceLandmark68TinyNet  —  68 landmark points including left/right eye contours",
         Inches(0.45), Inches(2.2), Inches(5.6), Inches(0.8),
         font_size=11, color=SLATE_300)

# Rules
add_rect(slide, Inches(6.3), Inches(1.75), Inches(6.7), Inches(1.35), BG_PANEL)
add_text(slide, "Detection Loop: every 800ms", Inches(6.45), Inches(1.82), Inches(6.4), Inches(0.4),
         font_size=12, bold=True, color=YELLOW)
add_text(slide,
         "detectAllFaces() → withFaceLandmarks(true) → derive eye centers → compute gaze deviation",
         Inches(6.45), Inches(2.2), Inches(6.4), Inches(0.8),
         font_size=11, color=SLATE_300)

violations_data = [
    ("NO_FACE",         RED,    "Face Not Visible",
     "No face detected for ≥2 consecutive frames.\nCandidate left camera area.\nGrace period prevents false positives."),
    ("MULTIPLE_FACES",  RED,    "Multiple People Detected",
     "More than 1 bounding box found.\nIndicates helper or second person\nviewing the screen with the candidate."),
    ("LOOKING_AWAY",    YELLOW, "Eyes Looking Away",
     "Eye center deviates >25% of face width\nhorizontally or >37% vertically.\nIndicates looking at notes or another screen."),
    ("REPORTING",       EMERALD,"Proctoring Report",
     "Violations counted by type, shown on completion\nscreen. Admin sees Clean / N flags summary.\nNo personal video retained anywhere."),
]

for i, (vtype, color, title, body) in enumerate(violations_data):
    col = i % 2
    row = i // 2
    left = Inches(0.3)  + col * Inches(6.55)
    top  = Inches(3.25) + row * Inches(2.0)
    bg = add_rect(slide, left, top, Inches(6.3), Inches(1.85), BG_PANEL)
    bg.line.color.rgb = color
    bg.line.width = Pt(1.2)
    add_text(slide, title, left + Inches(0.2), top + Inches(0.1), Inches(5.9), Inches(0.38),
             font_size=13, bold=True, color=color)
    add_text(slide, body, left + Inches(0.2), top + Inches(0.5), Inches(5.9), Inches(1.25),
             font_size=11, color=SLATE_300)


# ─── SLIDE 10: SCORING SYSTEM ────────────────────────────────────────────────
slide = prs.slides.add_slide(blank_layout)
add_gradient_bg(slide)
add_accent_bar(slide, EMERALD)
add_text(slide, "AI Evaluation & Scoring Engine",
         Inches(0.4), Inches(0.65), Inches(12.5), Inches(0.55),
         font_size=30, bold=True, color=WHITE)

# How it works
add_rect(slide, Inches(0.3), Inches(1.4), Inches(12.7), Inches(1.3), BG_PANEL)
add_text(slide, "How It Works", Inches(0.5), Inches(1.48), Inches(3), Inches(0.35),
         font_size=12, bold=True, color=EMERALD)
pipe2 = ("After 5 questions answered → Gemini 1.5 Pro receives full interview transcript → "
         "Structured JSON score prompt sent → Response parsed for 4 numeric scores + feedback text + recommendation → "
         "Displayed instantly on completion screen with animated bar charts.")
add_text(slide, pipe2, Inches(0.5), Inches(1.82), Inches(12.2), Inches(0.75),
         font_size=12, color=SLATE_300)

# Score breakdown
score_cats = [
    ("Technical Score",       BLUE,    "/100",
     "Accuracy of technical answers, depth of knowledge, problem-solving approach, correct use of terminology."),
    ("Communication Score",   EMERALD, "/100",
     "Clarity of speech, conciseness, structured responses, avoidance of filler words, professional vocabulary."),
    ("Cultural Fit Score",    VIOLET,  "/100",
     "Alignment with company values inferred from job description, teamwork signals, growth mindset indicators."),
    ("Overall Score",         YELLOW,  "/100",
     "Weighted aggregate of all three dimensions. Primary number shown on the completion screen."),
]
for i, (cat, color, unit, desc) in enumerate(score_cats):
    top = Inches(2.85) + i * Inches(1.07)
    # Bar track
    track = add_rect(slide, Inches(0.3), top + Inches(0.48), Inches(9.5), Inches(0.22), RGBColor(0x33, 0x41, 0x55))
    # Example fill
    fill_w = Inches(9.5) * (0.85 - i * 0.05)
    fill = add_rect(slide, Inches(0.3), top + Inches(0.48), int(fill_w), Inches(0.22), color)
    add_text(slide, cat, Inches(0.35), top, Inches(6), Inches(0.45),
             font_size=13, bold=True, color=color)
    add_text(slide, desc, Inches(0.35), top + Inches(0.73), Inches(9.5), Inches(0.3),
             font_size=10.5, color=SLATE_400)
    add_text(slide, unit, Inches(9.9), top, Inches(1.5), Inches(0.45),
             font_size=14, bold=True, color=SLATE_400)

# Recommendation
add_rect(slide, Inches(10.0), Inches(2.85), Inches(3.0), Inches(4.3), BG_PANEL)
add_text(slide, "Recommendation", Inches(10.1), Inches(2.93), Inches(2.8), Inches(0.38),
         font_size=12, bold=True, color=WHITE)
for label, color, desc in [("✅  Hire", EMERALD, "Score ≥ 80"),
                              ("⚠️  Consider", YELLOW, "Score 55–79"),
                              ("❌  Reject", RED, "Score < 55")]:
    i = [("✅  Hire", EMERALD, "Score ≥ 80"), ("⚠️  Consider", YELLOW, "Score 55–79"), ("❌  Reject", RED, "Score < 55")].index((label, color, desc))
    add_text(slide, label, Inches(10.1), Inches(3.4) + i * Inches(1.1), Inches(2.8), Inches(0.5),
             font_size=13, bold=True, color=color)
    add_text(slide, desc, Inches(10.1), Inches(3.8) + i * Inches(1.1), Inches(2.8), Inches(0.4),
             font_size=11, color=SLATE_400)


# ─── SLIDE 11: SECURITY & INTEGRITY ─────────────────────────────────────────
slide = prs.slides.add_slide(blank_layout)
add_gradient_bg(slide)
add_accent_bar(slide, VIOLET)
add_text(slide, "Security, Privacy & Data Integrity",
         Inches(0.4), Inches(0.65), Inches(12.5), Inches(0.55),
         font_size=30, bold=True, color=WHITE)

left_items = [
    ("🔒  No Video Recording",
     "Camera feed is processed entirely in the browser via Canvas API. No frames are uploaded, stored, or transmitted to any server."),
    ("🛡  CORS Restricted",
     "FastAPI backend has CORS enabled for localhost during development. Production deployments should restrict origins to the specific frontend domain."),
    ("🔑  API Key Isolation",
     "All API keys (Gemini, Pinecone, Firebase) are stored in backend/.env and never exposed to the frontend client."),
    ("📁  Local Persistence",
     "Job configurations are stored in jobs_db.json on the server filesystem — no external database required for the MVP."),
]
right_items = [
    ("👁  Client-Side Only Proctoring",
     "face-api.js + TensorFlow.js run locally. Violation counts are computed in the browser and shown only to the candidate."),
    ("⚡  Session Isolation",
     "Each interview session has a unique UUID. Sessions are in-memory; a server restart clears them (intentional — no replay attacks)."),
    ("📊  Score Transparency",
     "Candidates see their own scores immediately. The same data is available to the admin via future Firebase integration."),
    ("🔄  Free & Open Source Stack",
     "100% free-tier services: Gemini free quota, Pinecone free index, Edge-TTS (no API key), face-api.js (MIT license)."),
]

for i, (title, body) in enumerate(left_items):
    top = Inches(1.45) + i * Inches(1.4)
    bg = add_rect(slide, Inches(0.3), top, Inches(6.15), Inches(1.3), BG_PANEL)
    bg.line.color.rgb = VIOLET
    bg.line.width = Pt(0.8)
    add_text(slide, title, Inches(0.45), top + Inches(0.08), Inches(5.9), Inches(0.4),
             font_size=12, bold=True, color=VIOLET)
    add_text(slide, body, Inches(0.45), top + Inches(0.5), Inches(5.9), Inches(0.72),
             font_size=11, color=SLATE_300)

for i, (title, body) in enumerate(right_items):
    top = Inches(1.45) + i * Inches(1.4)
    bg = add_rect(slide, Inches(6.7), top, Inches(6.3), Inches(1.3), BG_PANEL)
    bg.line.color.rgb = EMERALD
    bg.line.width = Pt(0.8)
    add_text(slide, title, Inches(6.85), top + Inches(0.08), Inches(6.0), Inches(0.4),
             font_size=12, bold=True, color=EMERALD)
    add_text(slide, body, Inches(6.85), top + Inches(0.5), Inches(6.0), Inches(0.72),
             font_size=11, color=SLATE_300)


# ─── SLIDE 12: LIVE DEMO RESULTS ─────────────────────────────────────────────
slide = prs.slides.add_slide(blank_layout)
add_gradient_bg(slide)
add_accent_bar(slide, BLUE)
add_text(slide, "Live Demo Results & Validation",
         Inches(0.4), Inches(0.65), Inches(12.5), Inches(0.55),
         font_size=30, bold=True, color=WHITE)

metrics = [
    ("E2E Pipeline", "PASS", EMERALD, "Full flow: Admin → Link → Upload → Interview → Score worked end-to-end."),
    ("Job Persistence", "PASS", EMERALD, "jobs_db.json survives backend restarts. Demo job seeds on each startup."),
    ("Face Tracking", "LIVE", BLUE,   "Green eye dots confirmed on live webcam. Proctored badge shows immediately."),
    ("TypeScript Build", "0 Errors", EMERALD, "npx tsc --noEmit returned zero errors across all 8 source files."),
    ("TTS Voice", "PASS", EMERALD, "Edge-TTS Christopher Neural voice plays AI responses audibly in the interview room."),
    ("Speech Input", "Chrome Only", YELLOW, "Chrome SpeechRecognition API confirmed. Firefox/Safari not supported."),
]

for i, (test, result, color, detail) in enumerate(metrics):
    top = Inches(1.4) + i * Inches(0.95)
    track = add_rect(slide, Inches(0.3), top, Inches(12.7), Inches(0.85), BG_PANEL)
    add_text(slide, test, Inches(0.5), top + Inches(0.17), Inches(3.5), Inches(0.5),
             font_size=13, bold=True, color=WHITE)
    result_bg = add_rect(slide, Inches(3.9), top + Inches(0.15), Inches(1.6), Inches(0.55), color)
    add_text(slide, result, Inches(3.9), top + Inches(0.15), Inches(1.6), Inches(0.55),
             font_size=11, bold=True, color=BG_DARK, align=PP_ALIGN.CENTER)
    add_text(slide, detail, Inches(5.7), top + Inches(0.17), Inches(7.1), Inches(0.5),
             font_size=12, color=SLATE_300)


# ─── SLIDE 13: LIMITATIONS & ROADMAP ─────────────────────────────────────────
slide = prs.slides.add_slide(blank_layout)
add_gradient_bg(slide)
add_accent_bar(slide, YELLOW)
add_text(slide, "Current Limitations & Future Roadmap",
         Inches(0.4), Inches(0.65), Inches(12.5), Inches(0.55),
         font_size=30, bold=True, color=WHITE)

limitations = [
    "SpeechRecognition works in Google Chrome only — Firefox/Safari not supported",
    "Interview sessions are in-memory — a backend restart clears active sessions",
    "Proctoring report is not persisted — only shown on the completion screen",
    "Mobile device usage is not supported due to limited browser API compatibility",
    "Gemini 1.5 Pro free tier has rate limits — high-volume concurrent usage may hit quotas",
]

roadmap = [
    ("Q2 2026", "Firebase persistence for all sessions + Admin Dashboard analytics"),
    ("Q2 2026", "Admin receives email report when candidate completes interview"),
    ("Q3 2026", "Video recording stored to Firebase Storage for post-review"),
    ("Q3 2026", "Multi-language support (Hindi, Spanish, French) via Gemini translation"),
    ("Q4 2026", "Mobile-responsive layout + PWA packaging for iOS/Android"),
    ("Q4 2026", "Plug-in to ATS systems (Greenhouse, Lever) via webhook callbacks"),
]

# Limitations
add_rect(slide, Inches(0.3), Inches(1.45), Inches(5.9), Inches(5.55), BG_PANEL)
add_text(slide, "⚠  Current Limitations", Inches(0.45), Inches(1.55), Inches(5.6), Inches(0.4),
         font_size=13, bold=True, color=YELLOW)
bullet_block(slide, limitations, Inches(0.45), Inches(2.05), Inches(5.6), Inches(4.8),
             bullet="!", font_size=12, item_color=SLATE_300, icon_color=YELLOW)

# Roadmap
add_rect(slide, Inches(6.5), Inches(1.45), Inches(6.5), Inches(5.55), BG_PANEL)
add_text(slide, "🗺  Future Roadmap", Inches(6.65), Inches(1.55), Inches(6.2), Inches(0.4),
         font_size=13, bold=True, color=EMERALD)
for i, (quarter, item) in enumerate(roadmap):
    top = Inches(2.05) + i * Inches(0.82)
    add_text(slide, quarter, Inches(6.65), top, Inches(1.4), Inches(0.38),
             font_size=10, bold=True, color=BLUE)
    add_text(slide, item, Inches(8.1), top, Inches(4.8), Inches(0.7),
             font_size=11.5, color=SLATE_300)


# ─── SLIDE 14: THANK YOU ─────────────────────────────────────────────────────
slide = prs.slides.add_slide(blank_layout)
add_gradient_bg(slide)

glow = slide.shapes.add_shape(9, Inches(3), Inches(1.5), Inches(7), Inches(5))
glow.fill.solid()
glow.fill.fore_color.rgb = RGBColor(0x1A, 0x2A, 0x4A)
glow.line.fill.background()

add_accent_bar(slide, BLUE, top=Inches(2.9), height=Pt(2))

add_text(slide, "Thank You", Inches(1), Inches(1.0), Inches(11.33), Inches(1.5),
         font_size=72, bold=True, color=WHITE, align=PP_ALIGN.CENTER)

add_text(slide, "AI-Powered Virtual Interview Simulator",
         Inches(1), Inches(2.7), Inches(11.33), Inches(0.6),
         font_size=22, color=BLUE, align=PP_ALIGN.CENTER, bold=True)

add_text(slide,
         "A fully autonomous, AI-driven recruiting pipeline — personalized interviews,\n"
         "real-time proctoring, and instant candidate scoring.",
         Inches(1.5), Inches(3.4), Inches(10.33), Inches(0.9),
         font_size=15, color=SLATE_400, align=PP_ALIGN.CENTER)

links = [
    ("🌐  App", "http://localhost:3000"),
    ("📖  API Docs", "http://localhost:8000/docs"),
    ("💼  Company Guide", "/guide/company"),
    ("🎯  Candidate Guide", "/guide/candidate"),
]
start = Inches(1.2)
for i, (label, url) in enumerate(links):
    left = start + i * Inches(2.8)
    bg = add_rect(slide, left, Inches(4.6), Inches(2.5), Inches(0.85), BG_PANEL)
    bg.line.color.rgb = SLATE_500
    add_text(slide, label, left, Inches(4.65), Inches(2.5), Inches(0.4),
             font_size=11, bold=True, color=WHITE, align=PP_ALIGN.CENTER)
    add_text(slide, url, left, Inches(5.0), Inches(2.5), Inches(0.35),
             font_size=9, color=SLATE_400, align=PP_ALIGN.CENTER)

add_text(slide, "Built with Gemini 1.5 Pro  ·  FastAPI  ·  Next.js 16  ·  face-api.js  ·  Edge-TTS",
         Inches(1), Inches(6.7), Inches(11.33), Inches(0.4),
         font_size=11, color=SLATE_500, align=PP_ALIGN.CENTER)


# ─── SAVE ─────────────────────────────────────────────────────────────────────
out_path = r"d:\ai job interview sim\AI_Interview_Simulator_Presentation.pptx"
prs.save(out_path)
print(f"[OK] Presentation saved: {out_path}")
print(f"     Slides: {len(prs.slides)}")
