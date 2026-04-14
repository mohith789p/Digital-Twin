import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import { Mesh, Group, Color, MathUtils } from "three";
import { DigitalTwinState } from "@workspace/api-client-react";
import { Text } from "@react-three/drei";

interface ConveyorSceneProps {
  state: DigitalTwinState | null;
}

export function ConveyorScene({ state }: ConveyorSceneProps) {
  const motorRef = useRef<Mesh>(null);
  const beltRef = useRef<Group>(null);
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
    currentColor.current.lerp(targetColor, 1 - Math.exp(-2 * delta));
    if (motorRef.current) {
      // @ts-ignore
      motorRef.current.material.color.copy(currentColor.current);
    }

    // Smooth speed transition
    currentSpeed.current = MathUtils.lerp(currentSpeed.current, targetRotationSpeed, 1 - Math.exp(-2 * delta));

    // Rotate motor
    if (motorRef.current) {
      motorRef.current.rotation.z += currentSpeed.current * delta * 60;
    }

    // Move belt by transforming cleats physically and looping them
    if (beltRef.current) {
      beltRef.current.position.x -= currentSpeed.current * delta * 20;
      if (beltRef.current.position.x <= -1.5) {
        beltRef.current.position.x += 1.5;
      }
    }

    // Vibration shake effect (Data-driven amplitude)
    if (groupRef.current) {
      const isCritical = state.severity === "critical";
      const shakeBase = isFailed ? 0 : (state.vibration / 4.0) * 0.1;

      if (shakeBase > 0) {
        // High frequency jitter for mechanical stress
        const freq = isCritical ? 65 : 45;
        groupRef.current.position.x = Math.sin(sceneState.clock.elapsedTime * freq) * shakeBase;
        groupRef.current.position.y = Math.cos(sceneState.clock.elapsedTime * freq * 0.9) * shakeBase;

        // Add random "shock" jitter if critical
        if (isCritical) {
          groupRef.current.position.x += (Math.random() - 0.5) * shakeBase * 0.5;
          groupRef.current.position.z += (Math.random() - 0.5) * shakeBase * 0.5;
        }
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
        {/* Notch to show rotation */}
        <mesh position={[0.7, 0, 0]}>
          <boxGeometry args={[0.2, 2.01, 0.2]} />
          <meshStandardMaterial color="#ffffff" roughness={0.5} />
        </mesh>
      </mesh>

      {/* Conveyor Belt Platform */}
      <mesh position={[1, -0.5, 0]}>
        <boxGeometry args={[5, 0.5, 2]} />
        <meshStandardMaterial color="#1a1a1a" roughness={0.9} />
      </mesh>

      {/* Moving Cleats on Belt */}
      <group position={[1, -0.5, 0]} ref={beltRef}>
        {[-2.25, -0.75, 0.75, 2.25].map((x) => (
          <mesh key={x} position={[x, 0.26, 0]}>
            <boxGeometry args={[0.2, 0.05, 2]} />
            <meshStandardMaterial color="#444" />
          </mesh>
        ))}
      </group>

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
