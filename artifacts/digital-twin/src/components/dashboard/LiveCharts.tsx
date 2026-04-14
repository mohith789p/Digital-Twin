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
        title="Temperature vs Vibration"
        data={data}
        lines={[
          { key: "temperature", color: "#ffb020", name: "Temp (°C)" },
          { key: "vibration", color: "#00d2ff", name: "Vib (mm/s)" },
        ]}
      />
      <ChartCard
        title="Health vs Risk"
        data={data}
        lines={[
          { key: "healthScore", color: "#34c759", name: "Health" },
          { key: "riskPercentage", color: "#ff3b30", name: "Risk %" },
        ]}
      />
    </div>
  );
}

interface ChartCardProps {
  title: string;
  data: any[];
  lines: { key: string; color: string; name: string }[];
}

function ChartCard({ title, data, lines }: ChartCardProps) {
  return (
    <Card className="bg-card border-border">
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-mono uppercase tracking-wider text-muted-foreground">
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-[200px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#222" vertical={false} />
              <XAxis 
                dataKey="time" 
                stroke="#666" 
                fontSize={10} 
                tickMargin={10} 
                minTickGap={30}
              />
              <YAxis stroke="#666" fontSize={10} />
              <Tooltip 
                contentStyle={{ backgroundColor: '#111', border: '1px solid #333', borderRadius: '4px' }}
                itemStyle={{ fontSize: '12px', fontFamily: 'monospace' }}
                labelStyle={{ color: '#888', fontSize: '10px', marginBottom: '4px' }}
              />
              {lines.map((line) => (
                <Line
                  key={line.key}
                  type="monotone"
                  dataKey={line.key}
                  name={line.name}
                  stroke={line.color}
                  strokeWidth={2}
                  dot={false}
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
