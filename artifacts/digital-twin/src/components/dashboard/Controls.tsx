import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useSendDigitalTwinEvent } from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";
import { Play, Plus, PowerOff, RefreshCw } from "lucide-react";

export function Controls() {
  const { mutate: sendEvent, isPending } = useSendDigitalTwinEvent();
  const { toast } = useToast();

  const handleEvent = (type: "increaseLoad" | "addWear" | "triggerFailure" | "reset") => {
    sendEvent(
      { data: { type } },
      {
        onSuccess: () => {
          toast({
            title: "Command Sent",
            description: `Successfully executed ${type}`,
          });
        },
        onError: (err) => {
          toast({
            variant: "destructive",
            title: "Command Failed",
            description: "Could not send command to the digital twin.",
          });
        },
      }
    );
  };

  return (
    <Card className="bg-card border-border h-full">
      <CardHeader>
        <CardTitle className="text-sm font-mono uppercase tracking-wider text-muted-foreground flex items-center gap-2">
          <Play className="w-4 h-4" /> Operations Control
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        <Button 
          variant="outline" 
          className="w-full justify-start border-primary/30 text-primary hover:bg-primary/10 font-mono"
          onClick={() => handleEvent("increaseLoad")}
          disabled={isPending}
          data-testid="btn-increase-load"
        >
          <Plus className="w-4 h-4 mr-2" /> Increase Load
        </Button>
        <Button 
          variant="outline" 
          className="w-full justify-start border-amber-500/30 text-amber-500 hover:bg-amber-500/10 font-mono"
          onClick={() => handleEvent("addWear")}
          disabled={isPending}
          data-testid="btn-add-wear"
        >
          <RefreshCw className="w-4 h-4 mr-2" /> Inject Wear (Aging)
        </Button>
        <Button 
          variant="outline" 
          className="w-full justify-start border-destructive/30 text-destructive hover:bg-destructive/10 font-mono"
          onClick={() => handleEvent("triggerFailure")}
          disabled={isPending}
          data-testid="btn-trigger-failure"
        >
          <PowerOff className="w-4 h-4 mr-2" /> Trigger Failure
        </Button>
        <div className="flex-1" />
        <Button 
          variant="secondary" 
          className="w-full font-mono bg-secondary hover:bg-secondary/80 text-secondary-foreground mt-4"
          onClick={() => handleEvent("reset")}
          disabled={isPending}
          data-testid="btn-reset"
        >
          System Reset
        </Button>
      </CardContent>
    </Card>
  );
}
