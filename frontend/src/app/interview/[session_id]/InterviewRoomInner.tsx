"use client";

import { useEffect, useRef, useState, use, useCallback } from "react";
import { Mic, MicOff, BrainCircuit, Loader2, Clock, Trophy, ThumbsUp, ThumbsDown, Minus, ShieldAlert, CheckCircle2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useSearchParams } from "next/navigation";
import ProctorMonitor, { Violation } from "./ProctorMonitor";

type Message = {
  role: "ai" | "candidate";
  text: string;
};

type ScoreData = {
  overall_score: number;
  technical_score: number;
  communication_score: number;
  cultural_fit_score: number;
  feedback: string;
  recommendation: string;
};

export default function InterviewRoomInner({ params }: { params: Promise<{ session_id: string }> }) {
  const resolvedParams = use(params);
  const session_id = resolvedParams.session_id;
  const searchParams = useSearchParams();

  const videoRef = useRef<HTMLVideoElement>(null);
  const audioRef = useRef<HTMLAudioElement>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const [messages, setMessages] = useState<Message[]>([]);
  const [isListening, setIsListening] = useState(false);
  const [isAiTalking, setIsAiTalking] = useState(false);
  const [liveSpeech, setLiveSpeech] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [isFinished, setIsFinished] = useState(false);
  const [isLoadingScore, setIsLoadingScore] = useState(false);
  const [scoreData, setScoreData] = useState<ScoreData | null>(null);
  const [elapsed, setElapsed] = useState(0);
  const [speechSupported, setSpeechSupported] = useState(true);

  // Proctoring state
  const [violations, setViolations] = useState<Violation[]>([]);
  const [proctorAlertCount, setProctorAlertCount] = useState(0);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, liveSpeech]);

  useEffect(() => {
    timerRef.current = setInterval(() => setElapsed((e) => e + 1), 1000);
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, []);

  const formatTime = (s: number) =>
    `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

  const speakText = useCallback(async (text: string) => {
    try {
      setIsAiTalking(true);
      const res = await fetch("http://localhost:8000/api/senses/speak", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      });
      if (!res.ok) throw new Error("TTS failed");
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      if (audioRef.current) {
        audioRef.current.src = url;
        audioRef.current.play();
        audioRef.current.onended = () => { setIsAiTalking(false); URL.revokeObjectURL(url); };
      }
    } catch {
      setIsAiTalking(false);
    }
  }, []);

  useEffect(() => {
    navigator.mediaDevices.getUserMedia({ video: true, audio: false })
      .then((stream) => { if (videoRef.current) videoRef.current.srcObject = stream; })
      .catch(() => {});

    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SR) {
      const rec = new SR();
      rec.continuous = true;
      rec.interimResults = true;
      rec.lang = "en-US";
      rec.onresult = (event: any) => {
        let transcript = "";
        for (let i = event.resultIndex; i < event.results.length; i++) {
          transcript += event.results[i][0].transcript;
        }
        setLiveSpeech(transcript);
      };
      rec.onend = () => setIsListening(false);
      recognitionRef.current = rec;
    } else {
      setSpeechSupported(false);
    }

    const greeting = searchParams.get("greeting");
    const initialMsg = greeting || "Hello! I am your AI Interviewer. Please introduce yourself to get started.";
    setMessages([{ role: "ai", text: initialMsg }]);
    speakText(initialMsg);

    return () => {
      recognitionRef.current?.stop();
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [searchParams, speakText]);

  const handleViolation = useCallback((violation: Violation) => {
    setViolations((prev) => [...prev, violation]);
    setProctorAlertCount((c) => c + 1);
  }, []);

  const submitMessage = useCallback(async (text: string) => {
    setMessages((prev) => [...prev, { role: "candidate", text }]);
    setIsProcessing(true);
    try {
      const chatRes = await fetch("http://localhost:8000/api/interview/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ session_id, candidate_message: text }),
      });
      const chatData = await chatRes.json();
      if (!chatRes.ok) throw new Error(chatData.detail || "Chat error");

      setMessages((prev) => [...prev, { role: "ai", text: chatData.ai_response }]);
      await speakText(chatData.ai_response);

      if (chatData.is_finished) {
        setIsFinished(true);
        if (timerRef.current) clearInterval(timerRef.current);
        setIsLoadingScore(true);
        try {
          const scoreRes = await fetch(`http://localhost:8000/api/interview/score/${session_id}`);
          if (scoreRes.ok) setScoreData(await scoreRes.json());
        } catch {} finally {
          setIsLoadingScore(false);
        }
      }
    } catch (e: any) {
      setMessages((prev) => [...prev, { role: "ai", text: `⚠️ ${e.message}` }]);
    } finally {
      setIsProcessing(false);
    }
  }, [session_id, speakText]);

  const handleToggleMic = () => {
    if (!recognitionRef.current) return;
    if (isListening) {
      setIsListening(false);
      recognitionRef.current.stop();
      if (liveSpeech.trim().length > 2) {
        submitMessage(liveSpeech.trim());
      }
      setLiveSpeech("");
    } else {
      setLiveSpeech("");
      setIsListening(true);
      try { recognitionRef.current.start(); } catch {}
    }
  };

  const handleAbort = async () => {
    if (!confirm("Are you sure you want to end the interview early? This will negatively impact your final evaluation.")) return;
    setIsProcessing(true);
    try {
      await fetch("http://localhost:8000/api/interview/abort", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ session_id }),
      });
      setIsFinished(true);
      if (timerRef.current) clearInterval(timerRef.current);
    } catch (e) {
      console.error("Failed to abort", e);
    } finally {
      setIsProcessing(false);
    }
  };

  const RecommendationIcon = scoreData?.recommendation === "Hire" ? ThumbsUp :
    scoreData?.recommendation === "Reject" ? ThumbsDown : Minus;
  const recommendationColor = scoreData?.recommendation === "Hire" ? "text-emerald-400" :
    scoreData?.recommendation === "Reject" ? "text-red-400" : "text-yellow-400";

  // Violation type label map
  const violationLabels: Record<string, string> = {
    NO_FACE: "Face Not Visible",
    MULTIPLE_FACES: "Multiple People Detected",
    LOOKING_AWAY: "Looking Away",
    EYES_CLOSED: "Eyes Closed",
  };
  const violationColors: Record<string, string> = {
    NO_FACE: "text-orange-400",
    MULTIPLE_FACES: "text-red-400",
    LOOKING_AWAY: "text-yellow-400",
    EYES_CLOSED: "text-orange-300",
  };

  // Count by type
  const violationSummary = violations.reduce((acc, v) => {
    acc[v.type] = (acc[v.type] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  if (isFinished) {
    return (
      <main className="min-h-screen flex items-center justify-center p-6 relative overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[30rem] h-[30rem] bg-primary/10 rounded-full blur-[120px] -z-10" />
        <motion.div
           initial={{ opacity: 0, scale: 0.9 }}
           animate={{ opacity: 1, scale: 1 }}
           className="glass-panel w-full max-w-md rounded-3xl p-10 text-center space-y-6"
        >
          <div className="flex flex-col items-center gap-4">
            <div className="w-20 h-20 rounded-full bg-blue-500/20 border border-blue-500/40 flex items-center justify-center mb-2">
              <CheckCircle2 className="w-10 h-10 text-blue-400" />
            </div>
            <h1 className="text-2xl font-bold">Interview Completed</h1>
            <p className="text-slate-400 text-sm">Thank you for your time. Your responses have been saved and sent to the hiring team.</p>
          </div>

          <div className="bg-slate-800/40 border border-slate-700/50 rounded-2xl p-6">
            <p className="text-slate-200 font-medium">Please wait, we will contact you shortly.</p>
          </div>

          <button
            onClick={() => window.location.href = "/"}
            className="w-full bg-primary hover:bg-blue-500 text-white rounded-xl py-4 font-semibold transition-all mt-4"
          >
            Return to Home
          </button>
        </motion.div>
      </main>
    );
  }

  return (
    <main className="min-h-screen p-4 flex flex-col gap-4 max-h-screen overflow-hidden">
      {/* Header */}
      <header className="flex justify-between items-center glass-panel px-5 py-3 rounded-2xl shrink-0">
        <div className="flex items-center gap-2.5">
          <BrainCircuit className="text-primary w-5 h-5" />
          <span className="font-semibold tracking-wide text-sm">AI Interview Room</span>
        </div>
        <div className="flex items-center gap-2 text-xs">
          {/* Proctor alert indicator in header */}
          {proctorAlertCount > 0 && (
            <div className="flex items-center gap-1.5 bg-red-500/20 text-red-400 px-3 py-1.5 rounded-full border border-red-500/30 font-medium animate-pulse">
              <ShieldAlert className="w-3.5 h-3.5" />
              {proctorAlertCount} flag{proctorAlertCount > 1 ? "s" : ""}
            </div>
          )}
          <div className="flex items-center gap-1.5 bg-slate-800/80 px-3 py-1.5 rounded-full text-slate-300">
            <Clock className="w-3.5 h-3.5" />
            {formatTime(elapsed)}
          </div>
          <span className="bg-primary/20 text-primary px-3 py-1.5 rounded-full border border-primary/30 font-mono">
            {session_id.substring(0, 8)}...
          </span>
          <span className="flex items-center gap-1.5 bg-red-500/20 text-red-400 px-3 py-1.5 rounded-full border border-red-500/30 font-medium">
            <span className="w-1.5 h-1.5 rounded-full bg-red-400 animate-pulse" />
            REC
          </span>
        </div>
      </header>

      {/* Split Screen */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-2 gap-4 overflow-hidden">
        {/* Candidate Video with Proctor Overlay */}
        <div className="relative glass-panel rounded-3xl overflow-hidden border border-slate-700/50 bg-black/50">
          <video ref={videoRef} autoPlay playsInline muted className="absolute inset-0 w-full h-full object-cover -scale-x-100 opacity-90" />
          
          {/* AI Proctoring Monitor — overlaid on the video */}
          <ProctorMonitor
            videoRef={videoRef}
            onViolation={handleViolation}
            enabled={!isFinished}
          />

          <div className="absolute bottom-0 left-0 w-full bg-gradient-to-t from-slate-900/90 to-transparent px-5 py-4 flex items-center justify-between z-30">
            <span className="px-3 py-1 bg-black/50 backdrop-blur-md rounded-lg text-sm font-medium border border-white/10">You</span>
            <div className="flex items-center gap-4">
              <button
                onClick={handleToggleMic}
                disabled={isProcessing || isAiTalking || !speechSupported}
                title={!speechSupported ? "Use Google Chrome" : isListening ? "Stop & Submit" : "Click to speak"}
                className={`p-4 rounded-full transition-all shadow-xl ${
                  isListening ? "bg-red-500 hover:bg-red-600 animate-pulse scale-110" : "bg-slate-700/80 hover:bg-slate-600 border border-white/10"
                } disabled:opacity-40 disabled:cursor-not-allowed`}
              >
                {isListening ? <Mic className="w-6 h-6 text-white" /> : <MicOff className="w-6 h-6 text-slate-300" />}
              </button>
              <button
                onClick={handleAbort}
                disabled={isProcessing}
                title="End Interview Early"
                className="px-4 py-2 bg-red-500/20 hover:bg-red-500/40 text-red-300 border border-red-500/30 rounded-xl transition-all font-medium text-sm disabled:opacity-30"
              >
                Exit Early
              </button>
            </div>
          </div>
        </div>

        {/* AI Chat Panel */}
        <div className="glass-panel flex flex-col rounded-3xl p-5 border border-slate-700/50 bg-slate-900/40 overflow-hidden">
          {/* AI Header */}
          <div className="flex items-center justify-between mb-4 pb-4 border-b border-slate-700/50 shrink-0">
            <div className="flex items-center gap-2">
              <span className="font-bold">Gemini AI Interviewer</span>
              <span className="w-2 h-2 rounded-full bg-green-500 shadow-[0_0_8px_#22c55e]" />
            </div>
            <div className={`flex gap-0.5 h-6 items-end ${isAiTalking ? "opacity-100" : "opacity-25"}`}>
              {[...Array(7)].map((_, i) => (
                <motion.div
                  key={i}
                  className="w-1.5 bg-primary rounded-full"
                  animate={isAiTalking ? { height: ["4px", `${6 + Math.random() * 18}px`, "4px"] } : { height: "4px" }}
                  transition={{ duration: 0.45, repeat: Infinity, delay: i * 0.07 }}
                />
              ))}
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto space-y-3 pr-1">
            <AnimatePresence initial={false}>
              {messages.map((msg, i) => (
                <motion.div key={i} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                  className={`flex ${msg.role === "ai" ? "justify-start" : "justify-end"}`}>
                  <div className={`max-w-[88%] rounded-2xl p-4 text-sm leading-relaxed ${
                    msg.role === "ai"
                      ? "bg-primary/10 border border-primary/20 text-slate-200 rounded-tl-sm"
                      : "bg-slate-800 border border-slate-700 text-slate-300 rounded-tr-sm"
                  }`}>
                    {msg.text}
                  </div>
                </motion.div>
              ))}

              {isListening && liveSpeech && (
                <motion.div key="live" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex justify-end">
                  <div className="max-w-[88%] bg-red-500/10 border border-red-500/30 text-red-300 rounded-2xl rounded-tr-sm p-4 text-sm">
                    {liveSpeech}
                    <span className="inline-block w-1 h-3.5 ml-1 bg-red-400 animate-pulse rounded-sm" />
                  </div>
                </motion.div>
              )}

              {isProcessing && (
                <motion.div key="thinking" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex justify-start">
                  <div className="bg-primary/10 border border-primary/20 text-primary rounded-2xl rounded-tl-sm p-4 text-sm flex items-center gap-2">
                    <Loader2 className="w-4 h-4 animate-spin" /> Thinking...
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
            <div ref={chatEndRef} />
          </div>

          {/* Hint */}
          <div className="shrink-0 pt-3 border-t border-slate-700/50 text-center text-xs text-slate-500 mt-3">
            {!speechSupported ? "⚠️ Use Google Chrome for voice features"
              : isListening ? "🎙 Listening — click mic again to submit your answer"
              : isProcessing || isAiTalking ? "Please wait for the AI to finish..."
              : "Click the mic button to speak your answer"}
          </div>
        </div>
      </div>

      <audio ref={audioRef} className="hidden" />
    </main>
  );
}
