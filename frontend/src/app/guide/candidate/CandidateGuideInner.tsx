"use client";

import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import {
  UserCircle2, Upload, Video, Mic, Eye, CheckCircle2, ArrowRight,
  ArrowLeft, AlertTriangle, HelpCircle, ShieldCheck, Clock,
  FileText, Monitor, Headphones, Camera, Star, Zap
} from "lucide-react";

const steps = [
  {
    step: "01",
    icon: FileText,
    title: "Open Your Interview Link",
    color: "text-emerald-400",
    bg: "bg-emerald-500/10",
    border: "border-emerald-500/30",
    description: "You will receive a unique interview link from the company you applied to. This link is personalized to that specific job opening.",
    details: [
      "Open the link in Google Chrome (required for microphone support)",
      "The left panel shows the position details and required skills",
      "Read them carefully before proceeding",
    ],
  },
  {
    step: "02",
    icon: UserCircle2,
    title: "Enter Your Full Name",
    color: "text-blue-400",
    bg: "bg-blue-500/10",
    border: "border-blue-500/30",
    description: "Type your full name in the provided field. The AI Interviewer will address you personally throughout the session.",
    details: [
      "Use your real name — the AI will call you by your first name",
      "This also appears in the evaluation report for the company",
    ],
  },
  {
    step: "03",
    icon: Upload,
    title: "Upload Your PDF Resume",
    color: "text-indigo-400",
    bg: "bg-indigo-500/10",
    border: "border-indigo-500/30",
    description: "Attach your most recent PDF resume. The AI uses this to understand your background and craft questions specifically relevant to your experience.",
    details: [
      "Only PDF format is accepted (.pdf files only)",
      "Ensure your resume is up-to-date and includes technologies you're comfortable discussing",
      "The AI will read your resume in real-time — no need to summarize it",
    ],
  },
  {
    step: "04",
    icon: Camera,
    title: "Allow Camera & Prepare Your Environment",
    color: "text-yellow-400",
    bg: "bg-yellow-500/10",
    border: "border-yellow-500/30",
    description: "Before entering the room, ensure you are in a quiet, well-lit space. The system will request camera access when the interview room loads.",
    details: [
      "Click 'Allow' when Chrome asks for camera permission",
      "Sit in front of a plain background if possible",
      "Ensure your face is clearly visible at all times — the AI proctor is watching",
      "Close unnecessary browser tabs and apps to reduce lag",
    ],
  },
  {
    step: "05",
    icon: Mic,
    title: "Speak Your Answers Using the Microphone",
    color: "text-red-400",
    bg: "bg-red-500/10",
    border: "border-red-500/30",
    description: "The interview is fully voice-driven. Click the mic button to start speaking, and click it again when you finish your answer.",
    details: [
      "🔴 Red pulsing mic = Recording your voice. Speak clearly and at a normal pace.",
      "Click the mic again when you finish speaking — this submits your answer",
      "Your spoken words appear as text in the panel as a preview before submitting",
      "Wait for the AI to finish its response before speaking again",
      "The AI will verbally speak its questions through your speakers",
    ],
  },
  {
    step: "06",
    icon: Eye,
    title: "Stay Focused — AI Proctoring is Active",
    color: "text-violet-400",
    bg: "bg-violet-500/10",
    border: "border-violet-500/30",
    description: "The interview room runs an AI proctoring system throughout the session. It uses your webcam to detect suspicious behaviour.",
    details: [
      "Green badge 'Proctored' = System is monitoring normally",
      "GREEN dots on your face = Eye tracking active, gaze is on-screen ✅",
      "RED dots on your face = You are looking away — a warning will appear ⚠️",
      "Do NOT look at another screen, phone, or notes during the interview",
      "If someone else enters the frame, it will be flagged as 'Multiple People Detected'",
      "Violation counts are included in your final evaluation report",
    ],
  },
  {
    step: "07",
    icon: Star,
    title: "Receive Your AI Evaluation Score",
    color: "text-amber-400",
    bg: "bg-amber-500/10",
    border: "border-amber-500/30",
    description: "After answering all 5 questions, the AI will close the interview and generate your performance report instantly.",
    details: [
      "Overall Score (0–100) with sub-scores for Technical, Communication, and Cultural Fit",
      "Written AI feedback summarizing your strengths and areas of improvement",
      "Final recommendation: Hire / Consider / Reject",
      "Proctoring integrity summary — how many flags (if any) were raised",
    ],
  },
];

const doList = [
  "Use Google Chrome on a desktop/laptop",
  "Sit in a quiet room with good lighting",
  "Keep your face visible and directly facing the camera",
  "Speak clearly — pause before and after each point",
  "Give concrete examples from your past experience",
  "Ask clarifying questions if you don't understand",
];

const dontList = [
  "Use Safari, Firefox, or Edge (microphone won't work)",
  "Look at a phone or second screen during the interview",
  "Have another person in the frame",
  "Close or navigate away from the tab mid-interview",
  "Speak while the AI is talking — wait for it to finish",
  "Leave the frame — your absence will be flagged",
];

