import { useRef, useMemo } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { Environment, Float } from "@react-three/drei";

function GeometricPart({ position, rotation, scale, color }: { position: [number, number, number], rotation: [number, number, number], scale: [number, number, number], color: string }) {
  const ref = useRef<THREE.Mesh>(null);
  
  useFrame((state) => {
    if (ref.current) {
      // Floating animation
      ref.current.position.y += Math.sin(state.clock.elapsedTime + position[0]) * 0.002;
    }
  });

  return (
    <Float speed={2} rotationIntensity={0.5} floatIntensity={0.5}>
      <mesh ref={ref} position={position} rotation={rotation} scale={scale}>
        <boxGeometry args={[1, 1, 1]} />
        <meshPhysicalMaterial 
          color={color}
          roughness={0.1}
          metalness={0.8}
          transmission={0.2}
          thickness={1}
          clearcoat={1}
        />
      </mesh>
    </Float>
  );
}

function EngineAssembly() {
  // Abstract engine parts (blocks, pistons, shafts) represented by geometric shapes
  const parts = useMemo(() => {
    const items = [];
    // Central Block
    items.push({ position: [0, 0, 0], rotation: [0, 0, 0], scale: [2, 3, 2], color: "#333" });
    
    // Side Pistons/Cylinders
    for (let i = 0; i < 4; i++) {
      items.push({ 
        position: [-1.5, i - 1.5, 0] as [number, number, number], 
        rotation: [0, 0, 0.2] as [number, number, number], 
        scale: [1.5, 0.8, 1.5] as [number, number, number], 
        color: "#555" 
      });
      items.push({ 
        position: [1.5, i - 1.5, 0] as [number, number, number], 
        rotation: [0, 0, -0.2] as [number, number, number], 
        scale: [1.5, 0.8, 1.5] as [number, number, number], 
        color: "#555" 
      });
    }
    
    // Top Intake
    items.push({ position: [0, 2, 0], rotation: [0, 0, 0], scale: [3, 0.5, 1.5], color: "#777" });
    
    // Floating connecting rods
    for (let i = 0; i < 6; i++) {
        items.push({
            position: [(Math.random()-0.5)*4, (Math.random()-0.5)*4, (Math.random()-0.5)*2 + 2] as [number, number, number],
            rotation: [Math.random(), Math.random(), Math.random()] as [number, number, number],
            scale: [0.2, 1.5, 0.2] as [number, number, number],
            color: "#88aaff" // Accent color
        });
    }

    return items;
  }, []);

  return (
    <group rotation={[0, Math.PI / 4, 0]}>
      {parts.map((part, i) => (
        <GeometricPart 
          key={i}
          position={part.position as [number, number, number]}
          rotation={part.rotation as [number, number, number]}
          scale={part.scale as [number, number, number]}
          color={part.color}
        />
      ))}
    </group>
  );
}

export default function Engineering() {
  return (
    <section className="h-screen bg-black relative flex items-center justify-center overflow-hidden">
      <div className="absolute inset-0 z-0">
        <Canvas camera={{ position: [0, 0, 10], fov: 40 }}>
          <ambientLight intensity={0.5} />
          <spotLight position={[10, 10, 10]} angle={0.15} penumbra={1} intensity={1} />
          <pointLight position={[-10, -10, -10]} intensity={0.5} />
          <Environment preset="city" />
          <EngineAssembly />
        </Canvas>
      </div>
      
      <div className="relative z-10 w-full max-w-7xl px-12 pointer-events-none">
        <div className="w-1/2">
            <h2 className="text-6xl md:text-8xl font-display font-bold text-white tracking-tighter mb-8 leading-none">
            PRECISION<br/>ENGINEERING
            </h2>
            <p className="text-xl text-white/60 max-w-md font-light border-l border-white/20 pl-6">
            Every component is masterfully crafted for performance. We select cars that represent the pinnacle of automotive technology.
            </p>
        </div>
      </div>
    </section>
  );
}
