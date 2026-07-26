"use client";

import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import {
  Settings, Link, Users, BarChart3, CheckCircle2, ArrowRight,
  ArrowLeft, Sparkles, Target, ListChecks, Copy, Shield, Clock,
  FileText, AlertTriangle, HelpCircle, Star, Zap
} from "lucide-react";

const steps = [
  {
    step: "01",
    icon: Settings,
    title: "Enter the Company Control Tower",
    color: "text-primary",
    bg: "bg-primary/10",
    border: "border-primary/30",
    description: "Navigate to the Admin Dashboard from the landing page. This is your central hub for managing all job vacancies and interview pipelines.",
    details: [
      "Click 'Enter Dashboard' on the landing page",
      "The dashboard shows all active job postings",
      "Each posting tracks its unique candidate link",
    ],
  },
  {
    step: "02",
    icon: Target,
    title: "Define Your Job Vacancy",
    color: "text-blue-400",
    bg: "bg-blue-500/10",
    border: "border-blue-500/30",
    description: "Fill in the three fields that define the AI's behavior. The AI Interviewer will use these fields exclusively to craft tailored technical questions.",
    details: [
      "Role Description: Describe the position, responsibilities, and expectations in 2–5 sentences",
      "Must-Have Skills: Comma-separated non-negotiable skills (e.g., React, Python, AWS)",
      "Nice-To-Have Skills: Bonus skills the AI will probe gently if the candidate mentions them",
    ],
  },
  {
    step: "03",
    icon: Link,
    title: "Generate & Share the Candidate Link",
    color: "text-emerald-400",
    bg: "bg-emerald-500/10",
    border: "border-emerald-500/30",
    description: "Click 'Generate Candidate Access URL' to receive a unique link. This link is persistent — it works even after you restart the server.",
    details: [
      "Click 'Copy' and paste the link into an email or WhatsApp",
      "Each link is tied specifically to your job vacancy configuration",
      "Candidates can access it from any device with Google Chrome",
    ],
  },
  {
    step: "04",
    icon: Users,
    title: "Monitor Active Postings",
    color: "text-indigo-400",
    bg: "bg-indigo-500/10",
    border: "border-indigo-500/30",
    description: "The 'Active Job Postings' section at the bottom of the Admin page shows all created vacancies with quick-access copy and preview buttons.",
    details: [
      "Click the copy icon to re-copy the candidate link anytime",
      "Click the arrow icon to preview the candidate-facing application page",
      "Postings are saved permanently in jobs_db.json",
    ],
  },
  {
    step: "05",
    icon: BarChart3,
    title: "Review AI Evaluation Reports",
    color: "text-violet-400",
    bg: "bg-violet-500/10",
    border: "border-violet-500/30",
    description: "After each candidate completes the interview, Gemini generates a full scoring report. The proctoring system also flags any integrity violations.",
    details: [
      "Overall Score (0–100), broken into Technical, Communication, Cultural Fit",
      "AI provides 2–3 sentence written feedback on the candidate's performance",
      "Final recommendation: Hire / Consider / Reject",
      "Proctoring report shows how many times the candidate looked away or left the frame",
    ],
  },
];

const faqs = [
  {
    q: "Can candidates attend the interview on mobile?",
    a: "The interview room works best on desktop Google Chrome. Mobile browsers have limited SpeechRecognition API support, so voice input may not work on Android/iOS.",
  },
  {
    q: "What happens if the server restarts?",
    a: "Job postings are saved to jobs_db.json and survive restarts. However, active interview sessions are in-memory and will be lost if the backend restarts mid-interview.",
  },
  {
    q: "How does the AI decide what questions to ask?",
    a: "Gemini 1.5 Pro reads your Role Description and Must-Have Skills, then cross-references the candidate's uploaded resume. It asks 3 tailored technical + 2 behavioral questions.",
  },
  {
    q: "Is the proctoring report stored somewhere?",
    a: "Currently the proctoring report is generated client-side and shown on the completion screen. It is not stored on any server — the candidate can see their own flags.",
  },
  {
    q: "How do I get my Gemini API key?",
    a: "Go to https://aistudio.google.com/app/apikey — it's free with a generous daily quota. Add it to backend/.env as GEMINI_API_KEY.",
  },
];

const FadeIn = ({ children, delay = 0 }: { children: React.ReactNode; delay?: number }) => (
  <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay, duration: 0.5 }}>
    {children}
  </motion.div>
);

