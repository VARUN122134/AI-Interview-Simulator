"use client";

import { useState, useEffect } from "react";
import { Settings, Copy, Link as LinkIcon, Target, ListChecks, Sparkles, Loader2, CheckCircle2, Clock, Briefcase, Plus, ArrowRight, Users, Trophy, ThumbsUp, ThumbsDown, UserX, BarChart3 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter } from "next/navigation";

type Job = {
  job_id: string;
  role_description: string;
  must_have_skills: string;
  nice_to_have_skills: string;
  created_at?: string;
};

type CandidateReport = {
  session_id: string;
  candidate_name: string;
  job_id: string;
  overall_score: number;
  recommendation: string;
  feedback: string;
  status: string;
};

type ReportStats = {
  total_applied: number;
  total_hired: number;
  total_rejected: number;
  total_exited_early: number;
};

export default function AdminDashboard() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<"jobs" | "candidates">("jobs");

  // Job states
  const [jobDescription, setJobDescription] = useState("");
  const [mustHaveSkills, setMustHaveSkills] = useState("");
  const [niceToHaveSkills, setNiceToHaveSkills] = useState("");
  const [generatedLink, setGeneratedLink] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [toast, setToast] = useState({ msg: "", type: "success" });
  const [jobsList, setJobsList] = useState<Job[]>([]);
  const [isLoadingJobs, setIsLoadingJobs] = useState(true);

  // Candidate states
  const [candidates, setCandidates] = useState<CandidateReport[]>([]);
  const [stats, setStats] = useState<ReportStats | null>(null);
  const [isLoadingCandidates, setIsLoadingCandidates] = useState(false);

  const showToast = (msg: string, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast({ msg: "", type: "success" }), 3000);
  };

  const fetchJobs = async () => {
    try {
      const res = await fetch("http://localhost:8000/api/jobs");
      if (res.ok) {
        const data = await res.json();
        const sorted = data
          .filter((j: Job) => j.job_id !== "demo-job-123")
          .sort((a: Job, b: Job) => (b.created_at || "").localeCompare(a.created_at || ""));
        setJobsList(sorted);
      }
    } catch {}
    setIsLoadingJobs(false);
  };

  const fetchCandidates = async () => {
    setIsLoadingCandidates(true);
    try {
      const res = await fetch("http://localhost:8000/api/reports");
      if (res.ok) {
        const data = await res.json();
        setStats(data.stats);
        setCandidates(data.candidates);
      }
    } catch (e) {
      console.error(e);
    }
    setIsLoadingCandidates(false);
  };

  useEffect(() => { 
    if (activeTab === "jobs") {
      fetchJobs(); 
    } else {
      fetchCandidates();
    }
  }, [activeTab]);

  const handleGenerateLink = async () => {
    if (!jobDescription || !mustHaveSkills) return;
    setIsLoading(true);
    try {
      const response = await fetch("http://localhost:8000/api/jobs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          role_description: jobDescription,
          must_have_skills: mustHaveSkills,
          nice_to_have_skills: niceToHaveSkills,
        }),
      });
      const data = await response.json();
      if (data.job_id) {
        const link = `${window.location.origin}/apply/${data.job_id}`;
        setGeneratedLink(link);
        fetchJobs();
        showToast("Candidate link generated successfully!");
      }
    } catch {
      showToast("Failed to connect to backend API. Is the backend running?", "error");
    } finally {
      setIsLoading(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    showToast("Link copied to clipboard!");
  };

  return (
    <div className="min-h-screen p-6 text-slate-200">
      {/* Toast */}
      <AnimatePresence>
        {toast.msg && (
          <motion.div
            initial={{ opacity: 0, y: -40 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -40 }}
            className={`fixed top-6 left-1/2 -translate-x-1/2 z-50 px-6 py-3 rounded-xl shadow-2xl text-sm font-medium flex items-center gap-2 ${
              toast.type === "error"
                ? "bg-slate-800 border border-red-500/50 text-red-300"
                : "bg-slate-800 border border-emerald-500/50 text-emerald-300"
            }`}
          >
            {toast.type === "error" ? "⚠️" : <CheckCircle2 className="w-4 h-4" />}
            {toast.msg}
          </motion.div>
        )}
      </AnimatePresence>

      <div className="max-w-5xl mx-auto space-y-8">
        {/* Header */}
        <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-3">
              <Settings className="w-8 h-8 text-primary" /> Company Control Tower
            </h1>
            <p className="text-slate-400 text-sm mt-1">Manage jobs and review candidate performance</p>
          </div>
          <button
            onClick={() => router.push("/")}
            className="text-sm text-slate-400 hover:text-slate-200 transition-colors px-4 py-2 rounded-lg bg-slate-800/50 border border-slate-700/50 w-fit"
          >
            ← Back to Home
          </button>
        </header>

        {/* Tabs */}
        <div className="flex gap-4 border-b border-slate-700/50 pb-px">
          <button
            onClick={() => setActiveTab("jobs")}
            className={`flex items-center gap-2 px-6 py-3 font-medium text-sm transition-colors relative ${
              activeTab === "jobs" ? "text-primary" : "text-slate-400 hover:text-slate-300"
            }`}
          >
            <Briefcase className="w-4 h-4" />
            Job Vacancies
            {activeTab === "jobs" && (
              <motion.div layoutId="tab-indicator" className="absolute bottom-0 left-0 w-full h-0.5 bg-primary rounded-t-full" />
            )}
          </button>
          <button
            onClick={() => setActiveTab("candidates")}
            className={`flex items-center gap-2 px-6 py-3 font-medium text-sm transition-colors relative ${
              activeTab === "candidates" ? "text-primary" : "text-slate-400 hover:text-slate-300"
            }`}
          >
            <Users className="w-4 h-4" />
            Candidate Dashboard
            {activeTab === "candidates" && (
              <motion.div layoutId="tab-indicator" className="absolute bottom-0 left-0 w-full h-0.5 bg-primary rounded-t-full" />
            )}
          </button>
        </div>

        {/* --- JOBS TAB --- */}
        {activeTab === "jobs" && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-8">
            {/* Create Job Card */}
            <div className="glass-panel p-8 rounded-3xl space-y-7">
              <div className="flex items-center gap-3">
                <Plus className="w-5 h-5 text-primary" />
                <h2 className="text-xl font-semibold">Create New Job Vacancy</h2>
              </div>

              <div className="space-y-5">
                {/* Role Description */}
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-300 flex items-center gap-2">
                    <Target className="w-4 h-4 text-primary" /> Base Role Description & Objectives
                  </label>
                  <textarea
                    value={jobDescription}
                    onChange={(e) => setJobDescription(e.target.value)}
                    placeholder="E.g., Senior Full Stack Engineer building high-throughput distributed systems..."
                    className="w-full bg-slate-900/50 border border-slate-700/50 rounded-xl p-4 text-slate-200 focus:outline-none focus:ring-2 focus:ring-primary/50 min-h-[120px] placeholder:text-slate-600 resize-none"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {/* Must Have */}
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-300 flex items-center gap-2">
                      <ListChecks className="w-4 h-4 text-red-400" /> Critical Must-Have Skills
                    </label>
                    <textarea
                      value={mustHaveSkills}
                      onChange={(e) => setMustHaveSkills(e.target.value)}
                      placeholder="React, Python, System Design, AWS..."
                      className="w-full bg-slate-900/50 border border-slate-700/50 rounded-xl p-4 text-slate-200 focus:outline-none focus:ring-2 focus:ring-red-500/40 min-h-[100px] placeholder:text-slate-600 resize-none"
                    />
                  </div>

                  {/* Nice to Have */}
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-300 flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-emerald-400" /> Nice-To-Have Skills
                    </label>
                    <textarea
                      value={niceToHaveSkills}
                      onChange={(e) => setNiceToHaveSkills(e.target.value)}
                      placeholder="Docker, GraphQL, Kubernetes..."
                      className="w-full bg-slate-900/50 border border-slate-700/50 rounded-xl p-4 text-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/40 min-h-[100px] placeholder:text-slate-600 resize-none"
                    />
                  </div>
                </div>

                <button
                  onClick={handleGenerateLink}
                  disabled={!jobDescription || !mustHaveSkills || isLoading}
                  className="w-full bg-primary hover:bg-blue-500 font-semibold py-4 rounded-xl flex items-center justify-center gap-2 transition-all shadow-[0_0_20px_rgba(59,130,246,0.25)] disabled:opacity-40 disabled:shadow-none"
                >
                  {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <LinkIcon className="w-5 h-5" />}
                  {isLoading ? "Creating Pipeline..." : "Generate Candidate Access URL"}
                </button>

                <AnimatePresence>
                  {generatedLink && (
                    <motion.div
                      initial={{ opacity: 0, y: -8 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="bg-emerald-500/10 border border-emerald-500/40 p-5 rounded-2xl flex flex-col sm:flex-row justify-between items-center gap-4"
                    >
                      <p className="text-emerald-400 font-mono text-sm break-all">{generatedLink}</p>
                      <button
                        onClick={() => copyToClipboard(generatedLink)}
                        className="bg-emerald-500 hover:bg-emerald-400 text-white px-5 py-2 rounded-lg font-medium flex items-center gap-2 shrink-0"
                      >
                        <Copy className="w-4 h-4" /> Copy
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            {/* Jobs List */}
            <div className="glass-panel p-8 rounded-3xl space-y-5">
              <div className="flex items-center gap-3">
                <Briefcase className="w-5 h-5 text-primary" />
                <h2 className="text-xl font-semibold">Active Job Postings</h2>
                <span className="ml-auto text-sm text-slate-500">{jobsList.length} posting{jobsList.length !== 1 ? "s" : ""}</span>
              </div>

              {isLoadingJobs ? (
                <div className="flex items-center gap-3 text-slate-500 py-4">
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>Loading job postings...</span>
                </div>
              ) : jobsList.length === 0 ? (
                <p className="text-slate-500 text-sm py-4">No job postings yet. Create one above to get started.</p>
              ) : (
                <div className="space-y-3">
                  {jobsList.map((job) => (
                    <div key={job.job_id} className="bg-slate-800/50 border border-slate-700/50 rounded-2xl p-5 flex items-center gap-4 group">
                      <div className="flex-1 min-w-0">
                        <div className="font-medium text-slate-200 truncate">{job.role_description}</div>
                        <div className="text-xs text-slate-500 mt-0.5 flex items-center gap-3">
                          <span className="flex items-center gap-1">
                            <ListChecks className="w-3 h-3" /> {job.must_have_skills.split(",").length} skills
                          </span>
                          {job.created_at && (
                            <span className="flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              {new Date(job.created_at).toLocaleDateString()}
                            </span>
                          )}
                          <code className="bg-slate-700 px-1.5 py-0.5 rounded text-slate-400">{job.job_id}</code>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          onClick={() => copyToClipboard(`${window.location.origin}/apply/${job.job_id}`)}
                          title="Copy candidate link"
                          className="p-2 rounded-lg bg-slate-700/50 hover:bg-slate-700 transition-colors text-slate-400 hover:text-slate-200"
                        >
                          <Copy className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => router.push(`/apply/${job.job_id}`)}
                          title="Preview candidate view"
                          className="p-2 rounded-lg bg-slate-700/50 hover:bg-primary/20 hover:text-primary transition-colors text-slate-400"
                        >
                          <ArrowRight className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        )}

        {/* --- CANDIDATES TAB --- */}
        {activeTab === "candidates" && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-8">
            {/* Stats KPIs */}
            {stats && (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="glass-panel p-5 rounded-2xl border border-slate-700/50 text-center">
                  <div className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-indigo-400">{stats.total_applied}</div>
                  <div className="text-xs uppercase font-semibold text-slate-400 mt-1 flex items-center justify-center gap-1.5">
                    <Users className="w-3 h-3" /> Total Applied
                  </div>
                </div>
                <div className="glass-panel p-5 rounded-2xl border border-emerald-500/20 text-center bg-emerald-500/5">
                  <div className="text-3xl font-bold text-emerald-400">{stats.total_hired}</div>
                  <div className="text-xs uppercase font-semibold text-emerald-400/80 mt-1 flex items-center justify-center gap-1.5">
                    <ThumbsUp className="w-3 h-3" /> Recommended
                  </div>
                </div>
                <div className="glass-panel p-5 rounded-2xl border border-red-500/20 text-center bg-red-500/5">
                  <div className="text-3xl font-bold text-red-400">{stats.total_rejected}</div>
                  <div className="text-xs uppercase font-semibold text-red-400/80 mt-1 flex items-center justify-center gap-1.5">
                    <ThumbsDown className="w-3 h-3" /> Rejected
                  </div>
                </div>
                <div className="glass-panel p-5 rounded-2xl border border-orange-500/20 text-center bg-orange-500/5">
                  <div className="text-3xl font-bold text-orange-400">{stats.total_exited_early}</div>
                  <div className="text-xs uppercase font-semibold text-orange-400/80 mt-1 flex items-center justify-center gap-1.5">
                    <UserX className="w-3 h-3" /> Exited Early
                  </div>
                </div>
              </div>
            )}

            {/* Candidates List */}
            <div className="glass-panel p-8 rounded-3xl space-y-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <BarChart3 className="w-5 h-5 text-primary" />
                  <h2 className="text-xl font-semibold">Final Candidate Reports</h2>
                </div>
                <button onClick={fetchCandidates} className="text-sm flex items-center gap-2 text-slate-400 hover:text-slate-200">
                  <Loader2 className={`w-4 h-4 ${isLoadingCandidates ? "animate-spin" : ""}`} /> Refresh
                </button>
              </div>

              {isLoadingCandidates && candidates.length === 0 ? (
                <div className="flex items-center justify-center py-12 text-slate-500">
                  <Loader2 className="w-6 h-6 animate-spin mr-3" /> Fetching latest reports...
                </div>
              ) : candidates.length === 0 ? (
                <div className="text-center py-12 border-2 border-dashed border-slate-700/50 rounded-2xl">
                  <p className="text-slate-500">No candidates have completed the interview yet.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {candidates.map((c, i) => (
                    <div key={i} className="bg-slate-800/40 border border-slate-700/50 rounded-2xl p-6 flex flex-col gap-4">
                      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-700/50 pb-4">
                        <div>
                          <h3 className="text-lg font-bold text-slate-200 flex items-center gap-2">
                            {c.candidate_name || "Unknown Candidate"}
                            {c.status === "Exited Early" && (
                              <span className="bg-orange-500/20 text-orange-400 text-[10px] uppercase font-bold px-2 py-0.5 rounded-full border border-orange-500/30">Exited Early</span>
                            )}
                          </h3>
                          <div className="text-sm text-slate-500 font-mono mt-1">Job ID: {c.job_id} • Session: {c.session_id?.substring(0, 8)}...</div>
                        </div>
                        <div className="flex items-center gap-4">
                          <div className="text-center shrink-0">
                            <div className="text-2xl font-bold font-mono text-white">{c.overall_score || 0}<span className="text-sm text-slate-500">/100</span></div>
                            <div className="text-[10px] uppercase tracking-wider text-slate-400 font-medium">AI Score</div>
                          </div>
                          <div className={`px-4 py-2 rounded-xl text-sm font-bold border ${
                            c.recommendation === "Hire" ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/30" :
                            c.recommendation === "Reject" ? "bg-red-500/10 text-red-400 border-red-500/30" :
                            "bg-yellow-500/10 text-yellow-400 border-yellow-500/30"
                          }`}>
                            {c.recommendation || "Pending"}
                          </div>
                        </div>
                      </div>
                      <div>
                        <div className="text-xs uppercase tracking-wider text-slate-500 font-bold mb-2 flex items-center gap-2">
                          <Trophy className="w-3.5 h-3.5" /> AI Feedback & Reasoning
                        </div>
                        <p className="text-slate-300 text-sm leading-relaxed bg-slate-900/50 p-4 rounded-xl border border-slate-800">
                          {c.feedback || "No feedback generated."}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
