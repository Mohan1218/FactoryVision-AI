"use client";

import { useState } from "react";
import { Save } from "lucide-react";

export default function SettingsPage() {
  const [apiUrl, setApiUrl] = useState("http://127.0.0.1:8000");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-white">Settings</h1>
        <p className="mt-2 text-slate-400">Configure FactoryVision AI platform</p>
      </div>

      <div className="max-w-2xl space-y-6">
        <div className="rounded-3xl border border-white/10 bg-[rgba(17,24,39,0.7)] p-6 backdrop-blur-2xl">
          <h2 className="mb-4 text-lg font-semibold text-white">Backend Configuration</h2>
          <div className="space-y-4">
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-400">API Base URL</label>
              <input
                type="text"
                value={apiUrl}
                onChange={(e) => setApiUrl(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-sm text-slate-200 outline-none transition focus:border-blue-500/50"
              />
            </div>
            <button className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-500">
              <Save className="h-4 w-4" /> Save Configuration
            </button>
          </div>
        </div>

        <div className="rounded-3xl border border-white/10 bg-[rgba(17,24,39,0.7)] p-6 backdrop-blur-2xl">
          <h2 className="mb-4 text-lg font-semibold text-white">Theme Preferences</h2>
          <div className="flex gap-4">
            <button className="rounded-xl border border-blue-500 bg-blue-500/10 px-6 py-3 text-sm font-semibold text-blue-400">Dark Mode (Default)</button>
            <button className="rounded-xl border border-white/10 bg-white/5 px-6 py-3 text-sm font-semibold text-slate-400 cursor-not-allowed opacity-50">Light Mode (Coming Soon)</button>
          </div>
        </div>
      </div>
    </div>
  );
}