const faqs = [
  {
    q: "What if my microphone doesn't pick up my voice?",
    a: "Make sure you are using Google Chrome and have granted microphone permissions. Check your system microphone settings. Speak into the mic at a normal volume — the red pulsing indicator confirms it's recording.",
  },
  {
    q: "Can I pause the interview?",
    a: "No. Once you enter the interview room, the AI session is live and the timer starts. Complete the interview in one sitting. If you close the tab, the session will be lost.",
  },
  {
    q: "What if the AI doesn't understand me?",
    a: "The AI reads the text transcription of your speech. If it misunderstands, you can clarify in your next answer. Speak clearly and avoid filler words like 'um' or 'uh' where possible.",
  },
  {
    q: "How long is the interview?",
    a: "Typically 10–20 minutes. The AI asks 5 main questions (3 technical + 2 behavioral). It may ask one follow-up per question if your answer needs more detail.",
  },
  {
    q: "Will the company see my video?",
    a: "No. Your camera is used exclusively for the live proctoring system running in your own browser. No video is recorded or transmitted to the company's servers.",
  },
  {
    q: "What if the page crashes or I lose connection?",
    a: "If the browser closes, the session is lost. Re-open the original interview link to start a fresh session. You will need to re-upload your resume.",
  },
];

const FadeIn = ({ children, delay = 0 }: { children: React.ReactNode; delay?: number }) => (
  <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay, duration: 0.5 }}>
    {children}
  </motion.div>
);

