import { Card, CardContent } from "@/components/ui/card";
import { DigitalTwinState } from "@workspace/api-client-react";
import { Activity, Thermometer, Wind, Zap, AlertTriangle } from "lucide-react";

interface TelemetryCardsProps {
  state: DigitalTwinState | null;
}

export function TelemetryCards({ state }: TelemetryCardsProps) {
  if (!state) return null;

  const metrics = [
    {
      title: "RPM",
      value: state.rpm.toFixed(0),
      unit: "rev/min",
      icon: Activity,
      color: "text-cyan-400",
    },
    {
      title: "Temperature",
      value: state.temperature.toFixed(1),
      unit: "°C",
      icon: Thermometer,
      color: state.temperature > 85 ? "text-red-500" : state.temperature > 65 ? "text-amber-500" : "text-green-500",
    },
    {
      title: "Vibration",
      value: state.vibration.toFixed(2),
      unit: "mm/s",
      icon: Wind,
      color: state.vibration > 10 ? "text-red-500" : "text-cyan-400",
    },
    {
      title: "Health Score",
      value: state.healthScore.toFixed(0),
      unit: "/ 100",
      icon: Zap,
      color: state.healthScore < 50 ? "text-red-500" : "text-green-500",
    },
    {
      title: "Risk",
      value: state.riskPercentage.toFixed(0),
      unit: "%",
      icon: AlertTriangle,
      color: state.riskPercentage > 75 ? "text-red-500" : "text-cyan-400",
    },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
      {metrics.map((metric) => (
        <Card key={metric.title} className="bg-card border-border">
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
  );
}
