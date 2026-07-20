"use client";

import { useEffect, useState } from "react";
import { DashboardCards } from "@/components/industrial/DashboardCards";
import { getDashboardSummary, type DashboardSummary } from "@/lib/api";

export default function DashboardPage() {
  const [summary, setSummary] = useState<DashboardSummary | null>(null);

  useEffect(() => {
    let active = true;
    const fetchSummary = () => {
      getDashboardSummary().then((data) => {
        if (active) setSummary(data);
      });
    };
    fetchSummary();
    const interval = setInterval(fetchSummary, 5000);
    return () => { 
      active = false; 
      clearInterval(interval); 
    };
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-white">Dashboard</h1>
        <p className="mt-2 text-slate-400">Overview of factory safety and compliance</p>
      </div>

      {summary ? (
        <>
          <DashboardCards summary={summary} />
          
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-3xl border border-white/10 bg-[rgba(17,24,39,0.7)] p-6 backdrop-blur-2xl">
              <h2 className="text-lg font-semibold text-white mb-4">Recent Alerts</h2>
              <p className="text-sm text-slate-400">Loading alerts...</p>
            </div>
            <div className="rounded-3xl border border-white/10 bg-[rgba(17,24,39,0.7)] p-6 backdrop-blur-2xl">
              <h2 className="text-lg font-semibold text-white mb-4">System Status</h2>
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-white/5 pb-2">
                  <span className="text-slate-400">Cameras Online</span>
                  <span className="font-medium text-white">24/24</span>
                </div>
                <div className="flex items-center justify-between border-b border-white/5 pb-2">
                  <span className="text-slate-400">AI Models</span>
                  <span className="font-medium text-emerald-400">Active</span>
                </div>
                <div className="flex items-center justify-between border-b border-white/5 pb-2">
                  <span className="text-slate-400">Last Sync</span>
                  <span className="font-medium text-white">Just now</span>
                </div>
              </div>
            </div>
          </div>
        </>
      ) : (
        <div className="flex h-64 items-center justify-center rounded-3xl border border-white/10 bg-[rgba(17,24,39,0.7)]">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-500 border-t-transparent"></div>
        </div>
      )}
    </div>
  );
}
