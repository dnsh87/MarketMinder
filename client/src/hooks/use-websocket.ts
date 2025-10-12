import { useEffect, useRef, useState } from "react";
import { queryClient } from "@/lib/queryClient";

export function useWebSocket() {
  const wsRef = useRef<WebSocket | null>(null);
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
    const wsUrl = `${protocol}//${window.location.host}/ws`;
    
    const ws = new WebSocket(wsUrl);
    wsRef.current = ws;

    ws.onopen = () => {
      console.log('WebSocket connected');
      setIsConnected(true);
    };

    ws.onmessage = (event) => {
      try {
        const message = JSON.parse(event.data);
        
        if (message.type === 'INITIAL_DATA' || message.type === 'PRICE_UPDATE') {
          // Invalidate stock-related queries to trigger refetch with new data
          queryClient.invalidateQueries({ queryKey: ['/api/stocks/live'] });
          queryClient.invalidateQueries({ queryKey: ['/api/stocks/top-gainers'] });
          queryClient.invalidateQueries({ queryKey: ['/api/stocks/top-losers'] });
          queryClient.invalidateQueries({ queryKey: ['/api/portfolio'] });
        }
      } catch (error) {
        console.error('Failed to parse WebSocket message:', error);
      }
    };

    ws.onerror = (error) => {
      console.error('WebSocket error:', error);
    };

    ws.onclose = () => {
      console.log('WebSocket disconnected');
      setIsConnected(false);
    };

    return () => {
      if (ws.readyState === WebSocket.OPEN) {
        ws.close();
      }
    };
  }, []);

  return { isConnected };
}
