# Industrial Digital Twin Sandbox

A real-time, interactive full-stack web application that simulates the physical operation and sensor telemetry of a conveyor motor system. Designed as a high-fidelity hackathon project, the system visualizes physical degradation, flags anomalous metrics, and provides a dynamic 3D representation built on live bidirectional WebSocket streams.

## 🎯 Objectives
- **Simulate Physics with High Accuracy:** Provide a deterministic, mathematically modeled simulation of physical motor behavior (wear, load, friction, temp).
- **Demonstrate Data Velocity:** Execute an end-to-end data pipeline visualizing time-series telemetry in real-time across both charting structures and 3D scenes.
- **Interactive Stress Testing:** Allow operators to intentionally inject anomalous stress factors (wear, load, system-shocks) into the virtual environment to force failure states.

## 🛠️ Tech Stack

**Frontend**
- **Core:** React 19, TypeScript, Vite
- **3D Visualization:** Three.js, React Three Fiber (R3F), @react-three/drei
- **UI & Analytics:** Recharts, Radix UI primitives, Tailwind CSS v4

**Backend**
- **Server:** Node.js, Express.js
- **Real-Time Engine:** WebSockets (`ws`), custom algorithmic ticks
- **Logging & Infrastructure:** Pino, Esbuild

**Monorepo**
- **Package Management:** PNPM (Workspace/turborepo patterns)

## ✨ Features

- **Live WebSocket Telemetry**: Streaming of physical states like vibration, temperature, RPM, and motor risk percentages with sub-second latency.
- **Interactive Command Bus**: Inject system load, anomalous wear, and absolute failure events securely from the UI into the backend mathematical engine.
- **Deterministic Hardware Modeling**: The backend logic employs mathematical noise profiles and non-linear target tracking to mirror believable component degradation and Bath-Tub curve failures.
- **Responsive Frame-independent 3D Engine**: Seamlessly translates sensor metrics to physical bounds in the UI (e.g. rotation, system shake, heat-map colors), mathematically mapped against `delta` to ensure identical speeds regardless of client monitor refresh rates.

---

## 🚀 Setup & Execution Guide

The workspace is fully orchestrated from the repository root. All scripts are cross-platform compatible and handle environment variables dynamically.

### Prerequisites
Make sure you have [Node.js](https://nodejs.org/en) (v20+) and [PNPM](https://pnpm.io/) installed.

### 1. Install Dependencies
Navigate to the root directory and install all workspace packages:
```bash
pnpm install
```

### 2. Development Mode
Start both the backend simulation engine and the frontend UI concurrently with hot module reloading:
```bash
pnpm dev
```
Open your browser and navigate to **[http://localhost:5173](http://localhost:5173)**. 

### 3. Production Build & Start
If you want to compile and run the minified production bundles:
```bash
# Compiles both Frontend (Vite) and Backend (Esbuild)
pnpm build

# Starts the production server nodes concurrently
pnpm start
```

*Notes on Resetting:* When using the "System Reset" action from the dashboard controls, the simulation gently flushes out historical data rather than wiping the arrays clean, ensuring real component charting components do not crash abruptly.
