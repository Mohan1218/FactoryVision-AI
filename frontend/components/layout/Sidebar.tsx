"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Camera, ShieldAlert, BarChart3, FileText, Settings, Factory } from "lucide-react";
import { cn } from "@/lib/utils";

const navigation = [
  { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { name: "Live Monitoring", href: "/live-monitoring", icon: Camera },
  { name: "Incidents", href: "/incidents", icon: ShieldAlert },
  { name: "Analytics", href: "/analytics", icon: BarChart3 },
  { name: "Reports", href: "/reports", icon: FileText },
  { name: "Settings", href: "/settings", icon: Settings },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <div className="flex h-screen w-64 flex-col border-r border-white/10 bg-[rgba(8,13,24,0.95)] backdrop-blur-2xl">
      <div className="flex h-16 items-center gap-2 px-6">
        <Factory className="h-6 w-6 text-blue-500" />
        <span className="text-lg font-bold tracking-wide text-white">FactoryVision</span>
      </div>
      <nav className="flex-1 space-y-2 px-4 py-6">
        {navigation.map((item) => {
          const isActive = pathname === item.href || (pathname === "/" && item.href === "/dashboard");
          return (
            <Link
              key={item.name}
              href={item.href}
              className={cn(
                "group flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-all duration-200",
                isActive
                  ? "bg-blue-500/10 text-blue-400 shadow-[inset_0_0_0_1px_rgba(59,130,246,0.2)]"
                  : "text-slate-400 hover:bg-white/5 hover:text-slate-200"
              )}
            >
              <item.icon className={cn("h-5 w-5", isActive ? "text-blue-500" : "text-slate-500 group-hover:text-slate-300")} />
              {item.name}
            </Link>
          );
        })}
      </nav>
      <div className="p-4 border-t border-white/10">
        <div className="rounded-xl bg-[linear-gradient(135deg,rgba(37,99,235,0.1),rgba(34,197,94,0.1))] p-4 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.05)]">
          <p className="text-xs font-medium text-slate-400">System Status</p>
          <div className="mt-2 flex items-center gap-2">
            <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-500"></span>
            <span className="text-sm font-semibold text-emerald-400">All Systems Nominal</span>
          </div>
        </div>
      </div>
    </div>
  );
}
