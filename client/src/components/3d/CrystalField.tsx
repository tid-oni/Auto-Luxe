import { useRef, useMemo } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float, Environment, Octahedron, MeshTransmissionMaterial } from "@react-three/drei";
import * as THREE from "three";

function Crystal({ position, scale = 1, rotationSpeed = 1, color = "#ffffff" }: { position: [number, number, number], scale?: number, rotationSpeed?: number, color?: string }) {
  const ref = useRef<THREE.Mesh>(null);
  const randomRotation = useMemo(() => [Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI], []);

  useFrame((state, delta) => {
    if (ref.current) {
      ref.current.rotation.x += delta * 0.1 * rotationSpeed;
      ref.current.rotation.y += delta * 0.2 * rotationSpeed;
    }
  });

  return (
    <Float 
      speed={1.5} 
      rotationIntensity={1} 
      floatIntensity={1.5}
      floatingRange={[-0.2, 0.2]}
    >
      <Octahedron 
        ref={ref} 
        args={[1, 0]} 
        position={position} 
        scale={scale}
        rotation={randomRotation as any}
      >
        <MeshTransmissionMaterial
          backside
          samples={16}
          thickness={0.5}
          chromaticAberration={0.5} // High CA for diamond look
          anisotropy={0.3}
          distortion={0.2}
          distortionScale={0.3}
          temporalDistortion={0.1}
          iridescence={0.5}
          iridescenceIOR={1.3}
          iridescenceThicknessRange={[0, 1000]}
          color={color}
          roughness={0}
          clearcoat={1}
        />
      </Octahedron>
    </Float>
  );
}

function FloatingCrystals() {
  // Create a field of crystals
  const crystals = useMemo(() => {
    const items = [];
    for (let i = 0; i < 15; i++) {
      items.push({
        position: [
          (Math.random() - 0.5) * 15,
          (Math.random() - 0.5) * 8,
          (Math.random() - 0.5) * 5 - 2
        ] as [number, number, number],
        scale: Math.random() * 0.5 + 0.2,
        rotationSpeed: Math.random() * 0.5 + 0.2,
        color: Math.random() > 0.8 ? "#aaaaff" : "#ffffff" // Occasional blue tint
      });
    }
    return items;
  }, []);

  return (
    <group>
      {crystals.map((props, i) => (
        <Crystal key={i} {...props} />
      ))}
    </group>
  );
}

export default function CrystalField() {
  return (
    <div className="absolute inset-0 w-full h-full -z-10 pointer-events-none">
      <Canvas camera={{ position: [0, 0, 5], fov: 45 }} gl={{ alpha: true, antialias: true }}>
        <color attach="background" args={["#050505"]} />
        <ambientLight intensity={0.5} />
        <spotLight position={[10, 10, 10]} intensity={1} angle={0.5} penumbra={1} />
        <pointLight position={[-10, -10, -10]} intensity={0.5} color="#4444ff" />
        
        <Environment preset="night" />
        
        <FloatingCrystals />
        
        {/* Fog to blend into background */}
        <fog attach="fog" args={['#050505', 5, 15]} />
      </Canvas>
    </div>
  );
}
