import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { DigitalTwinState } from "@workspace/api-client-react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Terminal } from "lucide-react";

interface ExplanationLogProps {
  state: DigitalTwinState | null;
}

export function ExplanationLog({ state }: ExplanationLogProps) {
  if (!state) return null;

  return (
    <Card className="bg-card border-border h-full flex flex-col">
      <CardHeader className="pb-2 flex-shrink-0">
        <CardTitle className="text-sm font-mono uppercase tracking-wider text-muted-foreground flex items-center gap-2">
          <Terminal className="w-4 h-4" /> AI Diagnostics & Logs
        </CardTitle>
      </CardHeader>
      <CardContent className="flex-1 overflow-hidden flex flex-col gap-4">
        
        {/* Explanation Panel */}
        <div className="bg-secondary/30 border border-secondary p-3 rounded-md">
          <div className="text-xs text-primary font-mono mb-1">Diagnostic Output:</div>
          <p className="text-sm font-mono leading-relaxed text-foreground">
            {state.explanation || "System nominal. Operating within expected parameters."}
          </p>
        </div>

        {/* Event Log */}
        <div className="flex-1 flex flex-col min-h-0">
          <div className="text-xs text-muted-foreground font-mono mb-2 uppercase">Recent Events</div>
          <ScrollArea className="flex-1 border border-border rounded-md bg-black/40">
            <div className="p-3 font-mono text-xs flex flex-col gap-1">
              {state.eventLog && state.eventLog.length > 0 ? (
                state.eventLog.map((log, i) => (
                  <div key={i} className="text-muted-foreground">
                    <span className="text-cyan-600 mr-2">{'>'}</span>
                    {log}
                  </div>
                ))
              ) : (
                <div className="text-muted-foreground/50 italic">No events recorded.</div>
              )}
            </div>
          </ScrollArea>
        </div>

      </CardContent>
    </Card>
  );
}
