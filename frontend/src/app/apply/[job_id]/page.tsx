"use client";

import { useState, useEffect, use } from "react";
import { Upload, Video, Target, CheckCircle2, Loader2, AlertCircle, User } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter } from "next/navigation";

type JobDetails = {
  job_id: string;
  role_description: string;
  must_have_skills: string;
  nice_to_have_skills: string;
};

const STEPS = [
  { label: "Parsing PDF Metadata" },
  { label: "Calibrating AI Context" },
  { label: "Entering Interview Room" },
];

export default function ApplyPage({ params }: { params: Promise<{ job_id: string }> }) {
  const resolvedParams = use(params);
  const job_id = resolvedParams.job_id;
  const router = useRouter();

  const [file, setFile] = useState<File | null>(null);
  const [candidateName, setCandidateName] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [currentStep, setCurrentStep] = useState(-1);
  const [jobDetails, setJobDetails] = useState<JobDetails | null>(null);
  const [jobError, setJobError] = useState("");
  const [toast, setToast] = useState("");

  useEffect(() => {
    async function fetchJob() {
      try {
        const res = await fetch(`http://localhost:8000/api/jobs/${job_id}`);
        if (!res.ok) {
          const err = await res.json();
          throw new Error(err.detail || "Job not found");
        }
        const data = await res.json();
        setJobDetails(data);
      } catch (e: any) {
        setJobError(e.message);
      }
    }
    fetchJob();
  }, [job_id]);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3500);
  };

  const handleBeginInterview = async () => {
    if (!file || !jobDetails) return;
    if (!candidateName.trim()) {
      showToast("Please enter your full name before proceeding.");
      return;
    }
    setIsProcessing(true);

    try {
      // Step 1: Parse Resume
      setCurrentStep(0);
      const formData = new FormData();
      formData.append("file", file);
      const parseRes = await fetch("http://localhost:8000/api/parse_resume", {
        method: "POST",
        body: formData,
      });
      const parseData = await parseRes.json();
      if (!parseRes.ok) throw new Error(parseData.detail || "Resume parsing failed.");

      // Step 2: Initialize AI Session
      setCurrentStep(1);
      const startRes = await fetch("http://localhost:8000/api/interview/start", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          candidate_id: parseData.candidate_id,
          job_id: job_id,
          candidate_name: candidateName.trim(),
          job_description: `ROLE: ${jobDetails.role_description}\nMUST HAVE: ${jobDetails.must_have_skills}\nNICE TO HAVE: ${jobDetails.nice_to_have_skills}`,
        }),
      });
      const startData = await startRes.json();
      if (!startRes.ok) throw new Error(startData.detail || "Session initialization failed.");

      // Step 3: Redirect
      setCurrentStep(2);
      router.push(`/interview/${startData.session_id}?greeting=${encodeURIComponent(startData.ai_greeting)}`);
    } catch (err: any) {
      console.error(err);
      showToast(`Error: ${err.message}`);
      setIsProcessing(false);
      setCurrentStep(-1);
    }
  };

  if (jobError) {
    return (
      <main className="min-h-screen flex items-center justify-center p-6 text-center">
        <div className="glass-panel p-12 rounded-3xl space-y-4 max-w-lg">
          <AlertCircle className="w-16 h-16 text-red-500 mx-auto" />
          <h1 className="text-2xl font-bold">Invalid Interview Link</h1>
          <p className="text-slate-400">{jobError}</p>
          <p className="text-slate-500 text-sm">Job ID: <code className="bg-slate-800 px-2 py-1 rounded">{job_id}</code></p>
        </div>
      </main>
    );
  }

  if (!jobDetails) {
    return (
      <main className="min-h-screen flex items-center justify-center p-6">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-12 h-12 text-primary animate-spin" />
          <p className="text-slate-400">Loading interview details...</p>
        </div>
      </main>
    );
  }

  const skills = jobDetails.must_have_skills.split(",").map((s) => s.trim()).filter(Boolean);

  return (
    <main className="min-h-screen flex items-center justify-center p-6 relative">
      {/* Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -40 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -40 }}
            className="fixed top-6 left-1/2 -translate-x-1/2 z-50 bg-slate-800 border border-red-500/50 text-red-300 px-6 py-3 rounded-xl shadow-2xl text-sm font-medium"
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>

      <div className="absolute top-0 w-full h-full overflow-hidden -z-10">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[40rem] h-[40rem] bg-emerald-500/10 rounded-full blur-[120px]" />
      </div>

      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="glass-panel w-full max-w-5xl rounded-3xl overflow-hidden flex flex-col md:flex-row shadow-2xl"
      >
        {/* Left: Job Info */}
        <div className="bg-slate-900/80 p-10 md:w-5/12 border-r border-slate-700/50 flex flex-col justify-between">
          <div>
            <div className="w-12 h-12 bg-emerald-500/20 rounded-xl flex items-center justify-center mb-6 border border-emerald-500/30">
              <Target className="w-6 h-6 text-emerald-400" />
            </div>
            <h1 className="text-3xl font-bold tracking-tight mb-1">Technical Interview</h1>
            <p className="text-emerald-400 text-sm font-medium mb-6">{jobDetails.role_description}</p>

            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-3">Required Competencies</h3>
            <ul className="space-y-2 mb-6">
              {skills.map((skill, i) => (
                <li key={i} className="flex items-center gap-3 text-slate-300">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span className="text-sm">{skill}</span>
                </li>
              ))}
            </ul>

            {jobDetails.nice_to_have_skills && (
              <>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-3">Nice To Have</h3>
                <ul className="space-y-2">
                  {jobDetails.nice_to_have_skills.split(",").map((s, i) => (
                    <li key={i} className="flex items-center gap-3 text-slate-400 text-sm">
                      <span className="w-1.5 h-1.5 rounded-full bg-slate-500 shrink-0" />
                      {s.trim()}
                    </li>
                  ))}
                </ul>
              </>
            )}
          </div>
          <div className="mt-8 bg-blue-500/10 border border-blue-500/20 p-4 rounded-xl text-sm text-blue-300">
            <strong>Note:</strong> This is a fully autonomous AI evaluation. You cannot pause once it begins. Ensure your webcam and microphone are ready.
          </div>
        </div>

        {/* Right: Upload & Start */}
        <div className="p-10 md:w-7/12 flex flex-col justify-center space-y-7">
          <div className="text-center space-y-2">
            <h2 className="text-2xl font-bold">Candidate Submission Gateway</h2>
            <p className="text-slate-400 text-sm">Attach your resume. The AI will tailor its questions based on your background.</p>
          </div>

          {/* Name Input */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-300 flex items-center gap-2">
              <User className="w-4 h-4 text-primary" /> Your Full Name
            </label>
            <input
              type="text"
              value={candidateName}
              onChange={(e) => setCandidateName(e.target.value)}
              placeholder="e.g., Jane Doe"
              className="w-full bg-slate-900/50 border border-slate-700/50 rounded-xl px-4 py-3 text-slate-200 focus:outline-none focus:ring-2 focus:ring-primary/50 placeholder:text-slate-500"
              disabled={isProcessing}
            />
          </div>

          {/* File Upload */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-300 flex items-center gap-2">
              <Upload className="w-4 h-4 text-emerald-500" /> Attach PDF Resume
            </label>
            <div className="border-2 border-dashed border-slate-700/50 rounded-2xl p-8 hover:bg-slate-800/50 transition-colors text-center cursor-pointer relative group">
              <input
                type="file"
                accept=".pdf"
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                onChange={(e) => setFile(e.target.files?.[0] || null)}
                disabled={isProcessing}
              />
              {file ? (
                <div className="text-emerald-400 font-semibold flex flex-col items-center gap-2">
                  <div className="w-10 h-10 bg-emerald-500/20 rounded-full flex items-center justify-center">
                    <CheckCircle2 className="w-5 h-5" />
                  </div>
                  <span className="text-sm">{file.name} successfully attached</span>
                </div>
              ) : (
                <div className="text-slate-400 group-hover:text-slate-300 transition-colors">
                  <Upload className="w-7 h-7 mx-auto mb-2 opacity-50" />
                  <p className="text-sm">Drag & Drop a PDF, or click to browse</p>
                </div>
              )}
            </div>
          </div>

          {/* Progress Steps */}
          <AnimatePresence>
            {isProcessing && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-2">
                {STEPS.map((step, i) => (
                  <div key={i} className={`flex items-center gap-3 text-sm py-2 px-3 rounded-lg transition-all ${
                    i === currentStep ? "bg-primary/20 text-primary border border-primary/30" :
                    i < currentStep ? "text-emerald-400" : "text-slate-600"
                  }`}>
                    {i < currentStep ? <CheckCircle2 className="w-4 h-4 shrink-0" /> :
                     i === currentStep ? <Loader2 className="w-4 h-4 animate-spin shrink-0" /> :
                     <div className="w-4 h-4 rounded-full border border-slate-700 shrink-0" />}
                    {step.label}
                  </div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>

          {/* CTA Button */}
          <button
            onClick={handleBeginInterview}
            disabled={!file || isProcessing}
            className="w-full bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl p-5 font-semibold flex items-center justify-center gap-3 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-[0_0_30px_rgba(16,185,129,0.25)] text-lg"
          >
            {isProcessing ? "Initializing..." : "Access WebRTC Ready Room"}
            {!isProcessing && <Video className="w-5 h-5" />}
            {isProcessing && <Loader2 className="w-5 h-5 animate-spin" />}
          </button>
        </div>
      </motion.div>
    </main>
  );
}
