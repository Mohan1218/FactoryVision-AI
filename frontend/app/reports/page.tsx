"use client";

import { Download } from "lucide-react";

export default function ReportsPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white">Reports</h1>
          <p className="mt-2 text-slate-400">Generate and export compliance reports</p>
        </div>
        <div className="flex gap-3">
          <button className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-sm font-semibold text-white transition hover:bg-white/10">
            <Download className="h-4 w-4" /> Export CSV
          </button>
          <button className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-500">
            <Download className="h-4 w-4" /> Export PDF
          </button>
        </div>
      </div>

      <div className="flex h-64 items-center justify-center rounded-3xl border border-white/10 bg-[rgba(17,24,39,0.7)] backdrop-blur-2xl">
        <p className="text-slate-400">Report generation system ready.</p>
      </div>
    </div>
  );
}
