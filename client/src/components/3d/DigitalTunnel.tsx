import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { Environment } from "@react-three/drei";
import LazyCanvas from "@/components/LazyCanvas";

// Refined Digital Tunnel - More cinematic, less "gamey"
// Focuses on speed lines and reflections

const vertexShader = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const fragmentShader = `
  uniform float uTime;
  varying vec2 vUv;

  void main() {
    vec2 uv = vUv;
    
    // Vignette
    float dist = length(uv - 0.5);
    float vignette = smoothstep(0.8, 0.2, dist);
    
    gl_FragColor = vec4(0.0, 0.0, 0.0, 1.0 - vignette * 0.5);
  }
`;

function LightStreak({ position, color, length, speed, width }: { position: [number, number, number], color: string, length: number, speed: number, width: number }) {
  const ref = useRef<THREE.Mesh>(null);
  
  useFrame((state) => {
    if (ref.current) {
      ref.current.position.z += speed;
      if (ref.current.position.z > 10) {
        ref.current.position.z = -50;
      }
    }
  });

  return (
    <mesh ref={ref} position={position} rotation={[Math.PI / 2, 0, 0]}>
      <planeGeometry args={[width, length]} />
      <meshBasicMaterial 
        color={color} 
        transparent 
        opacity={0.8} 
        side={THREE.DoubleSide}
        blending={THREE.AdditiveBlending}
      />
    </mesh>
  );
}

function TunnelLights() {
  const streaks = useMemo(() => {
    const items = [];
    // Ceiling lights (White/Blue)
    for (let i = 0; i < 15; i++) {
      items.push({
        position: [(Math.random() - 0.5) * 20, 4 + Math.random() * 2, -Math.random() * 60] as [number, number, number],
        color: "#aaccff",
        length: 5 + Math.random() * 10,
        speed: 0.5 + Math.random() * 0.5,
        width: 0.1
      });
    }
    // Ground reflections/Road lines (Red/Orange)
    for (let i = 0; i < 20; i++) {
      items.push({
        position: [(Math.random() - 0.5) * 20, -4, -Math.random() * 60] as [number, number, number],
        color: Math.random() > 0.5 ? "#ff3300" : "#ffaa00",
        length: 2 + Math.random() * 5,
        speed: 0.8,
        width: 0.05
      });
    }
    return items;
  }, []);

  return (
    <group>
      {streaks.map((streak, i) => (
        <LightStreak 
          key={i} 
          {...streak}
        />
      ))}
    </group>
  );
}

export default function DigitalTunnel() {
  return (
    <div className="absolute inset-0 w-full h-full -z-10 pointer-events-none bg-black">
      <LazyCanvas camera={{ position: [0, 0, 0], fov: 60 }}>
        <fog attach="fog" args={['#000000', 5, 40]} />
        <TunnelLights />
      </LazyCanvas>
      <div className="absolute inset-0 bg-gradient-to-b from-black via-transparent to-black opacity-80" />
    </div>
  );
}
