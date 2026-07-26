"use client";

import { Building2, UserCircle2, ArrowRight, BookOpen, ShieldCheck } from "lucide-react";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";

export default function LandingSplash() {
  const router = useRouter();

  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-6 relative">
      {/* Background glows */}
      <div className="absolute top-0 w-full h-full overflow-hidden -z-10">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/20 rounded-full blur-[100px]" />
        <div className="absolute bottom-1/4 right-1/4 w-[30rem] h-[30rem] bg-indigo-500/20 rounded-full blur-[120px]" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-panel w-full max-w-4xl rounded-3xl p-10 md:p-14 space-y-10"
      >
        {/* Hero */}
        <div className="text-center space-y-4">
          <div className="inline-flex items-center gap-2 bg-primary/10 border border-primary/20 text-primary text-xs font-semibold px-4 py-1.5 rounded-full mb-2">
            <ShieldCheck className="w-3.5 h-3.5" /> AI-Powered · AI-Proctored · 100% Free to Run
          </div>
          <h1 className="text-5xl md:text-6xl font-black tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-blue-400 via-indigo-400 to-violet-400">
            AI Recruiting<br />Infrastructure
          </h1>
          <p className="text-lg text-slate-400 max-w-2xl mx-auto leading-relaxed">
            Scale your technical screening instantly. Define precise job rubrics and let the AI conduct hyper-realistic video interviews — with live eye tracking and automatic scoring.
          </p>
        </div>

        {/* Role Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Admin */}
          <div
            onClick={() => router.push("/admin")}
            className="glass-panel p-8 rounded-2xl border border-slate-700 hover:border-primary/50 cursor-pointer transition-all hover:scale-[1.02] group text-left relative overflow-hidden"
          >
            <div className="absolute inset-0 bg-primary/5 opacity-0 group-hover:opacity-100 transition-opacity" />
            <Building2 className="w-10 h-10 text-primary mb-5" />
            <h2 className="text-2xl font-bold mb-1">Company Admin</h2>
            <p className="text-slate-400 text-sm mb-6 leading-relaxed">Create Job Vacancies, set evaluation metrics, and generate Candidate Access Links instantly.</p>
            <div className="flex items-center gap-2 text-primary font-medium text-sm group-hover:translate-x-2 transition-transform">
              Enter Control Tower <ArrowRight className="w-4 h-4" />
            </div>
          </div>

          {/* Candidate */}
          <div
            onClick={() => router.push("/apply/demo-job-123")}
            className="glass-panel p-8 rounded-2xl border border-slate-700 hover:border-emerald-500/50 cursor-pointer transition-all hover:scale-[1.02] group text-left relative overflow-hidden"
          >
            <div className="absolute inset-0 bg-emerald-500/5 opacity-0 group-hover:opacity-100 transition-opacity" />
            <UserCircle2 className="w-10 h-10 text-emerald-400 mb-5" />
            <h2 className="text-2xl font-bold mb-1">Candidate Demo</h2>
            <p className="text-slate-400 text-sm mb-6 leading-relaxed">Experience the full interview from a candidate's perspective — upload a resume and get AI-interviewed live.</p>
            <div className="flex items-center gap-2 text-emerald-400 font-medium text-sm group-hover:translate-x-2 transition-transform">
              Join Demo Interview <ArrowRight className="w-4 h-4" />
            </div>
          </div>
        </div>

        {/* User Guides */}
        <div className="border-t border-slate-700/50 pt-8">
          <p className="text-center text-xs text-slate-500 uppercase tracking-widest mb-5">User Guides</p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <button
              onClick={() => router.push("/guide/company")}
              className="flex items-center gap-3 p-4 rounded-xl bg-slate-800/50 border border-slate-700/50 hover:border-primary/40 hover:bg-primary/5 transition-all group text-left"
            >
              <div className="w-10 h-10 rounded-lg bg-primary/20 border border-primary/30 flex items-center justify-center shrink-0">
                <BookOpen className="w-5 h-5 text-primary" />
              </div>
              <div>
                <div className="font-semibold text-sm">Company Guide</div>
                <div className="text-xs text-slate-400">Setup, job creation & reading reports</div>
              </div>
              <ArrowRight className="w-4 h-4 text-slate-600 group-hover:text-primary ml-auto transition-colors" />
            </button>

            <button
              onClick={() => router.push("/guide/candidate")}
              className="flex items-center gap-3 p-4 rounded-xl bg-slate-800/50 border border-slate-700/50 hover:border-emerald-500/40 hover:bg-emerald-500/5 transition-all group text-left"
            >
              <div className="w-10 h-10 rounded-lg bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center shrink-0">
                <BookOpen className="w-5 h-5 text-emerald-400" />
              </div>
              <div>
                <div className="font-semibold text-sm">Candidate Guide</div>
                <div className="text-xs text-slate-400">How to prepare & ace the AI interview</div>
              </div>
              <ArrowRight className="w-4 h-4 text-slate-600 group-hover:text-emerald-400 ml-auto transition-colors" />
            </button>
          </div>
        </div>

        {/* Footer badges */}
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          {["Gemini 1.5 Pro", "Edge-TTS Voice", "Face Tracking", "Resume Parsing", "Auto Scoring"].map((badge) => (
            <span key={badge} className="text-xs px-3 py-1 bg-slate-800/80 border border-slate-700/50 rounded-full text-slate-400">
              {badge}
            </span>
          ))}
        </div>
      </motion.div>
    </main>
  );
}
