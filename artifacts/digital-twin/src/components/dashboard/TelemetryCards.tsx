import { Card, CardContent } from "@/components/ui/card";
import { DigitalTwinState } from "@workspace/api-client-react";
import { Activity, Thermometer, Wind, Zap, AlertTriangle } from "lucide-react";

interface TelemetryCardsProps {
  state: DigitalTwinState | null;
}

export function TelemetryCards({ state }: TelemetryCardsProps) {
  if (!state) return null;

  const ttf = state.estimatedTimeToFailure;
  const isCritical = state.severity === "critical" || state.severity === "failure";

  const metrics = [
    {
      title: "RPM",
      value: state.rpm.toFixed(0),
      unit: "rev/min",
      icon: Activity,
      color: state.mode === "failure" ? "text-destructive" : "text-cyan-400",
    },
    {
      title: "Temperature",
      value: state.temperature.toFixed(1),
      unit: "°C",
      icon: Thermometer,
      color: state.temperature > 85 ? "text-destructive" : state.temperature > 65 ? "text-amber-500" : "text-green-500",
    },
    {
      title: "Vibration",
      value: state.vibration.toFixed(2),
      unit: "mm/s",
      icon: Wind,
      color: state.vibration > 3.0 ? "text-destructive" : state.vibration > 1.5 ? "text-amber-500" : "text-cyan-400",
    },
    {
      title: "Health",
      value: state.healthScore.toFixed(0),
      unit: "/ 100",
      icon: Zap,
      color: state.healthScore < 30 ? "text-destructive" : state.healthScore < 65 ? "text-amber-500" : "text-green-500",
    },
    {
      title: "Risk Profile",
      value: state.riskPercentage.toFixed(0),
      unit: "%",
      icon: AlertTriangle,
      color: state.riskPercentage > 75 ? "text-destructive" : state.riskPercentage > 35 ? "text-amber-500" : "text-cyan-400",
    },
  ];

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        {metrics.map((metric) => (
          <Card key={metric.title} className={`bg-card border-border transition-colors ${isCritical && metric.title === "Risk Profile" ? "border-destructive/50" : ""}`}>
            <CardContent className="p-4 flex flex-col items-center justify-center text-center">
              <metric.icon className={`w-6 h-6 mb-2 ${metric.color}`} />
              <div className="text-xs text-muted-foreground uppercase tracking-wider mb-1 font-mono">
                {metric.title}
              </div>
              <div className="flex items-baseline gap-1">
                <span className={`text-2xl font-bold font-mono ${metric.color}`}>
                  {metric.value}
                </span>
                <span className="text-xs text-muted-foreground font-mono">
                  {metric.unit}
                </span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {ttf !== null && (
        <Card className={`border-l-4 ${ttf === 0 ? "border-destructive bg-destructive/10" : "border-amber-500 bg-amber-500/10"}`}>
          <CardContent className="p-3 flex items-center justify-between px-6">
            <div className="flex items-center gap-3">
              <div className={`w-2 h-2 rounded-full animate-pulse ${ttf === 0 ? "bg-destructive" : "bg-amber-500"}`} />
              <span className="text-sm font-mono font-bold uppercase tracking-widest">
                {ttf === 0 ? "System Failure" : "Predictive Maintenance Alert"}
              </span>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-xs font-mono text-muted-foreground">Est. Time to Failure:</span>
              <span className={`text-xl font-mono font-black ${ttf === 0 ? "text-destructive" : "text-amber-500"}`}>
                {ttf === 0 ? "IMMEDIATE" : `${ttf}s`}
              </span>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