export default function CompanyGuideInner() {
  const router = useRouter();

  return (
    <main className="min-h-screen p-6 md:p-12">
      {/* Bg glow */}
      <div className="fixed top-0 left-0 w-full h-full -z-10 overflow-hidden">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-primary/10 rounded-full blur-[120px]" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-indigo-500/10 rounded-full blur-[120px]" />
      </div>

      <div className="max-w-4xl mx-auto space-y-16">

        {/* Header */}
        <FadeIn>
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-4">
              <button onClick={() => router.push("/")} className="flex items-center gap-2 text-slate-400 hover:text-slate-200 transition-colors text-sm">
                <ArrowLeft className="w-4 h-4" /> Back to Home
              </button>
              <div className="flex items-center gap-3">
                <div className="w-14 h-14 rounded-2xl bg-primary/20 border border-primary/30 flex items-center justify-center">
                  <Settings className="w-7 h-7 text-primary" />
                </div>
                <div>
                  <div className="text-xs font-semibold text-primary uppercase tracking-widest mb-1">Company Guide</div>
                  <h1 className="text-4xl font-bold tracking-tight">Control Tower Manual</h1>
                </div>
              </div>
              <p className="text-slate-400 text-lg max-w-2xl leading-relaxed">
                Everything you need to set up an AI-powered interview pipeline, generate candidate links, and interpret the evaluation reports in under 5 minutes.
              </p>
            </div>
          </div>
        </FadeIn>

        {/* Quick Stats */}
        <FadeIn delay={0.1}>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { icon: Zap, label: "Setup Time", value: "< 5 min", color: "text-yellow-400" },
              { icon: Clock, label: "Per Interview", value: "~15 min", color: "text-blue-400" },
              { icon: Shield, label: "AI Proctored", value: "Yes", color: "text-emerald-400" },
              { icon: Star, label: "API Cost", value: "~Free", color: "text-violet-400" },
            ].map((item) => (
              <div key={item.label} className="glass-panel rounded-2xl p-4 text-center border border-slate-700/50">
                <item.icon className={`w-6 h-6 ${item.color} mx-auto mb-2`} />
                <div className="text-xl font-bold">{item.value}</div>
                <div className="text-xs text-slate-400 mt-0.5">{item.label}</div>
              </div>
            ))}
          </div>
        </FadeIn>

        {/* Step by Step */}
        <FadeIn delay={0.15}>
          <div className="space-y-6">
            <h2 className="text-2xl font-bold flex items-center gap-3">
              <ListChecks className="w-6 h-6 text-primary" /> Step-by-Step Workflow
            </h2>
            <div className="space-y-4">
              {steps.map((s, i) => (
                <motion.div
                  key={s.step}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.2 + i * 0.08 }}
                  className={`glass-panel rounded-2xl p-6 border ${s.border} relative overflow-hidden`}
                >
                  <div className={`absolute top-0 right-0 text-8xl font-black ${s.color} opacity-5 pointer-events-none select-none leading-none`}>
                    {s.step}
                  </div>
                  <div className="flex items-start gap-4">
                    <div className={`${s.bg} border ${s.border} rounded-xl p-2.5 shrink-0`}>
                      <s.icon className={`w-5 h-5 ${s.color}`} />
                    </div>
                    <div className="flex-1 min-w-0">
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
          </div>
        </FadeIn>

        {/* Tips */}
        <FadeIn delay={0.3}>
          <div className="glass-panel rounded-3xl p-8 border border-yellow-500/20 bg-yellow-500/5 space-y-4">
            <h2 className="text-xl font-bold flex items-center gap-3">
              <Sparkles className="w-5 h-5 text-yellow-400" /> Pro Tips for Better Interviews
            </h2>
            <div className="grid md:grid-cols-2 gap-4">
              {[
                { tip: "Be specific with Must-Have Skills", detail: "Instead of 'React', write 'React 18 with Hooks, Context, and performance optimization experience'." },
                { tip: "Use real job descriptions", detail: "Paste your actual JD into the Role Description field. The more context, the better the questions." },
                { tip: "Test with the Demo link first", detail: "Use the 'Candidate Demo' button on the landing page to experience the process from the candidate's perspective before sending real links." },
                { tip: "Instruct candidates to use Chrome", detail: "The microphone voice recognition only works in Google Chrome. Add this note to your email when sharing the link." },
              ].map((item, i) => (
                <div key={i} className="bg-slate-800/40 rounded-xl p-4 border border-slate-700/30">
                  <div className="font-semibold text-yellow-300 text-sm mb-1">{item.tip}</div>
                  <div className="text-slate-400 text-xs leading-relaxed">{item.detail}</div>
                </div>
              ))}
            </div>
          </div>
        </FadeIn>

        {/* FAQ */}
        <FadeIn delay={0.35}>
          <div className="space-y-4">
            <h2 className="text-2xl font-bold flex items-center gap-3">
              <HelpCircle className="w-6 h-6 text-primary" /> Frequently Asked Questions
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
        <FadeIn delay={0.4}>
          <div className="glass-panel rounded-3xl p-8 text-center space-y-4 border border-primary/20 bg-primary/5">
            <h2 className="text-2xl font-bold">Ready to Interview?</h2>
            <p className="text-slate-400">Create your first job vacancy and send the link to candidates in under 2 minutes.</p>
            <button
              onClick={() => router.push("/admin")}
              className="bg-primary hover:bg-blue-500 text-white px-8 py-3 rounded-xl font-semibold inline-flex items-center gap-2 transition-all shadow-[0_0_20px_rgba(59,130,246,0.3)]"
            >
              Go to Control Tower <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </FadeIn>

      </div>
    </main>
  );
}
