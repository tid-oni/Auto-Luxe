import { useRef, useMemo } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";

// Lusion-inspired Warp Speed Tunnel
// High-contrast, neon speed lines with theme colors

const LightStreak = ({ position, color, length, speed, width }: any) => {
  const ref = useRef<THREE.Mesh>(null);
  
  useFrame((state) => {
    if (ref.current) {
      ref.current.position.z += speed;
      if (ref.current.position.z > 20) {
        ref.current.position.z = -100;
        ref.current.position.x = (Math.random() - 0.5) * 40;
        ref.current.position.y = (Math.random() - 0.5) * 40;
      }
    }
  });

  return (
    <mesh ref={ref} position={position} rotation={[Math.PI / 2, 0, 0]}>
      <planeGeometry args={[width, length]} />
      <meshBasicMaterial 
        color={color} 
        transparent 
        opacity={Math.random() * 0.5 + 0.5} 
        side={THREE.DoubleSide}
        blending={THREE.AdditiveBlending}
      />
    </mesh>
  );
};

function TunnelLights() {
  const streaks = useMemo(() => {
    const items = [];
    const colors = ["#7c3aed", "#ff5500", "#0088ff", "#ffcc00"]; // Theme colors
    
    for (let i = 0; i < 100; i++) {
      items.push({
        position: [
          (Math.random() - 0.5) * 40,
          (Math.random() - 0.5) * 40,
          -Math.random() * 100
        ] as [number, number, number],
        color: colors[Math.floor(Math.random() * colors.length)],
        length: 10 + Math.random() * 30,
        speed: 0.5 + Math.random() * 1.5,
        width: 0.05 + Math.random() * 0.1
      });
    }
    return items;
  }, []);

  return (
    <group>
      {streaks.map((streak, i) => (
        <LightStreak key={i} {...streak} />
      ))}
    </group>
  );
}

export default function DigitalTunnel() {
  return (
    <div className="absolute inset-0 w-full h-full -z-10 pointer-events-none bg-black">
      <Canvas camera={{ position: [0, 0, 0], fov: 75 }}>
        <fog attach="fog" args={['#000000', 10, 60]} />
        <TunnelLights />
      </Canvas>
      <div className="absolute inset-0 bg-gradient-to-b from-black via-transparent to-black opacity-90" />
      <div className="absolute inset-0 bg-gradient-to-r from-black via-transparent to-black opacity-50" />
    </div>
  );
}
