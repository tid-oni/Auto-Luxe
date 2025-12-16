import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Float, Icosahedron, MeshTransmissionMaterial } from "@react-three/drei";
import * as THREE from "three";

export default function GlassShape({ position, scale = 1, rotationSpeed = 1 }: { position: [number, number, number], scale?: number, rotationSpeed?: number }) {
  const ref = useRef<THREE.Mesh>(null);
  
  useFrame((state, delta) => {
    if (ref.current) {
      ref.current.rotation.x += delta * 0.2 * rotationSpeed;
      ref.current.rotation.y += delta * 0.3 * rotationSpeed;
    }
  });

  return (
    <Float speed={2} rotationIntensity={1.5} floatIntensity={1.5}>
      <Icosahedron ref={ref} args={[1, 0]} position={position} scale={scale}>
        <MeshTransmissionMaterial
          backside
          samples={16}
          thickness={0.5}
          chromaticAberration={0.1}
          anisotropy={0.1}
          distortion={0.5}
          distortionScale={0.5}
          temporalDistortion={0.2}
          iridescence={1}
          iridescenceIOR={1}
          iridescenceThicknessRange={[0, 1400]}
          color="#ffffff"
        />
      </Icosahedron>
    </Float>
  );
}
