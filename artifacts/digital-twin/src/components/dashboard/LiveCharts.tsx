import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { DigitalTwinState } from "@workspace/api-client-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from "recharts";
import { format } from "date-fns";

interface LiveChartsProps {
  history: DigitalTwinState[];
}

export function LiveCharts({ history }: LiveChartsProps) {
  if (!history.length) return null;

  // Format data for recharts
  const data = history.map((point) => ({
    ...point,
    time: format(new Date(point.timestamp), "HH:mm:ss"),
  }));

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      <ChartCard
        title="Predictive Parameter Correlation"
        data={data}
        lines={[
          { key: "temperature", color: "#ffb020", name: "Temp (°C)", yAxisId: "left" },
          { key: "vibration", color: "#00d2ff", name: "Vib (mm/s)", yAxisId: "right" },
        ]}
        thresholds={[
          { value: 85, color: "#ef4444", label: "Crit Temp", yAxisId: "left" },
          { value: 3.5, color: "#ef4444", label: "Crit Vib", yAxisId: "right" },
        ]}
      />
      <ChartCard
        title="Asset Resilience Profile"
        data={data}
        lines={[
          { key: "healthScore", color: "#34c759", name: "Health", yAxisId: "left" },
          { key: "riskPercentage", color: "#ff3b30", name: "Risk %", yAxisId: "left" },
        ]}
        thresholds={[
          { value: 75, color: "#f59e0b", label: "Warn Threshold", yAxisId: "left" },
        ]}
      />
    </div>
  );
}

interface ChartCardProps {
  title: string;
  data: any[];
  lines: { key: string; color: string; name: string; yAxisId?: string }[];
  thresholds?: { value: number; color: string; label: string; yAxisId?: string }[];
}

function ChartCard({ title, data, lines, thresholds }: ChartCardProps) {
  return (
    <Card className="bg-card border-border overflow-hidden">
      <CardHeader className="pb-2 bg-secondary/10">
        <CardTitle className="text-sm font-mono uppercase tracking-widest text-muted-foreground">
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-4">
        <div className="h-[200px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data} margin={{ top: 5, right: 20, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#222" vertical={false} />
              <XAxis 
                dataKey="time" 
                stroke="#666" 
                fontSize={10} 
                tickMargin={10} 
                minTickGap={30}
              />
              <YAxis yAxisId="left" stroke="#666" fontSize={10} domain={[0, 'auto']} />
              <YAxis yAxisId="right" orientation="right" stroke="#666" fontSize={10} domain={[0, 'auto']} />
              <Tooltip 
                contentStyle={{ backgroundColor: '#111', border: '1px solid #333', borderRadius: '4px' }}
                itemStyle={{ fontSize: '12px', fontFamily: 'monospace' }}
                labelStyle={{ color: '#888', fontSize: '10px', marginBottom: '4px' }}
              />
              
              {thresholds?.map((t, idx) => (
                <ReferenceLine 
                  key={idx}
                  y={t.value} 
                  yAxisId={t.yAxisId || "left"} 
                  stroke={t.color} 
                  strokeDasharray="5 5"
                  label={{ 
                    position: 'right', 
                    value: t.label, 
                    fill: t.color, 
                    fontSize: 10,
                    fontFamily: 'monospace'
                  }} 
                />
              ))}

              {lines.map((line) => (
                <Line
                  key={line.key}
                  yAxisId={line.yAxisId || "left"}
                  type="monotone"
                  dataKey={line.key}
                  name={line.name}
                  stroke={line.color}
                  strokeWidth={2}
                  dot={false}
                  activeDot={{ r: 4, strokeWidth: 0 }}
                  isAnimationActive={false}
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
