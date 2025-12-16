import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Float, TorusKnot, MeshDistortMaterial } from "@react-three/drei";
import * as THREE from "three";

export default function FloatingShape({ position, color, speed }: { position: [number, number, number], color: string, speed: number }) {
  const ref = useRef<any>(null);
  
  useFrame((state) => {
    if (ref.current) {
      ref.current.rotation.x += 0.002 * speed;
      ref.current.rotation.y += 0.003 * speed;
    }
  });

  return (
    <Float speed={2} rotationIntensity={1} floatIntensity={1}>
      <TorusKnot ref={ref} args={[0.8, 0.3, 128, 32]} position={position}>
        <MeshDistortMaterial
          color={color}
          speed={2 * speed}
          distort={0.4} // Strength, 0 disables the effect (default=1)
          radius={1} // Radius (default=1)
          roughness={0.1}
          metalness={0.8}
        />
      </TorusKnot>
    </Float>
  );
}
