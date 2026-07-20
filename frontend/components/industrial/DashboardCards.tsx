import { ShieldCheck, Users, AlertOctagon, Activity } from "lucide-react";

interface DashboardCardsProps {
  summary: {
    safety_score: number;
    total_workers: number;
    active_alerts: number;
    compliance_rate: number;
  };
}

export function DashboardCards({ summary }: DashboardCardsProps) {
  const cards = [
    { title: "Safety Score", value: `${summary.safety_score}%`, icon: ShieldCheck, color: "text-blue-400", bg: "bg-blue-500/10" },
    { title: "Active Workers", value: summary.total_workers, icon: Users, color: "text-emerald-400", bg: "bg-emerald-500/10" },
    { title: "Active Alerts", value: summary.active_alerts, icon: AlertOctagon, color: "text-rose-400", bg: "bg-rose-500/10" },
    { title: "Compliance", value: `${summary.compliance_rate}%`, icon: Activity, color: "text-purple-400", bg: "bg-purple-500/10" },
  ];

  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
      {cards.map((card) => (
        <div key={card.title} className="flex items-center gap-4 rounded-3xl border border-white/10 bg-[rgba(17,24,39,0.7)] p-6 backdrop-blur-2xl transition hover:-translate-y-1 hover:border-white/20">
          <div className={`flex h-14 w-14 items-center justify-center rounded-2xl ${card.bg}`}>
            <card.icon className={`h-6 w-6 ${card.color}`} />
          </div>
          <div>
            <p className="text-sm font-medium text-slate-400">{card.title}</p>
            <p className="mt-1 text-2xl font-bold text-white">{card.value}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
