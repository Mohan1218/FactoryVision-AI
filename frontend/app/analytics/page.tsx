"use client";

export default function AnalyticsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-white">Analytics</h1>
        <p className="mt-2 text-slate-400">Deep dive into factory safety trends</p>
      </div>

      <div className="flex h-64 items-center justify-center rounded-3xl border border-white/10 bg-[rgba(17,24,39,0.7)] backdrop-blur-2xl">
        <p className="text-slate-400">Analytics charts loading...</p>
      </div>
    </div>
  );
}
