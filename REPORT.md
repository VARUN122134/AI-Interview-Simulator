# Trade — AI Interview Simulator

## AI-Powered Virtual Interview Platform — Comprehensive Report

**Author:** Varun C  
**Date:** July 2026  
**Version:** 1.0.0

---

## Table of Contents

1. [Introduction](#1-introduction)
2. [System Architecture](#2-system-architecture)
3. [Technology Stack](#3-technology-stack)
4. [Features in Detail](#4-features-in-detail)
5. [Implementation Details](#5-implementation-details)
6. [Usage Guide](#6-usage-guide)
7. [Results & Conclusion](#7-results--conclusion)
8. [Future Scope](#8-future-scope)
9. [References](#9-references)

---

## 1. Introduction

### Problem Statement

Traditional interview processes are time-consuming, inconsistent, and biased. Companies struggle to screen candidates at scale, and candidates lack a realistic, low-pressure environment to practice interviews. An AI-powered simulator that generates personalized questions, evaluates responses, and provides scoring can transform both hiring and preparation.

### Objectives

- Build a dual-role platform serving both Company Admins and Candidates
- Automatically parse resumes and generate tailored interview questions
- Conduct live AI-proctored interviews with speech and video capabilities
- Score candidates on a 0–100 Fit Score using customizable rubrics
- Provide an admin dashboard for monitoring and evaluation

---

## 2. System Architecture

```
┌────────────────────────────────────────────────────────────┐
│                   Next.js 16 Frontend                        │
│  ┌─────────┐ ┌──────────┐ ┌───────────┐ ┌───────────────┐ │
│  │ Landing │ │ /admin   │ │ /apply/   │ │ /interview/   │ │
│  │ (Role   │ │ Control  │ │ [job_id]  │ │ [session_id]  │ │
│  │  Select)│ │ Tower    │ │ Resume    │ │ Live AI      │ │
│  │         │ │ Rubrics  │ │ Upload    │ │ Interview     │ │
│  └─────────┘ └──────────┘ └───────────┘ └───────────────┘ │
│  ┌────────────────────────────────────────────────────────┐ │
│  │  face-api.js (eye tracking) | Web Speech API (STT/TTS) │ │
│  └────────────────────────────────────────────────────────┘ │
├────────────────────── HTTP REST ───────────────────────────┤
│                   FastAPI Backend                            │
│  ┌────────────────────────────────────────────────────────┐ │
│  │  main.py — Router aggregation                          │ │
│  │  api/resume.py — Resume parsing (PDF extraction)       │ │
│  │  api/interview.py — Question generation, scoring       │ │
│  │  api/senses.py — Eye tracking / engagement data        │ │
│  │  api/jobs.py — Job CRUD, application management        │ │
│  │  api/reports.py — Candidate reports, analytics         │ │
│  └────────────────────────────────────────────────────────┘ │
│  ┌───────────────────────┐ ┌──────────────────────────────┐│
│  │  Firebase Admin SDK   │ │  SQLite (scoring, sessions)  ││
│  │  (Auth, Firestore)    │ │                              ││
│  └───────────────────────┘ └──────────────────────────────┘│
└────────────────────────────────────────────────────────────┘
```

---

## 3. Technology Stack

### Backend

| Technology | Purpose | Rationale |
|-----------|---------|-----------|
| **Python + FastAPI** | API Framework | Async, auto-docs, high performance |
| **Firebase Admin SDK** | Auth + DB | Server-side auth verification, data storage |
| **SQLite** | Local DB | Lightweight scoring and session storage |
| **PyPDF2 / pdfplumber** | Resume Parsing | Extract text from uploaded PDFs |

### Frontend

| Technology | Purpose | Rationale |
|-----------|---------|-----------|
| **Next.js 16.2.1** | React Framework | SSR, App Router, API routes |
| **React 19** | UI Library | Latest concurrent features |
| **TypeScript** | Language | Type safety, better DX |
| **Tailwind CSS v4** | Styling | Utility-first, fast prototyping |
| **Framer Motion** | Animations | Declarative motion components |
| **face-api.js** | Face Detection | Eye tracking for proctoring |
| **Web Speech API** | Voice | Native STT + TTS (no API key) |
| **lucide-react** | Icons | Consistent iconography |

---

## 4. Features in Detail

### 4.1 Role Selection (Landing Page)

Users choose:
- **Company Admin** — Redirects to /admin dashboard
- **Candidate** — Redirects to job listing / apply flow

### 4.2 Admin Control Tower (/admin)

Features available to Admin users:
- **Rubric Management** — Create/edit scoring rubrics for skills, experience, communication
- **Leaderboard** — Ranked list of candidates by Fit Score
- **Session Review** — View recorded interview transcripts and scores
- **Job Management** — Post new jobs with JD, manage applicants

### 4.3 Candidate Apply Flow (/apply/[job_id])

1. View job description
2. Upload resume (PDF)
3. Backend parses resume → extracts skills + experience
4. System generates 5 personalized questions:
   - 3 technical questions (from JD + resume overlap)
   - 2 behavioral questions (from resume experience)
5. Click "Start Interview" → redirects to /interview/[session_id]

### 4.4 Live AI Interview (/interview/[session_id])

Real-time interview experience:
- **Video Feed** — Webcam capture with face-api.js eye tracking
- **STT (Speech-to-Text)** — Browser Web Speech API transcribes answers
- **TTS (Text-to-Speech)** — AI reads questions aloud
- **Question Flow** — Auto-progresses through 5 questions
- **Engagement Monitoring** — Eye contact percentage, attention score
- **Real-Time Scoring** — Each answer scored against rubric

### 4.5 Candidate Fit Score (0–100)

Scoring breakdown:
- **Technical Accuracy (40%)** — Match between answer and expected rubric
- **Communication (20%)** — Clarity, structure, confidence
- **Experience Relevance (20%)** — Alignment with job requirements
- **Engagement (10%)** — Eye contact, attentiveness
- **Behavioral Fit (10%)** — Cultural alignment, soft skills

### 4.6 Resume Parsing

The backend extracts structured data from uploaded PDFs:
- Name, email, phone
- Skills (matched against built-in skill taxonomy)
- Work experience (titles, companies, durations)
- Education (degrees, institutions, years)

---

## 5. Implementation Details

### Backend Structure

```
backend/
├── main.py                 # FastAPI app, CORS, router includes
├── api/
│   ├── resume.py           # POST /api/resume/upload
│   ├── interview.py        # POST /api/interview/start, POST /api/interview/submit
│   ├── senses.py           # POST /api/senses/eye-tracking
│   ├── jobs.py             # CRUD /api/jobs
│   └── reports.py          # GET /api/reports/candidate
├── models/
│   ├── session.py          # InterviewSession model
│   └── candidate.py        # Candidate, Score models
├── services/
│   ├── resume_parser.py    # PDF text extraction + NLP
│   ├── question_gen.py     # Question generation from JD + resume
│   └── scoring.py          # Scoring algorithm
└── requirements.txt
```

### Question Generation Algorithm

```python
def generate_questions(jd_skills, resume_skills, resume_experience):
    # 3 Technical: overlap of JD skills and resume skills
    overlap = set(jd_skills) & set(resume_skills)
    tech_questions = [generate_tech_q(skill) for skill in list(overlap)[:3]]

    # 2 Behavioral: based on experience entries
    behavioral = []
    for exp in resume_experience[:2]:
        behavioral.append(generate_behavioral_q(exp))

    return tech_questions + behavioral
```

### Eye Tracking Integration

```javascript
// face-api.js eye tracking on frontend
const detections = await faceapi
  .detectAllFaces(video, new faceapi.TinyFaceDetector())
  .withFaceLandmarks();

const eyePositions = detections[0]?.landmarks.positions;
const eyeContact = calculateEyeContact(eyePositions);

// Send engagement data to backend
fetch('/api/senses/eye-tracking', {
  method: 'POST',
  body: JSON.stringify({ sessionId, eyeContact })
});
```

---

## 6. Usage Guide

### For Candidates

1. Visit the landing page and select **Candidate**
2. Browse available jobs and click **Apply**
3. Upload your resume (PDF)
4. Review the generated questions
5. Click **Start Interview** — grant camera and microphone permissions
6. Answer the 5 questions (AI reads each question aloud)
7. Receive your Fit Score at the end

### For Company Admins

1. Visit the landing page and select **Company Admin**
2. Navigate to the Control Tower
3. Create rubrics for skills evaluation
4. Post jobs with detailed JDs
5. Review candidate leaderboard and session transcripts
6. Evaluate scores and shortlist candidates

---

## 7. Results & Conclusion

Trade AI Interview Simulator provides an end-to-end platform for automated candidate assessment. By combining resume parsing, intelligent question generation, real-time speech processing, and video proctoring, it offers a realistic interview experience that scales across organizations.

**Key Outcomes:**
- Full interview cycle from application to scoring in under 15 minutes
- Consistent, rubric-based evaluation removing human bias
- Real-time engagement monitoring via eye tracking
- Automated question generation tailored to each candidate's profile
- Dual-role architecture serving both recruiters and candidates

---

## 8. Future Scope

- **Advanced NLP Scoring** — LLM-based answer evaluation (GPT/Claude)
- **Multi-Language Support** — Interviews in Hindi, regional languages
- **Group Interview Mode** — Panel-style interviews with multiple AI evaluators
- **Coding Assessment** — Live coding environment (similar to HackerRank)
- **ATS Integration** — Export scores to Applicant Tracking Systems
- **Emotion Detection** — Facial expression analysis for confidence assessment
- **Practice Mode** — Unlimited practice interviews with AI feedback

---

## 9. References

- [Next.js Documentation](https://nextjs.org/docs)
- [FastAPI Documentation](https://fastapi.tiangolo.com)
- [face-api.js](https://github.com/justadudewhohacks/face-api.js)
- [Web Speech API (MDN)](https://developer.mozilla.org/en-US/docs/Web/API/Web_Speech_API)
- [Firebase Admin SDK](https://firebase.google.com/docs/admin/setup)
- [Tailwind CSS v4](https://tailwindcss.com)
