import { Suspense } from "react";
import CompanyGuideInner from "./CompanyGuideInner";

export default function CompanyGuidePage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center"><div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" /></div>}>
      <CompanyGuideInner />
    </Suspense>
  );
}
