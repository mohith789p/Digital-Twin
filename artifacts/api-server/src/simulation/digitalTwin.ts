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
  estimatedTimeToFailure: number | null;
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
      const addedLoad = 14;
      const expectedTempIncrease = round(addedLoad * 0.18 * 5, 0); // Quick heuristic
      this.load = clamp(this.load + addedLoad, 0, 100);
      this.eventLog.unshift(`[PREDICTION] Load increase (+${addedLoad}%) will likely raise temperature by ~${expectedTempIncrease}°C over the next cycle.`);
    }

    if (type === "addWear") {
      this.wear = clamp(this.wear + 18, 0, 100);
      this.eventLog.unshift(`[ALERT] Induced mechanical wear. Structural integrity degraded. Tracking vibration variance.`);
    }

    if (type === "triggerFailure") {
      this.load = clamp(this.load + 30, 0, 100);
      this.wear = 100;
      this.targetTemperature = 92;
      this.targetVibration = 3.8;
      this.targetRpm = 80;
      this.eventLog.unshift("[CRITICAL] Catastrophic failure simulated via manual injection.");
    }

    if (type === "reset") {
      this.load = 22;
      this.wear = 8;
      this.targetTemperature = 34;
      this.targetVibration = 0.15;
      this.targetRpm = 1460;
      this.eventLog.unshift("System rebooted. Nominal baseline restored.");
    }

    this.eventLog = this.eventLog.slice(0, 8);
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
    const tempGoal = 31 + this.load * 0.22 + this.wear * 0.35;
    const vibrationGoal = 0.08 + this.wear * 0.022 + this.load * 0.005;
    const rpmGoal = 1475 - stress * 2.8;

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

    // Get trends from deep history (10 ticks / ~20 seconds ago)
    const baselineIdx = Math.max(0, this.history.length - 10);
    const baseline = this.history[baselineIdx] || { temperature, vibration, rpm };
    
    const deltaVibration = vibration - baseline.vibration;
    const deltaTemp = temperature - baseline.temperature;
    const deltaRpm = rpm - baseline.rpm;

    // Advanced Risk Calculation (True Multi-Sensor Correlation)
    const tempRisk = clamp(((temperature - 40) / 60) * 100, 0, 100);
    const vibrationRisk = clamp((vibration / 3.8) * 100, 0, 100);
    const rpmRisk = clamp(((1300 - rpm) / 800) * 100, 0, 100);
    const wearRisk = this.wear;
    
    // Synergistic risk multiplier: if both vibration and temp are rising, risk compounds
    const correlationMultiplier = (deltaVibration > 0.1 && deltaTemp > 2) ? 1.3 : 1.0;
    
    let riskPercentage = mode === "failure" 
        ? 100 
        : clamp((tempRisk * 0.25 + vibrationRisk * 0.35 + rpmRisk * 0.15 + wearRisk * 0.25) * correlationMultiplier, 0, 100);

    const healthScore = clamp(100 - riskPercentage, 0, 100);
    const severity = this.getSeverity(mode, riskPercentage);

    // Time-To-Failure prediction
    let estimatedTimeToFailure: number | null = null;
    if (mode === "failure") {
      estimatedTimeToFailure = 0;
    } else if (severity === "warning" || severity === "critical") {
      // If we're trending upwards, calculate intersection with failure threshold (Vibration > 4.0 or Temp > 95)
      let timeByVibration = Infinity;
      if (deltaVibration > 0.05) {
        // Delta is over 20 seconds (10 ticks). So rate = delta / 20. Seconds to failure = (limit - current) / rate
        timeByVibration = ((4.0 - vibration) / (deltaVibration / 20));
      }
      
      let timeByTemp = Infinity;
      if (deltaTemp > 1.0) {
        timeByTemp = ((95 - temperature) / (deltaTemp / 20));
      }

      const predictedSeconds = Math.min(timeByVibration, timeByTemp);
      if (predictedSeconds > 0 && predictedSeconds < 1000) {
        estimatedTimeToFailure = Math.round(predictedSeconds);
      }
    }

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
      estimatedTimeToFailure,
      explanation: this.generateDataDrivenDiagnostics(
        mode, severity, temperature, vibration, rpm, deltaTemp, deltaVibration, deltaRpm
      ),
      eventLog: this.eventLog,
    };
  }

  private getSeverity(mode: Mode, risk: number): Severity {
    if (mode === "failure") return "failure";
    if (risk >= 75) return "critical";
    if (risk >= 40) return "warning";
    return "normal";
  }

  private generateDataDrivenDiagnostics(
    mode: Mode, severity: Severity, temp: number, vib: number, rpm: number,
    dTemp: number, dVib: number, dRpm: number
  ) {
    if (mode === "failure") {
      return `CRITICAL FAILURE DETECTED. Motor parameters collapsed (RPM: ${round(rpm)}, VIB: ${round(vib, 2)}g). Structural integrity compromised.`;
    }

    if (severity === "critical") {
      if (dVib > 0.3 && dTemp > 3) {
        return `Vibration increased by ${(dVib * 100).toFixed(0)}% and temperature spiked (+${dTemp.toFixed(1)}°C) over 20s baseline. Severe bearing wear highly probable.`;
      }
      return `Critical stress pattern matched. Correlation between high load (${round(this.load)}%) and mechanical resistance observed. Intervention required.`;
    }

    if (severity === "warning") {
      if (dTemp > 2) {
        return `Temperature rising faster than baseline thermal map (+${dTemp.toFixed(1)}°C/20s) under current load. Thermal stress pattern detected.`;
      }
      if (dRpm < -40) {
        return `RPM instability detected (${dRpm.toFixed(0)} RPM drop). Possible mechanical imbalance engaging transmission shaft.`;
      }
      return `Degradation sequence initialized. Overall risk trajectory is positive due to continuous mechanical wear (${round(this.wear)}%).`;
    }

    return `System operating nominal. Sensor trends are stable. Mechanical efficiency is ${round((rpm / 1500) * 100, 1)}%.`;
  }

  private sampleOnly(state: DigitalTwinState): SensorSample {
    const { explanation: _explanation, eventLog: _eventLog, estimatedTimeToFailure: _ttf, ...sample } = state;
    return sample;
  }
}

export const digitalTwinSimulation = new DigitalTwinSimulation();