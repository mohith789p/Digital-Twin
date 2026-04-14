import type { Server as HttpServer } from "node:http";
import { WebSocketServer, WebSocket } from "ws";
import { digitalTwinSimulation } from "../simulation/digitalTwin";
import { logger } from "../lib/logger";

export function attachDigitalTwinSocket(server: HttpServer) {
  const wss = new WebSocketServer({ server, path: "/ws/digital-twin" });

  wss.on("connection", (socket) => {
    logger.info("Digital twin websocket connected");

    const unsubscribe = digitalTwinSimulation.subscribe((state) => {
      if (socket.readyState === WebSocket.OPEN) {
        socket.send(JSON.stringify(state));
      }
    });

    socket.on("close", () => {
      unsubscribe();
      logger.info("Digital twin websocket disconnected");
    });

    socket.on("error", (err) => {
      unsubscribe();
      logger.warn({ err }, "Digital twin websocket error");
    });
  });

  return wss;
}