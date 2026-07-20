"use client";

import { useEffect, useState } from "react";
import { getIncidents, type Incident } from "@/lib/api";
import { Search } from "lucide-react";

export default function IncidentsPage() {
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    let active = true;
    getIncidents().then((data) => {
      if (active) {
        setIncidents(data);
        setLoading(false);
      }
    });
    return () => { active = false; };
  }, []);

  const filteredIncidents = incidents.filter(inc => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return (
      (inc.missing_ppe || "").toLowerCase().includes(q) ||
      (inc.worker_id || "").toLowerCase().includes(q) ||
      (inc.risk_level || "").toLowerCase().includes(q) ||
      (inc.status || "").toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-white">Incident Log</h1>
        <p className="mt-2 text-slate-400">Complete history of safety and compliance events</p>
      </div>

      <div className="rounded-3xl border border-white/10 bg-[rgba(17,24,39,0.7)] p-6 backdrop-blur-2xl">
        <div className="mb-6 flex items-center gap-4">
          <div className="relative max-w-sm flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search incidents..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-white/5 pl-10 pr-4 py-2 text-sm text-slate-200 outline-none transition focus:border-blue-500/50 focus:bg-white/10"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-300">
            <thead className="border-b border-white/10 text-xs uppercase text-slate-400 bg-white/5">
              <tr>
                <th className="px-6 py-4 font-semibold">Image</th>
                <th className="px-6 py-4 font-semibold">Timestamp</th>
                <th className="px-6 py-4 font-semibold">Type</th>
                <th className="px-6 py-4 font-semibold">Location</th>
                <th className="px-6 py-4 font-semibold">Severity</th>
                <th className="px-6 py-4 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-slate-500">
                    <div className="flex justify-center"><div className="h-6 w-6 animate-spin rounded-full border-2 border-blue-500 border-t-transparent"></div></div>
                  </td>
                </tr>
              ) : filteredIncidents.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-slate-500">No incidents recorded.</td>
                </tr>
              ) : (
                filteredIncidents.map((inc, i) => {
                  const timestampStr = inc.timestamp ? new Date(inc.timestamp).toLocaleString() : "Unknown";
                  const typeStr = inc.missing_ppe || "Unknown";
                  const locationStr = inc.worker_id || "N/A";
                  const rawSeverity = inc.risk_level || "unknown";
                  const severityStr = rawSeverity.toUpperCase();
                  const rawStatus = inc.status || "unknown";
                  const statusStr = rawStatus.toUpperCase();

                  return (
                    <tr key={inc.id ?? i} className="transition hover:bg-white/5">
                      <td className="px-6 py-4 whitespace-nowrap">
                        {inc.image_path ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={`http://127.0.0.1:8000${inc.image_path}`} alt="Incident" className="h-12 w-12 object-cover rounded-lg border border-white/10" />
                        ) : (
                          <div className="h-12 w-12 rounded-lg border border-white/10 bg-white/5 flex items-center justify-center text-xs text-slate-500">No Img</div>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">{timestampStr}</td>
                      <td className="px-6 py-4 font-medium text-slate-200">{typeStr}</td>
                      <td className="px-6 py-4">{locationStr}</td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${
                          rawSeverity === 'high' ? 'bg-rose-500/20 text-rose-400' :
                          rawSeverity === 'medium' ? 'bg-amber-500/20 text-amber-400' :
                          rawSeverity === 'unknown' ? 'bg-slate-500/20 text-slate-400' :
                          'bg-blue-500/20 text-blue-400'
                        }`}>
                          {severityStr === "UNKNOWN" ? "NO SEVERITY" : severityStr}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${
                          rawStatus === 'open' ? 'bg-rose-500/20 text-rose-400' : 
                          rawStatus === 'unknown' ? 'bg-slate-500/20 text-slate-400' :
                          'bg-emerald-500/20 text-emerald-400'
                        }`}>
                          {statusStr === "UNKNOWN" ? "N/A" : statusStr}
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
