import { Router, type IRouter } from "express";
import {
  GetDigitalTwinHistoryResponse,
  GetDigitalTwinStateResponse,
  SendDigitalTwinEventBody,
  SendDigitalTwinEventResponse,
} from "@workspace/api-zod";
import { digitalTwinSimulation } from "../simulation/digitalTwin";

const router: IRouter = Router();

router.get("/digital-twin/state", (_req, res) => {
  res.json(GetDigitalTwinStateResponse.parse(digitalTwinSimulation.getState()));
});

router.get("/digital-twin/history", (_req, res) => {
  res.json(
    GetDigitalTwinHistoryResponse.parse({
      samples: digitalTwinSimulation.getHistory(),
    }),
  );
});

router.post("/digital-twin/events", (req, res) => {
  const event = SendDigitalTwinEventBody.parse(req.body);
  const state = digitalTwinSimulation.dispatch(event.type);
  res.json(SendDigitalTwinEventResponse.parse(state));
});

export default router;