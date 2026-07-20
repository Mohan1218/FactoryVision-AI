"use client";

import { useEffect, useState } from "react";
import { Search, Bell, Cpu } from "lucide-react";
import { getDetectionHealth } from "@/lib/api";

export function Navbar() {
  const [aiStatus, setAiStatus] = useState("Checking...");
  const [aiOnline, setAiOnline] = useState(false);

  useEffect(() => {
    let active = true;
    async function checkHealth() {
      try {
        const h = await getDetectionHealth();
        if (!active) return;
        setAiStatus(h.ai === "running" ? "AI Active" : "AI Offline");
        setAiOnline(h.ai === "running");
      } catch (err) {
        if (!active) return;
        setAiStatus("AI Disconnected");
        setAiOnline(false);
      }
    }
    checkHealth();
    return () => { active = false; };
  }, []);

  return (
    <header className="flex h-16 items-center justify-between border-b border-white/10 bg-[rgba(8,13,24,0.7)] px-6 backdrop-blur-md">
      <div className="flex items-center gap-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search operations..."
            className="h-10 rounded-full border border-white/10 bg-white/5 pl-10 pr-4 text-sm text-slate-200 outline-none transition focus:border-blue-500/50 focus:bg-white/10 w-[300px]"
          />
        </div>
      </div>
      
      <div className="flex items-center gap-6">
        <div className={`flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm font-medium ${aiOnline ? 'border-emerald-500/20 bg-emerald-500/10 text-emerald-400' : 'border-rose-500/20 bg-rose-500/10 text-rose-400'}`}>
          <Cpu className="h-4 w-4" />
          {aiStatus}
        </div>
        
        <button className="relative text-slate-400 hover:text-white transition">
          <Bell className="h-5 w-5" />
          <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-blue-500 text-[10px] font-bold text-white">
            3
          </span>
        </button>

        <div className="flex items-center gap-3 border-l border-white/10 pl-6">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-blue-600 to-indigo-600 text-sm font-bold text-white">
            MC
          </div>
          <div className="hidden flex-col md:flex">
            <span className="text-sm font-medium text-slate-200">Mina Chen</span>
            <span className="text-xs text-slate-500">Security Admin</span>
          </div>
        </div>
      </div>
    </header>
  );
}
