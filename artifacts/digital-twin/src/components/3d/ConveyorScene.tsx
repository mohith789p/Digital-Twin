import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import { Mesh, Color, MathUtils } from "three";
import { DigitalTwinState } from "@workspace/api-client-react";
import { Text } from "@react-three/drei";

interface ConveyorSceneProps {
  state: DigitalTwinState | null;
}

export function ConveyorScene({ state }: ConveyorSceneProps) {
  const motorRef = useRef<Mesh>(null);
  const beltRef = useRef<Mesh>(null);
  const groupRef = useRef<Mesh>(null);

  // Map RPM to rotation speed
  const targetRotationSpeed = useMemo(() => {
    if (!state) return 0;
    if (state.mode === "failure") return 0;
    return (state.rpm / 3000) * 0.2; // Adjust multiplier for visual feel
  }, [state]);

  // Color mapping based on temperature
  const targetColor = useMemo(() => {
    if (!state) return new Color("#333333");
    if (state.mode === "failure") return new Color("#ff3b30");
    if (state.temperature > 85) return new Color("#ff3b30"); // Red
    if (state.temperature > 65) return new Color("#ffb020"); // Yellow
    return new Color("#34c759"); // Green
  }, [state]);

  const currentColor = useRef(new Color("#333333"));
  const currentSpeed = useRef(0);

  useFrame((sceneState, delta) => {
    if (!state) return;

    // Smooth color transition
    currentColor.current.lerp(targetColor, 0.05);
    if (motorRef.current) {
      // @ts-ignore
      motorRef.current.material.color.copy(currentColor.current);
    }

    // Smooth speed transition
    currentSpeed.current = MathUtils.lerp(currentSpeed.current, targetRotationSpeed, 0.1);

    // Rotate motor
    if (motorRef.current) {
      motorRef.current.rotation.z += currentSpeed.current;
    }

    // Move belt (simulate by moving texture offset or just a visual block)
    if (beltRef.current) {
      // @ts-ignore
      if (beltRef.current.material.map) {
         // @ts-ignore
        beltRef.current.material.map.offset.x -= currentSpeed.current * 0.5;
      }
    }

    // Vibration shake effect
    if (groupRef.current) {
      if (state.mode !== "failure" && state.vibration > 0) {
        const shakeIntensity = (state.vibration / 20) * 0.05;
        groupRef.current.position.x = Math.sin(sceneState.clock.elapsedTime * 50) * shakeIntensity;
        groupRef.current.position.y = Math.cos(sceneState.clock.elapsedTime * 45) * shakeIntensity;
      } else {
        groupRef.current.position.set(0, 0, 0);
      }
    }
  });

  const isFailed = state?.mode === "failure";

  return (
    <group ref={groupRef}>
      {/* Motor Base */}
      <mesh position={[-2, -1, 0]}>
        <boxGeometry args={[1.5, 2, 1.5]} />
        <meshStandardMaterial color="#222222" roughness={0.8} metalness={0.2} />
      </mesh>

      {/* Rotating Motor Core */}
      <mesh ref={motorRef} position={[-2, 0.5, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.8, 0.8, 2, 32]} />
        <meshStandardMaterial color={currentColor.current} roughness={0.4} metalness={0.8} />
      </mesh>

      {/* Conveyor Belt Platform */}
      <mesh position={[1, -0.5, 0]}>
        <boxGeometry args={[5, 0.5, 2]} />
        <meshStandardMaterial color="#1a1a1a" roughness={0.9} />
      </mesh>

      {/* Belt "Roller" visual cue */}
      <mesh position={[3, -0.5, 0]} rotation={[Math.PI / 2, 0, 0]}>
         <cylinderGeometry args={[0.25, 0.25, 2, 16]} />
         <meshStandardMaterial color="#444444" />
      </mesh>

      {isFailed && (
        <Text
          position={[0, 2.5, 0]}
          fontSize={0.5}
          color="#ff3b30"
          anchorX="center"
          anchorY="middle"
        >
          SYSTEM FAILURE
        </Text>
      )}
    </group>
  );
}
