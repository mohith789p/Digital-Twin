import { Component, type ErrorInfo, type ReactNode, useEffect, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { Environment, Grid, OrbitControls } from "@react-three/drei";
import type { DigitalTwinState } from "@workspace/api-client-react";
import { ConveyorScene } from "@/components/3d/ConveyorScene";

interface MachineViewportProps {
  state: DigitalTwinState | null;
}

interface BoundaryProps {
  fallback: ReactNode;
  children: ReactNode;
}

interface BoundaryState {
  hasError: boolean;
}

class WebGlBoundary extends Component<BoundaryProps, BoundaryState> {
  state: BoundaryState = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(_error: Error, _info: ErrorInfo) { }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }

    return this.props.children;
  }
}

function supportsWebGl() {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(
      window.WebGLRenderingContext &&
      (canvas.getContext("webgl2") || canvas.getContext("webgl")),
    );
  } catch {
    return false;
  }
}

function ConveyorFallback({ state }: MachineViewportProps) {
  const isFailed = state?.mode === "failure";
  const temp = state?.temperature ?? 34;
  const rpm = state?.rpm ?? 0;
  const vibration = state?.vibration ?? 0;
  const hue =
    isFailed || temp > 80 ? "0 85% 58%" : temp > 55 ? "40 94% 56%" : "151 74% 48%";
  const speed = isFailed ? 0 : Math.max(0.45, 4 - rpm / 460);
  const shake = Math.min(10, vibration * 2.5);

  return (
    <div className="relative h-full min-h-[300px] overflow-hidden bg-[#080b10]">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_20%,rgba(34,211,238,0.14),transparent_45%),linear-gradient(135deg,rgba(15,23,42,0.2),rgba(0,0,0,0.75))]" />
      <div className="absolute inset-x-8 bottom-10 h-20 rounded-2xl border border-cyan-400/20 bg-slate-950 shadow-[0_0_60px_rgba(34,211,238,0.12)]" />
      <div
        className="absolute left-[30%] right-[12%] bottom-20 h-16 overflow-hidden rounded-xl border border-slate-500/30 bg-slate-900"
        style={{
          transform: `translate(${Math.sin(Date.now()) * shake}px, ${Math.cos(Date.now()) * shake}px)`,
        }}
      >
        <div
          className="h-full w-[200%] bg-[repeating-linear-gradient(90deg,#111827_0px,#111827_34px,#1f2937_34px,#1f2937_68px)]"
          style={{
            animation: isFailed ? "none" : `belt-slide ${speed}s linear infinite`,
          }}
        />
      </div>
      <div className="absolute left-[13%] bottom-[74px] h-32 w-32 rounded-3xl border border-slate-500/30 bg-slate-950 shadow-2xl" />
      <div
        className="absolute left-[15%] bottom-[100px] h-20 w-20 rounded-full border-[12px] border-slate-700 shadow-[0_0_40px_hsl(var(--machine-glow))]"
        style={{
          background: `hsl(${hue})`,
          ["--machine-glow" as string]: hue,
          animation: isFailed ? "failure-pulse 0.8s ease-in-out infinite" : `motor-spin ${speed}s linear infinite`,
        }}
      />
      <div className="absolute left-[37%] bottom-[86px] h-10 w-10 rounded-full bg-slate-700" />
      <div className="absolute right-[15%] bottom-[86px] h-10 w-10 rounded-full bg-slate-700" />
      <div className="absolute left-1/2 top-8 -translate-x-1/2 text-center font-mono">
        <div className={`text-2xl font-black tracking-[0.4em] ${isFailed ? "animate-pulse text-red-400" : "text-cyan-200"}`}>
          {isFailed ? "SYSTEM FAILURE" : "LIVE MACHINE TWIN"}
        </div>
        <div className="mt-2 text-xs uppercase tracking-[0.32em] text-slate-500">
          {rpm.toFixed(0)} RPM // {temp.toFixed(1)}°C
        </div>
      </div>
    </div>
  );
}

export function MachineViewport({ state }: MachineViewportProps) {
  const [canUseWebGl, setCanUseWebGl] = useState<boolean | null>(null);

  useEffect(() => {
    setCanUseWebGl(supportsWebGl());
  }, []);

  const fallback = <ConveyorFallback state={state} />;

  if (canUseWebGl === false) {
    return fallback;
  }

  if (canUseWebGl === null) {
    return <div className="h-full min-h-[300px] bg-slate-950" />;
  }

  return (
    <WebGlBoundary fallback={fallback}>
      <div className="absolute inset-0">
        <Canvas camera={{ position: [5, 5, 5], fov: 45 }}>
          <color attach="background" args={["#0a0a0c"]} />
          <ambientLight intensity={0.5} />
          <directionalLight position={[10, 10, 5]} intensity={1} />
          <Environment preset="city" environmentIntensity={0.2} />
          <Grid infiniteGrid fadeDistance={20} sectionColor="#333" cellColor="#222" />
          <ConveyorScene state={state} />
          <OrbitControls
            makeDefault
            maxPolarAngle={Math.PI / 2 - 0.05}
            minDistance={2}
            maxDistance={15}
          />
        </Canvas>
      </div>
    </WebGlBoundary>
  );
}