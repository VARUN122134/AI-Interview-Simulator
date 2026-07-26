# 🤖 AI-Powered Virtual Interview Simulator

> Conduct hyper-realistic, autonomous AI video interviews at scale — from job posting to candidate scoring, fully automated.

---

## ✨ What This Does

- **Admin** creates a job vacancy with required skills → system generates a unique candidate link
- **Candidate** visits the link from anywhere, uploads their resume, and enters a live video interview room
- **Gemini AI** conducts a personalized 5-question interview (3 technical + 2 behavioral), adapted to the candidate's resume
- **Edge-TTS** speaks AI questions aloud in a natural voice
- **Web Speech API** captures candidate's spoken answers in real-time
- **face-api.js** monitors eyes and face throughout — flags suspicious activity
- At the end, Gemini **scores the candidate** (Technical / Communication / Cultural Fit / 0–100) and gives a Hire/Consider/Reject recommendation

---

## 🚀 Quick Start

### 1. First-Time Setup (run once)
```
Double-click SETUP.bat
```
This installs all Python and Node.js dependencies automatically.

### 2. Configure API Keys
Edit `backend/.env`:
```env
GEMINI_API_KEY=your_google_gemini_api_key
PINECONE_API_KEY=your_pinecone_api_key
PINECONE_INDEX_NAME=resume-jd-search
```

Get your free keys:
- **Gemini**: https://aistudio.google.com/app/apikey
- **Pinecone**: https://app.pinecone.io/ (free tier available)

### 3. Launch the App
```
Right-click START.ps1 → Run with PowerShell
```
Two terminal windows will open. The browser will open automatically at **http://localhost:3000**

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                      FRONTEND (Next.js 16)                  │
│  /                  Landing — Role Selection                 │
│  /admin             Company Control Tower                    │
│  /apply/[job_id]    Candidate Application Gateway           │
│  /interview/[id]    Live AI Interview Room                   │
│  /guide/company     Company User Guide                      │
│  /guide/candidate   Candidate User Guide                    │
└─────────────────┬───────────────────────────────────────────┘
                  │ HTTP (localhost:8000)
┌─────────────────▼───────────────────────────────────────────┐
│                      BACKEND (FastAPI)                       │
│  POST /api/jobs              Create job vacancy             │
│  GET  /api/jobs              List all jobs                  │
│  GET  /api/jobs/{id}         Get job by ID                  │
│  POST /api/parse_resume      Extract + embed resume         │
│  POST /api/interview/start   Initialize AI session          │
│  POST /api/interview/chat    Send candidate reply           │
│  GET  /api/interview/score   Get AI evaluation score        │
│  POST /api/senses/speak      Generate TTS audio             │
└─────────────────┬───────────────────────────────────────────┘
                  │
┌─────────────────▼───────────────────────────────────────────┐
│                    AI BACKEND SERVICES                       │
│  Google Gemini 1.5 Pro    — Interview & scoring AI          │
│  Gemini Embeddings        — Resume semantic search          │
│  Pinecone                 — Vector similarity matching      │
│  Edge-TTS                 — Free neural voice TTS           │
│  Firebase Firestore       — Candidate data (optional)       │
└─────────────────────────────────────────────────────────────┘
```

---

## 📁 Project Structure

```
ai job interview sim/
├── START.ps1                 ← One-click launcher
├── SETUP.bat                 ← First-time setup
├── download_models.py        ← Face-API model downloader
├── backend/
│   ├── main.py               ← FastAPI app entry point
│   ├── config.py             ← DB/AI initialization
│   ├── .env                  ← Your API keys (private)
│   ├── .env.example          ← Template
│   ├── requirements.txt      ← Python dependencies
│   ├── jobs_db.json          ← Persisted job postings
│   └── api/
│       ├── jobs.py           ← Job CRUD
│       ├── resume.py         ← PDF parsing + embeddings
│       ├── interview.py      ← AI conversation + scoring
│       └── senses.py         ← Text-to-speech
└── frontend/
    ├── public/models/        ← face-api.js neural models
    └── src/app/
        ├── page.tsx           ← Landing page
        ├── admin/             ← Admin dashboard
        ├── apply/[job_id]/   ← Candidate gateway
        ├── interview/[id]/   ← Interview room + proctor
        └── guide/            ← User guides
```

---

## 🔑 API Keys Setup

| Service | Usage | Free Tier |
|---------|-------|-----------|
| Google Gemini | AI interviewer + scoring | Yes (generous) |
| Pinecone | Resume vector search | Yes (1 index free) |
| Firebase | Candidate storage | Yes (optional) |
| Edge-TTS | Voice synthesis | Always free |
| face-api.js | Eye tracking | Always free |

---

## 🌐 Browser Requirements

| Feature | Requirement |
|---------|------------|
| Voice Input (Mic) | **Google Chrome only** (SpeechRecognition API) |
| Camera | Any modern browser |
| Face Tracking | Any modern browser (WebGL required) |
| Audio Playback | Any modern browser |

---

## 🛑 Troubleshooting

| Problem | Solution |
|---------|----------|
| "Failed to fetch" on apply page | Backend not running — check the terminal window |
| "models/gemini-1.5-pro not found" | Already fixed — using `gemini-1.5-pro-latest` |
| Microphone not working | Use Google Chrome; allow mic permissions |
| Face tracker shows "Loading..." | Wait 5–10s for models to load from `/public/models` |
| Job link shows 404 | Backend was restarted — `jobs_db.json` preserves state |

---

## 📄 License

MIT License — Free for personal and commercial use.
