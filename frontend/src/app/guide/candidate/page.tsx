import { Suspense } from "react";
import CandidateGuideInner from "./CandidateGuideInner";

export default function CandidateGuidePage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center"><div className="w-8 h-8 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" /></div>}>
      <CandidateGuideInner />
    </Suspense>
  );
}
