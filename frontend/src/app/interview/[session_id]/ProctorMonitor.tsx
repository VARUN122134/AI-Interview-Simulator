"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { AlertTriangle, Eye, Users, UserX, ShieldAlert, ShieldCheck } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export type Violation = {
  type: "NO_FACE" | "MULTIPLE_FACES" | "LOOKING_AWAY" | "EYES_CLOSED";
  message: string;
  timestamp: Date;
};

type ProctorStatus = "LOADING" | "CLEAR" | "WARNING" | "VIOLATION";

type Props = {
  videoRef: React.RefObject<HTMLVideoElement | null>;
  onViolation: (violation: Violation) => void;
  enabled?: boolean;
};

const DETECTION_INTERVAL_MS = 800; // Check every 800ms
const LOOK_AWAY_THRESHOLD = 0.25;  // How far eye center can deviate from face center (ratio)
const NO_FACE_GRACE_FRAMES = 2;    // Allow 2 consecutive no-face frames before flagging

export default function ProctorMonitor({ videoRef, onViolation, enabled = true }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const detectionIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const noFaceCountRef = useRef(0);

  const [status, setStatus] = useState<ProctorStatus>("LOADING");
  const [activeWarning, setActiveWarning] = useState<string>("");
  const [violationCount, setViolationCount] = useState(0);
  const [modelsLoaded, setModelsLoaded] = useState(false);

  // Load face-api.js models dynamically (client-side only)
  useEffect(() => {
    if (!enabled) return;
    let cancelled = false;

    async function loadModels() {
      try {
        // Dynamic import — face-api.js is browser-only
        const faceapi = await import("face-api.js");
        const MODEL_URL = "/models";
        await Promise.all([
          faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
          faceapi.nets.faceLandmark68TinyNet.loadFromUri(MODEL_URL),
        ]);
        if (!cancelled) {
          setModelsLoaded(true);
          setStatus("CLEAR");
        }
      } catch (err) {
        console.error("face-api.js models failed to load:", err);
        if (!cancelled) setStatus("CLEAR"); // Fail silently
      }
    }

    loadModels();
    return () => { cancelled = true; };
  }, [enabled]);

  const triggerWarning = useCallback((type: Violation["type"], message: string) => {
    const violation: Violation = { type, message, timestamp: new Date() };
    onViolation(violation);
    setActiveWarning(message);
    setViolationCount((c) => c + 1);
    setStatus("VIOLATION");

    // Clear the active warning banner after 4 seconds
    setTimeout(() => {
      setActiveWarning("");
      setStatus("CLEAR");
    }, 4000);
  }, [onViolation]);

  // Start detection loop once models are loaded
  useEffect(() => {
    if (!modelsLoaded || !enabled) return;

    let faceapiModule: typeof import("face-api.js") | null = null;
    import("face-api.js").then((m) => { faceapiModule = m; });

    detectionIntervalRef.current = setInterval(async () => {
      const video = videoRef.current;
      if (!video || !faceapiModule || video.readyState < 2) return;

      try {
        const detections = await faceapiModule
          .detectAllFaces(video, new faceapiModule.TinyFaceDetectorOptions({ inputSize: 224, scoreThreshold: 0.45 }))
          .withFaceLandmarks(true);

        // --- Rule 1: No face detected ---
        if (detections.length === 0) {
          noFaceCountRef.current++;
          if (noFaceCountRef.current >= NO_FACE_GRACE_FRAMES) {
            triggerWarning("NO_FACE", "⚠️ Face not detected. Please stay visible to the camera.");
            noFaceCountRef.current = 0;
          }
          return;
        }
        noFaceCountRef.current = 0;

        // --- Rule 2: Multiple faces ---
        if (detections.length > 1) {
          triggerWarning("MULTIPLE_FACES", "🚨 Multiple people detected. Only the candidate should be visible.");
          return;
        }

        // --- Rule 3: Eye gaze tracking ---
        const detection = detections[0];
        const landmarks = detection.landmarks;
        const faceBox = detection.detection.box;

        // Get left and right eye center points
        const leftEye = landmarks.getLeftEye();
        const rightEye = landmarks.getRightEye();

        const leftEyeCenter = {
          x: leftEye.reduce((s, p) => s + p.x, 0) / leftEye.length,
          y: leftEye.reduce((s, p) => s + p.y, 0) / leftEye.length,
        };
        const rightEyeCenter = {
          x: rightEye.reduce((s, p) => s + p.x, 0) / rightEye.length,
          y: rightEye.reduce((s, p) => s + p.y, 0) / rightEye.length,
        };

        // Average gaze center
        const gazeX = (leftEyeCenter.x + rightEyeCenter.x) / 2;
        const gazeY = (leftEyeCenter.y + rightEyeCenter.y) / 2;

        // Face bounding box center
        const faceCenterX = faceBox.x + faceBox.width / 2;
        const faceCenterY = faceBox.y + faceBox.height / 2;

        // Normalized deviation (0 = perfectly centered, 1 = at face edge)
        const deviationX = Math.abs(gazeX - faceCenterX) / faceBox.width;
        const deviationY = Math.abs(gazeY - faceCenterY) / faceBox.height;

        if (deviationX > LOOK_AWAY_THRESHOLD || deviationY > LOOK_AWAY_THRESHOLD * 1.5) {
          triggerWarning("LOOKING_AWAY", "👁️ Please look at the screen. Eye movement detected off-camera.");
        } else {
          setStatus("CLEAR");
        }

        // --- Draw landmarks on canvas (for visual debugging) ---
        const canvas = canvasRef.current;
        if (canvas && video.videoWidth > 0) {
          canvas.width = video.videoWidth;
          canvas.height = video.videoHeight;
          const ctx = canvas.getContext("2d");
          if (ctx) {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            // Draw eye markers
            [leftEyeCenter, rightEyeCenter].forEach(({ x, y }) => {
              ctx.beginPath();
              ctx.arc(x, y, 5, 0, Math.PI * 2);
              ctx.fillStyle = deviationX > LOOK_AWAY_THRESHOLD ? "#ef4444" : "#22c55e";
              ctx.fill();
            });
          }
        }
      } catch {
        // Fail silently if frame detection fails
      }
    }, DETECTION_INTERVAL_MS);

    return () => {
      if (detectionIntervalRef.current) clearInterval(detectionIntervalRef.current);
    };
  }, [modelsLoaded, enabled, videoRef, triggerWarning]);

  if (!enabled) return null;

  return (
    <>
      {/* Invisible canvas overlay for drawing eye landmarks */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full pointer-events-none z-20 opacity-80"
        style={{ transform: "scaleX(-1)" }} // Mirror to match flipped video
      />

      {/* Proctoring Status Badge */}
      <div className={`absolute top-3 left-3 z-30 flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold backdrop-blur-md border transition-all ${
        status === "LOADING"
          ? "bg-slate-700/80 border-slate-600/50 text-slate-400"
          : status === "CLEAR"
          ? "bg-emerald-500/20 border-emerald-500/40 text-emerald-400"
          : "bg-red-500/30 border-red-500/50 text-red-300 animate-pulse"
      }`}>
        {status === "LOADING" && <><Eye className="w-3 h-3" /> Loading AI Proctor...</>}
        {status === "CLEAR" && <><ShieldCheck className="w-3 h-3" /> Proctored</>}
        {(status === "WARNING" || status === "VIOLATION") && <><ShieldAlert className="w-3 h-3" /> Violation Detected</>}
        {violationCount > 0 && (
          <span className="ml-1 bg-red-500 text-white rounded-full w-4 h-4 flex items-center justify-center text-[10px]">
            {violationCount > 9 ? "9+" : violationCount}
          </span>
        )}
      </div>

      {/* Floating Warning Banner */}
      <AnimatePresence>
        {activeWarning && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            className="absolute bottom-20 left-1/2 -translate-x-1/2 z-40 w-[90%] max-w-sm"
          >
            <div className="bg-red-950/90 border border-red-500/70 text-red-200 rounded-xl px-4 py-3 text-sm font-medium shadow-2xl backdrop-blur-md flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
              <span>{activeWarning}</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
