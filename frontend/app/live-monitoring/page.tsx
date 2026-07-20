import { WebcamPanel } from "@/components/industrial/WebcamPanel";

export default function LiveMonitoringPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-white">Live Monitoring</h1>
        <p className="mt-2 text-slate-400">Real-time AI analysis of factory operations</p>
      </div>
      <WebcamPanel />
    </div>
  );
}
