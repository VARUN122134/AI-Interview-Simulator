# Trade — AI Interview Simulator

AI-powered virtual interview simulator with resume parsing, AI-conducted technical/behavioral interviews, and candidate scoring.

### Tech Stack

**Backend:** ![Python](https://img.shields.io/badge/Python-3776AB?logo=python&logoColor=white) ![FastAPI](https://img.shields.io/badge/FastAPI-009688?logo=fastapi&logoColor=white) ![SQLite](https://img.shields.io/badge/SQLite-003B57?logo=sqlite&logoColor=white) ![Firebase](https://img.shields.io/badge/Firebase_Admin-FFCA28?logo=firebase&logoColor=black)

**Frontend:** ![Next.js](https://img.shields.io/badge/Next.js_16-000000?logo=next.js&logoColor=white) ![React](https://img.shields.io/badge/React_19-61DAFB?logo=react&logoColor=black) ![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white) ![Tailwind CSS](https://img.shields.io/badge/Tailwind_v4-06B6D4?logo=tailwindcss&logoColor=white) ![Framer Motion](https://img.shields.io/badge/Framer_Motion-0055FF?logo=framer&logoColor=white)

### Features

- **AI-Conducted Interviews** — Automatic question generation from JD + Resume overlap
- **Resume Parsing** — Extract skills, experience, education from uploaded resumes
- **5-Question Flow** — 3 technical + 2 behavioral questions per session
- **Real-Time Speech** — STT (speech-to-text) for answers, TTS (text-to-speech) for questions
- **Video Proctoring** — Eye tracking via face-api.js for engagement monitoring
- **Candidate Fit Score** — 0–100 scoring algorithm based on rubric matching
- **Dual Role** — Company Admin or Candidate flow
- **Admin Dashboard** — Control Tower with rubric management, leaderboard
- **Job Management** — Create jobs with JD, view applicants

### Pages

| Route | Description |
|-------|-------------|
| `/` | Landing page — role selection (Admin / Candidate) |
| `/admin` | Admin Control Tower — rubrics, leaderboard |
| `/apply/[job_id]` | Resume upload, interview initiation |
| `/interview/[session_id]` | Live AI interview with video + transcription |
| `/guide` | User guide for the interview process |

### Setup

#### Backend

```bash
cd backend
python -m venv venv
venv\Scripts\activate    # Windows
pip install -r requirements.txt

# Configure Firebase Admin SDK
# Download serviceAccountKey.json from Firebase Console
# Set GOOGLE_APPLICATION_CREDENTIALS

# Run the server
uvicorn main:app --reload
```

#### Frontend

```bash
cd frontend
npm install
npm run dev
```

### Environment Variables

**Backend (.env):**
```
FIREBASE_CREDENTIALS_PATH=serviceAccountKey.json
DATABASE_URL=sqlite:///./trade.db
```

**Frontend (.env.local):**
```
NEXT_PUBLIC_API_URL=http://localhost:8000
NEXT_PUBLIC_FIREBASE_CONFIG=...
```

### Author

**Varun C** — Trade AI Interview Simulator
