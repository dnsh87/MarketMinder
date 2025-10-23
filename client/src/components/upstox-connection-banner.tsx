import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { AlertCircle, CheckCircle2, Wifi } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";

interface UpstoxStatus {
  connected: boolean;
  expiresAt?: number;
}

export function UpstoxConnectionBanner() {
  const { data: status } = useQuery<UpstoxStatus>({
    queryKey: ["/api/upstox/status"],
    refetchInterval: 60000, // Check every minute
  });

  const handleConnect = async () => {
    try {
      const response = await fetch("/auth/upstox");
      const data = await response.json() as { authUrl: string };
      window.location.href = data.authUrl;
    } catch (error) {
      console.error("Failed to get Upstox auth URL:", error);
    }
  };

  if (status?.connected) {
    return (
      <Card className="p-4 bg-chart-2/10 border-chart-2/20" data-testid="banner-upstox-connected">
        <div className="flex items-center gap-3">
          <CheckCircle2 className="h-5 w-5 text-chart-2" />
          <div className="flex-1">
            <p className="font-medium text-sm">Connected to Upstox</p>
            <p className="text-xs text-muted-foreground">
              Real-time market data from NSE/BSE
            </p>
          </div>
          <Wifi className="h-4 w-4 text-chart-2 animate-pulse" />
        </div>
      </Card>
    );
  }

  return (
    <Card className="p-4 bg-yellow-500/10 border-yellow-500/20" data-testid="banner-upstox-disconnected">
      <div className="flex items-center gap-3 flex-wrap">
        <AlertCircle className="h-5 w-5 text-yellow-500" />
        <div className="flex-1 min-w-[200px]">
          <p className="font-medium text-sm">Connect to Upstox for Real Data</p>
          <p className="text-xs text-muted-foreground">
            Currently using demo data. Connect to get real-time NSE/BSE prices and execute live trades.
          </p>
        </div>
        <Button 
          onClick={handleConnect}
          variant="default"
          size="sm"
          data-testid="button-connect-upstox"
        >
          Connect to Upstox
        </Button>
      </div>
    </Card>
  );
}
