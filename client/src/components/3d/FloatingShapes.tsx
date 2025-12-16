import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Float, Torus } from "@react-three/drei";

export default function FloatingShape({ position, color, speed }: { position: [number, number, number], color: string, speed: number }) {
  const ref = useRef<any>(null);
  
  useFrame((state) => {
    if (ref.current) {
      ref.current.rotation.x += 0.01 * speed;
      ref.current.rotation.y += 0.015 * speed;
    }
  });

  return (
    <Float speed={2} rotationIntensity={1} floatIntensity={1}>
      <Torus ref={ref} args={[1, 0.3, 16, 32]} position={position}>
        <meshStandardMaterial 
          color={color} 
          wireframe 
          transparent 
          opacity={0.3} 
        />
      </Torus>
    </Float>
  );
}
