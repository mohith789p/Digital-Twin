import { useDigitalTwin } from "@/hooks/use-digital-twin";
import { TelemetryCards } from "@/components/dashboard/TelemetryCards";
import { LiveCharts } from "@/components/dashboard/LiveCharts";
import { Controls } from "@/components/dashboard/Controls";
import { ExplanationLog } from "@/components/dashboard/ExplanationLog";
import { MachineViewport } from "@/components/3d/MachineViewport";

export default function Dashboard() {
  const { liveState, history } = useDigitalTwin();

  return (
    <div className="min-h-screen w-full bg-background flex flex-col font-sans">
      {/* Header */}
      <header className="h-14 border-b border-border bg-card flex items-center px-6 flex-shrink-0">
        <div className="flex items-center gap-3">
          <div className={`w-3 h-3 rounded-full animate-pulse ${liveState?.severity === "failure" ? "bg-destructive shadow-[0_0_10px_#ef4444]" : liveState?.severity === "critical" ? "bg-amber-500" : "bg-primary"}`} />
          <h1 className="font-mono font-bold text-lg text-foreground tracking-widest uppercase">
            Asset<span className="text-primary">Twin</span> // AI.01
          </h1>
          <div className="ml-4 px-2 py-1 rounded bg-secondary text-[10px] font-mono text-muted-foreground uppercase tracking-tighter">
            Conveyor_Predictive_Model_v2.4
          </div>
        </div>
        <div className="ml-auto flex items-center gap-6">
          <div className="text-[10px] font-mono text-muted-foreground flex flex-col items-end">
            <span className="opacity-50 uppercase">Engine_Status</span>
            <span className={
              liveState?.severity === "failure" ? "text-destructive font-bold" :
              liveState?.severity === "critical" ? "text-amber-500 font-bold" :
              "text-green-500 font-bold"
            }>
              {liveState?.severity.toUpperCase() || "CONNECTING..."}
            </span>
          </div>
          <div className="text-[10px] font-mono text-muted-foreground flex flex-col items-end">
             <span className="opacity-50 uppercase">Analysis_Mode</span>
             <span className="text-cyan-400 font-bold uppercase">Predictive_Active</span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 p-4 md:p-6 overflow-hidden flex flex-col gap-4 max-w-[1600px] mx-auto w-full">
        
        {/* Top KPIs */}
        <div className="flex-shrink-0">
          <TelemetryCards state={liveState} />
        </div>

        <div className="flex-1 flex flex-col lg:flex-row gap-4 min-h-[500px]">
          
          {/* Left Column: 3D Vis + Charts */}
          <div className="flex-[2] flex flex-col gap-4 h-full">
            {/* 3D Viewport */}
            <div className="flex-[3] bg-black border border-border rounded-lg relative overflow-hidden group min-h-[300px]">
              <div className="absolute top-4 left-4 z-10 pointer-events-none">
                <div className="text-xs font-mono text-white/50 mb-1">CAMERA // 01</div>
                <div className="text-[10px] font-mono text-primary/70">LIVE FEED</div>
              </div>
              <MachineViewport state={liveState} />

              {/* Scanline overlay effect */}
              <div className="absolute inset-0 pointer-events-none bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] bg-[length:100%_4px,3px_100%] opacity-20" />
            </div>

            {/* Live Charts */}
            <div className="flex-[2] min-h-[220px]">
              <LiveCharts history={history} />
            </div>
          </div>

          {/* Right Column: Controls + Logs */}
          <div className="flex-1 flex flex-col gap-4 h-full min-w-[300px]">
            <div className="flex-1 min-h-[250px]">
              <ExplanationLog state={liveState} />
            </div>
            <div className="flex-shrink-0">
              <Controls />
            </div>
          </div>

        </div>
      </main>
    </div>
  );
}
