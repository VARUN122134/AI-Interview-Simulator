import { Suspense } from "react";
import InterviewRoomInner from "./InterviewRoomInner";
import { Loader2 } from "lucide-react";

export default function InterviewRoomPage({ params }: { params: Promise<{ session_id: string }> }) {
  return (
    <Suspense fallback={
      <main className="min-h-screen flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-12 h-12 text-blue-500 animate-spin" />
          <p className="text-slate-400">Loading interview room...</p>
        </div>
      </main>
    }>
      <InterviewRoomInner params={params} />
    </Suspense>
  );
}
