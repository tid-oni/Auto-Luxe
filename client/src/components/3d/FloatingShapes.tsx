import { Canvas, useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";

function FloatingShape({ position, rotation, scale, speed, color }: {
  position: [number, number, number];
  rotation: [number, number, number];
  scale: number;
  speed: number;
  color: string;
}) {
  const meshRef = useRef<THREE.Mesh>(null);
  const initialY = position[1];
  const offset = useMemo(() => Math.random() * Math.PI * 2, []);

  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.x += 0.002 * speed;
      meshRef.current.rotation.y += 0.003 * speed;
      meshRef.current.position.y = initialY + Math.sin(state.clock.elapsedTime * 0.5 + offset) * 0.3;
    }
  });

  return (
    <mesh ref={meshRef} position={position} rotation={rotation} scale={scale}>
      <octahedronGeometry args={[1, 0]} />
      <meshStandardMaterial 
        color={color} 
        transparent 
        opacity={0.15}
        wireframe
      />
    </mesh>
  );
}

function GlowingSphere({ position, scale, color }: {
  position: [number, number, number];
  scale: number;
  color: string;
}) {
  const meshRef = useRef<THREE.Mesh>(null);
  const offset = useMemo(() => Math.random() * Math.PI * 2, []);

  useFrame((state) => {
    if (meshRef.current) {
      const pulse = 1 + Math.sin(state.clock.elapsedTime * 2 + offset) * 0.1;
      meshRef.current.scale.setScalar(scale * pulse);
    }
  });

  return (
    <mesh ref={meshRef} position={position}>
      <sphereGeometry args={[1, 16, 16]} />
      <meshBasicMaterial color={color} transparent opacity={0.1} />
    </mesh>
  );
}

function Scene() {
  return (
    <>
      <ambientLight intensity={0.3} />
      <pointLight position={[10, 10, 10]} intensity={0.5} color="#8b5cf6" />
      <pointLight position={[-10, -10, 10]} intensity={0.3} color="#3b82f6" />
      
      <FloatingShape position={[-4, 2, -5]} rotation={[0.5, 0.3, 0]} scale={1.2} speed={0.8} color="#8b5cf6" />
      <FloatingShape position={[4, -1, -6]} rotation={[0.2, 0.5, 0.3]} scale={0.8} speed={1.2} color="#3b82f6" />
      <FloatingShape position={[-2, -2, -4]} rotation={[0.8, 0.2, 0.1]} scale={0.6} speed={1} color="#a855f7" />
      <FloatingShape position={[3, 2, -7]} rotation={[0.3, 0.8, 0.2]} scale={1} speed={0.6} color="#6366f1" />
      
      <GlowingSphere position={[-3, 0, -8]} scale={0.5} color="#8b5cf6" />
      <GlowingSphere position={[2, 1, -6]} scale={0.3} color="#3b82f6" />
      <GlowingSphere position={[0, -1.5, -5]} scale={0.4} color="#a855f7" />
    </>
  );
}

export default function FloatingShapes() {
  return (
    <div className="absolute inset-0 pointer-events-none">
      <Canvas
        camera={{ position: [0, 0, 5], fov: 50 }}
        gl={{ 
          antialias: true, 
          alpha: true,
          powerPreference: "high-performance"
        }}
        dpr={[1, 1.5]}
      >
        <Scene />
      </Canvas>
    </div>
  );
}
