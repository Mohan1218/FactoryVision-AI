"use client";

import { Download } from "lucide-react";
import { useState } from "react";
import { getIncidents } from "@/lib/api";

export default function ReportsPage() {
  const [isExporting, setIsExporting] = useState(false);

  const exportCSV = async () => {
    try {
      setIsExporting(true);
      const incidents = await getIncidents();
      
      const headers = ["ID", "Worker ID", "Missing PPE", "Risk Level", "Compliance Score", "Status", "Timestamp"];
      const rows = incidents.map(inc => [
        inc.id, 
        inc.worker_id, 
        inc.missing_ppe, 
        inc.risk_level, 
        inc.compliance_score, 
        inc.status, 
        inc.timestamp
      ]);
      
      const csvContent = [
        headers.join(","),
        ...rows.map(e => e.map(String).join(","))
      ].join("\n");
      
      const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.setAttribute("href", url);
      link.setAttribute("download", `factoryvision_incidents_${new Date().toISOString().split("T")[0]}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (err) {
      console.error("Export failed", err);
      alert("Failed to export reports");
    } finally {
      setIsExporting(false);
    }
  };

  const exportPDF = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white">Reports</h1>
          <p className="mt-2 text-slate-400">Generate and export compliance reports</p>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={exportCSV} 
            disabled={isExporting}
            className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-sm font-semibold text-white transition hover:bg-white/10 disabled:opacity-50"
          >
            <Download className="h-4 w-4" /> Export CSV
          </button>
          <button 
            onClick={exportPDF}
            className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-500"
          >
            <Download className="h-4 w-4" /> Print PDF
          </button>
        </div>
      </div>

      <div className="flex h-64 flex-col items-center justify-center gap-4 rounded-3xl border border-white/10 bg-[rgba(17,24,39,0.7)] backdrop-blur-2xl">
        <p className="text-slate-400">Report generation system active.</p>
        <p className="text-sm text-slate-500">Click Export CSV to download the complete incidents database.</p>
      </div>
    </div>
  );
}
