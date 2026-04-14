type Mode = "normal" | "degradation" | "failure";
type Severity = "normal" | "warning" | "critical" | "failure";
type EventType = "increaseLoad" | "addWear" | "triggerFailure" | "reset";

export interface SensorSample {
  timestamp: string;
  temperature: number;
  vibration: number;
  rpm: number;
  healthScore: number;
  riskPercentage: number;
  load: number;
  wear: number;
  mode: Mode;
  severity: Severity;
}

export interface DigitalTwinState extends SensorSample {
  explanation: string;
  eventLog: string[];
}

type Listener = (state: DigitalTwinState) => void;

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

const round = (value: number, precision = 1) => {
  const factor = 10 ** precision;
  return Math.round(value * factor) / factor;
};

const noise = (amount: number) => (Math.random() - 0.5) * amount;

class DigitalTwinSimulation {
  private load = 22;
  private wear = 8;
  private targetTemperature = 34;
  private targetVibration = 0.15;
  private targetRpm = 1460;
  private state: DigitalTwinState;
  private history: SensorSample[] = [];
  private eventLog: string[] = ["System initialized in normal operating mode"];
  private listeners = new Set<Listener>();

  constructor() {
    this.state = this.computeState("normal");
    this.history.push(this.sampleOnly(this.state));
    setInterval(() => this.tick(), 2000).unref();
  }

  getState() {
    return this.state;
  }

  getHistory() {
    return this.history;
  }

  subscribe(listener: Listener) {
    this.listeners.add(listener);
    listener(this.state);
    return () => {
      this.listeners.delete(listener);
    };
  }

  dispatch(type: EventType) {
    if (type === "increaseLoad") {
      this.load = clamp(this.load + 14, 0, 100);
      this.eventLog.unshift(`Load increased to ${round(this.load, 0)}%`);
    }

    if (type === "addWear") {
      this.wear = clamp(this.wear + 18, 0, 100);
      this.eventLog.unshift(`Wear added; estimated wear is ${round(this.wear, 0)}%`);
    }

    if (type === "triggerFailure") {
      this.load = clamp(this.load + 30, 0, 100);
      this.wear = 100;
      this.targetTemperature = 92;
      this.targetVibration = 3.8;
      this.targetRpm = 80;
      this.eventLog.unshift("Failure triggered: thermal spike and RPM collapse detected");
    }

    if (type === "reset") {
      this.load = 22;
      this.wear = 8;
      this.targetTemperature = 34;
      this.targetVibration = 0.15;
      this.targetRpm = 1460;
      // Intentionally not wiping history to prevent hard UI snaps for the charts.
      this.eventLog.unshift("Simulation reset to nominal baseline");
    }

    this.eventLog = this.eventLog.slice(0, 8);
    // Removed synchronous tick() to prevent fast-click DoS and history corruption
    return this.state;
  }

  private tick() {
    const mode = this.getMode();
    this.updateTargets(mode);
    this.state = this.computeState(mode);
    this.history = [...this.history.slice(-59), this.sampleOnly(this.state)];
    for (const listener of this.listeners) {
      listener(this.state);
    }
  }

  private getMode(): Mode {
    if (this.wear >= 95 || this.targetRpm < 300) {
      return "failure";
    }
    if (this.load >= 55 || this.wear >= 35) {
      return "degradation";
    }
    return "normal";
  }

  private updateTargets(mode: Mode) {
    if (mode === "failure") {
      this.targetTemperature = clamp(this.targetTemperature + 5 + noise(3), 78, 110);
      this.targetVibration = clamp(this.targetVibration + 0.3 + noise(0.2), 2.8, 5);
      this.targetRpm = clamp(this.targetRpm - 90 + noise(30), 0, 260);
      return;
    }

    const stress = this.load * 0.45 + this.wear * 0.65;
    const tempGoal = 31 + this.load * 0.18 + this.wear * 0.28;
    const vibrationGoal = 0.08 + this.wear * 0.018 + this.load * 0.004;
    const rpmGoal = 1475 - stress * 2.3;

    this.load = clamp(this.load - 0.8 + noise(1.4), 18, 100);
    this.wear = clamp(this.wear + (mode === "degradation" ? 1.8 : 0.35), 0, 100);
    this.targetTemperature += (tempGoal - this.targetTemperature) * 0.22 + noise(0.4);
    this.targetVibration += (vibrationGoal - this.targetVibration) * 0.2 + noise(0.03);
    this.targetRpm += (rpmGoal - this.targetRpm) * 0.16 + noise(mode === "degradation" ? 28 : 10);
  }

  private computeState(mode: Mode): DigitalTwinState {
    const temperature = clamp(this.targetTemperature + noise(1.2), 28, 115);
    const vibration = clamp(this.targetVibration + noise(0.08), 0.04, 5.5);
    const rpm = clamp(this.targetRpm + noise(mode === "failure" ? 35 : 18), 0, 1530);

    const tempRisk = clamp(((temperature - 40) / 55) * 100, 0, 100);
    const vibrationRisk = clamp((vibration / 3.5) * 100, 0, 100);
    const rpmRisk = clamp(((1200 - rpm) / 900) * 100, 0, 100);
    const wearRisk = this.wear;
    const riskPercentage =
      mode === "failure"
        ? clamp(88 + Math.max(tempRisk, vibrationRisk, rpmRisk) * 0.12, 88, 100)
        : clamp(tempRisk * 0.3 + vibrationRisk * 0.32 + rpmRisk * 0.18 + wearRisk * 0.2, 0, 100);
    const healthScore = clamp(100 - riskPercentage, 0, 100);
    const severity = this.getSeverity(mode, riskPercentage);

    return {
      timestamp: new Date().toISOString(),
      temperature: round(temperature),
      vibration: round(vibration, 2),
      rpm: round(rpm, 0),
      healthScore: round(healthScore, 0),
      riskPercentage: round(riskPercentage, 0),
      load: round(this.load, 0),
      wear: round(this.wear, 0),
      mode,
      severity,
      explanation: this.getExplanation(mode, severity, temperature, vibration, rpm),
      eventLog: this.eventLog,
    };
  }

  private getSeverity(mode: Mode, risk: number): Severity {
    if (mode === "failure") {
      return "failure";
    }
    if (risk >= 72) {
      return "critical";
    }
    if (risk >= 38) {
      return "warning";
    }
    return "normal";
  }

  private getExplanation(
    mode: Mode,
    severity: Severity,
    temperature: number,
    vibration: number,
    rpm: number,
  ) {
    if (mode === "failure") {
      return "Failure condition active: temperature has spiked, vibration is unstable, and RPM has collapsed. Stop the conveyor and inspect motor bearings immediately.";
    }
    if (severity === "critical") {
      return "Critical degradation detected: vibration and heat are rising together while RPM stability is falling. Bearing wear or shaft imbalance is likely.";
    }
    if (severity === "warning") {
      return "Vibration is increasing steadily with load. Watch for bearing wear and schedule inspection before the system reaches a critical band.";
    }
    if (temperature > 40) {
      return "Temperature is slightly elevated under load, but motor RPM remains stable and vibration is controlled.";
    }
    if (rpm < 1320) {
      return "RPM is dipping below baseline. The motor is compensating for stress, but overall health remains acceptable.";
    }
    return "System operating normally. Temperature, vibration, and RPM are within expected conveyor motor bands.";
  }

  private sampleOnly(state: DigitalTwinState): SensorSample {
    const { explanation: _explanation, eventLog: _eventLog, ...sample } = state;
    return sample;
  }
}

export const digitalTwinSimulation = new DigitalTwinSimulation();