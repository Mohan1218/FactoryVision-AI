"use client";

import { useEffect, useState } from "react";
import { getDashboardOverview, getDashboardSummary } from "@/lib/api";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";

const COLORS = ["#ef4444", "#f59e0b", "#3b82f6", "#10b981", "#6366f1"];

export default function AnalyticsPage() {
  const [loading, setLoading] = useState(true);
  const [overview, setOverview] = useState<any>(null);
  const [summary, setSummary] = useState<any>(null);

  useEffect(() => {
    let active = true;
    Promise.all([getDashboardOverview(), getDashboardSummary()]).then(
      ([overviewData, summaryData]) => {
        if (active) {
          setOverview(overviewData);
          setSummary(summaryData);
          setLoading(false);
        }
      }
    );
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-500 border-t-transparent"></div>
      </div>
    );
  }

  // Process Risk Distribution Data
  const riskData = overview?.risk_distribution
    ? Object.entries(overview.risk_distribution).map(([name, value]) => ({
        name: name.toUpperCase(),
        value,
      }))
    : [];

  // Process Missing PPE Data
  const ppeData = summary
    ? [
        { name: "Helmet", count: summary.helmet_missing || 0 },
        { name: "Gloves", count: summary.gloves_missing || 0 },
        { name: "Vest", count: summary.vest_missing || 0 },
      ]
    : [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-white">Analytics</h1>
        <p className="mt-2 text-slate-400">Deep dive into factory safety trends</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Missing PPE Bar Chart */}
        <div className="rounded-3xl border border-white/10 bg-[rgba(17,24,39,0.7)] p-6 backdrop-blur-2xl">
          <h2 className="mb-6 text-lg font-semibold text-white">Missing PPE Breakdown</h2>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={ppeData} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff1a" />
                <XAxis dataKey="name" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" />
                <Tooltip
                  contentStyle={{ backgroundColor: "#1e293b", borderColor: "#334155", color: "#fff" }}
                  itemStyle={{ color: "#fff" }}
                />
                <Bar dataKey="count" fill="#3b82f6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Risk Level Pie Chart */}
        <div className="rounded-3xl border border-white/10 bg-[rgba(17,24,39,0.7)] p-6 backdrop-blur-2xl">
          <h2 className="mb-6 text-lg font-semibold text-white">Risk Distribution</h2>
          <div className="h-[300px] w-full">
            {riskData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={riskData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={5}
                    dataKey="value"
                    label={({ name, percent }) => `${name} ${((percent || 0) * 100).toFixed(0)}%`}
                    labelLine={false}
                  >
                    {riskData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ backgroundColor: "#1e293b", borderColor: "#334155", color: "#fff" }}
                    itemStyle={{ color: "#fff" }}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center text-slate-500">
                No risk data available
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