export default function CandidateGuideInner() {
  const router = useRouter();

  return (
    <main className="min-h-screen p-6 md:p-12">
      {/* Background */}
      <div className="fixed top-0 left-0 w-full h-full -z-10 overflow-hidden">
        <div className="absolute top-0 right-1/4 w-96 h-96 bg-emerald-500/10 rounded-full blur-[120px]" />
        <div className="absolute bottom-0 left-1/4 w-96 h-96 bg-teal-500/10 rounded-full blur-[120px]" />
      </div>

      <div className="max-w-4xl mx-auto space-y-16">

        {/* Header */}
        <FadeIn>
          <div className="space-y-4">
            <button onClick={() => router.push("/")} className="flex items-center gap-2 text-slate-400 hover:text-slate-200 transition-colors text-sm">
              <ArrowLeft className="w-4 h-4" /> Back to Home
            </button>
            <div className="flex items-center gap-3">
              <div className="w-14 h-14 rounded-2xl bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center">
                <UserCircle2 className="w-7 h-7 text-emerald-400" />
              </div>
              <div>
                <div className="text-xs font-semibold text-emerald-400 uppercase tracking-widest mb-1">Candidate Guide</div>
                <h1 className="text-4xl font-bold tracking-tight">Interview Preparation Manual</h1>
              </div>
            </div>
            <p className="text-slate-400 text-lg max-w-2xl leading-relaxed">
              Your complete guide to acing the AI interview — from opening your link to reading your score report. Read this before you begin.
            </p>
          </div>
        </FadeIn>

        {/* Requirements Banner */}
        <FadeIn delay={0.1}>
          <div className="glass-panel rounded-2xl p-6 border border-yellow-500/30 bg-yellow-500/5">
            <div className="flex items-center gap-3 mb-4">
              <AlertTriangle className="w-5 h-5 text-yellow-400" />
              <h2 className="font-bold text-yellow-300">Before You Begin — Requirements</h2>
            </div>
            <div className="grid md:grid-cols-3 gap-4">
              {[
                { icon: Monitor, label: "Browser", value: "Google Chrome\n(required)", color: "text-blue-400" },
                { icon: Mic, label: "Microphone", value: "Working mic\n(built-in OK)", color: "text-red-400" },
                { icon: Camera, label: "Webcam", value: "Enabled &\nfacing you", color: "text-emerald-400" },
              ].map((item) => (
                <div key={item.label} className="bg-slate-800/50 rounded-xl p-4 text-center border border-slate-700/30">
                  <item.icon className={`w-6 h-6 ${item.color} mx-auto mb-2`} />
                  <div className="text-xs text-slate-500 uppercase tracking-wide">{item.label}</div>
                  <div className="font-semibold text-sm mt-1 whitespace-pre-line">{item.value}</div>
                </div>
              ))}
            </div>
          </div>
        </FadeIn>

        {/* Steps */}
        <FadeIn delay={0.15}>
          <div className="space-y-5">
            <h2 className="text-2xl font-bold">Step-by-Step Process</h2>
            {steps.map((s, i) => (
              <motion.div
                key={s.step}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 + i * 0.07 }}
                className={`glass-panel rounded-2xl p-6 border ${s.border} relative overflow-hidden`}
              >
                <div className={`absolute top-0 right-0 text-8xl font-black ${s.color} opacity-5 pointer-events-none select-none leading-none`}>
                  {s.step}
                </div>
                <div className="flex items-start gap-4">
                  <div className={`${s.bg} border ${s.border} rounded-xl p-2.5 shrink-0`}>
                    <s.icon className={`w-5 h-5 ${s.color}`} />
                  </div>
                  <div className="flex-1">
                    <div className={`text-xs font-bold ${s.color} uppercase tracking-wider mb-1`}>Step {s.step}</div>
                    <h3 className="text-lg font-bold mb-2">{s.title}</h3>
                    <p className="text-slate-400 text-sm mb-4 leading-relaxed">{s.description}</p>
                    <ul className="space-y-1.5">
                      {s.details.map((d, di) => (
                        <li key={di} className="flex items-start gap-2 text-sm text-slate-300">
                          <CheckCircle2 className={`w-4 h-4 ${s.color} shrink-0 mt-0.5`} />
                          {d}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </FadeIn>

        {/* Do/Don't */}
        <FadeIn delay={0.3}>
          <div className="grid md:grid-cols-2 gap-6">
            <div className="glass-panel rounded-2xl p-6 border border-emerald-500/20 space-y-4">
              <h3 className="font-bold text-emerald-400 flex items-center gap-2">
                <ShieldCheck className="w-5 h-5" /> You Should
              </h3>
              <ul className="space-y-2">
                {doList.map((item, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-slate-300">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
            <div className="glass-panel rounded-2xl p-6 border border-red-500/20 space-y-4">
              <h3 className="font-bold text-red-400 flex items-center gap-2">
                <AlertTriangle className="w-5 h-5" /> Avoid This
              </h3>
              <ul className="space-y-2">
                {dontList.map((item, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-slate-300">
                    <div className="w-4 h-4 rounded-full border border-red-500/50 flex items-center justify-center shrink-0 mt-0.5">
                      <div className="w-1.5 h-1.5 rounded-full bg-red-500" />
                    </div>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </FadeIn>

        {/* Understanding the Proctor */}
        <FadeIn delay={0.35}>
          <div className="glass-panel rounded-3xl p-8 border border-violet-500/20 bg-violet-500/5 space-y-5">
            <h2 className="text-xl font-bold flex items-center gap-3">
              <Eye className="w-5 h-5 text-violet-400" /> Understanding The Proctoring System
            </h2>
            <p className="text-slate-400 text-sm leading-relaxed">
              The interview room uses an AI proctoring system powered by face-api.js. It runs entirely in your browser — no video is recorded or sent anywhere.
              It simply monitors whether you're looking at the screen and whether more than one person is present.
            </p>
            <div className="grid md:grid-cols-3 gap-4">
              {[
                { label: "🟢 Green dots on eyes", desc: "You are looking at the screen. No violation.", color: "border-emerald-500/30" },
                { label: "🔴 Red dots on eyes", desc: "Looking away detected. A warning banner will appear.", color: "border-red-500/30" },
                { label: "👁️ 'Proctored' badge", desc: "System is active and monitoring. Normal state.", color: "border-slate-600/50" },
              ].map((item, i) => (
                <div key={i} className={`bg-slate-800/40 rounded-xl p-4 border ${item.color}`}>
                  <div className="font-semibold text-sm mb-1 text-slate-200">{item.label}</div>
                  <div className="text-xs text-slate-400">{item.desc}</div>
                </div>
              ))}
            </div>
          </div>
        </FadeIn>

        {/* FAQ */}
        <FadeIn delay={0.4}>
          <div className="space-y-4">
            <h2 className="text-2xl font-bold flex items-center gap-3">
              <HelpCircle className="w-6 h-6 text-emerald-400" /> Frequently Asked Questions
            </h2>
            <div className="space-y-3">
              {faqs.map((faq, i) => (
                <div key={i} className="glass-panel rounded-2xl p-5 border border-slate-700/50">
                  <div className="font-semibold text-sm mb-2 text-slate-200">{faq.q}</div>
                  <div className="text-slate-400 text-sm leading-relaxed">{faq.a}</div>
                </div>
              ))}
            </div>
          </div>
        </FadeIn>

        {/* CTA */}
        <FadeIn delay={0.45}>
          <div className="glass-panel rounded-3xl p-8 text-center space-y-4 border border-emerald-500/20 bg-emerald-500/5">
            <h2 className="text-2xl font-bold">Ready? You've Got This! 🎯</h2>
            <p className="text-slate-400">Take a deep breath, make sure Chrome is open, mic and camera are ready — then click your interview link.</p>
            <button
              onClick={() => router.push("/apply/demo-job-123")}
              className="bg-emerald-600 hover:bg-emerald-500 text-white px-8 py-3 rounded-xl font-semibold inline-flex items-center gap-2 transition-all shadow-[0_0_20px_rgba(16,185,129,0.3)]"
            >
              Try the Demo Interview <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </FadeIn>

      </div>
    </main>
  );
}
