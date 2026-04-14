import { useEffect, useState, useRef } from "react";
import { useGetDigitalTwinState, useGetDigitalTwinHistory, DigitalTwinState } from "@workspace/api-client-react";

export function useDigitalTwin() {
  const [liveState, setLiveState] = useState<DigitalTwinState | null>(null);
  const [history, setHistory] = useState<DigitalTwinState[]>([]);
  const maxHistoryPoints = 60;

  const { data: initialState } = useGetDigitalTwinState();
  const { data: initialHistory } = useGetDigitalTwinHistory();

  useEffect(() => {
    if (initialState && !liveState) {
      setLiveState(initialState);
    }
  }, [initialState, liveState]);

  useEffect(() => {
    if (initialHistory?.samples && history.length === 0) {
      setHistory(initialHistory.samples as DigitalTwinState[]);
    }
  }, [initialHistory, history.length]);

  useEffect(() => {
    const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
    const wsUrl = `${protocol}//${window.location.host}/ws/digital-twin`;
    let ws: WebSocket;
    let reconnectTimer: number;

    const connect = () => {
      ws = new WebSocket(wsUrl);

      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data) as DigitalTwinState;
          setLiveState(data);
          setHistory((prev) => {
            const next = [...prev, data];
            if (next.length > maxHistoryPoints) {
              return next.slice(next.length - maxHistoryPoints);
            }
            return next;
          });
        } catch (e) {
          console.error("Failed to parse websocket message", e);
        }
      };

      ws.onclose = () => {
        reconnectTimer = window.setTimeout(connect, 2000);
      };
    };

    connect();

    return () => {
      clearTimeout(reconnectTimer);
      if (ws) {
        ws.onclose = null;
        ws.close();
      }
    };
  }, []);

  return { liveState, history };
}
