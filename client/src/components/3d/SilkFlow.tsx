import { useRef, useMemo } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";

const vertexShader = `
  varying vec2 vUv;
  varying float vElevation;
  uniform float uTime;

  void main() {
    vUv = uv;
    
    vec4 modelPosition = modelMatrix * vec4(position, 1.0);
    
    float elevation = sin(modelPosition.x * 2.0 - uTime * 0.5) * 0.2;
    elevation += sin(modelPosition.y * 3.0 - uTime * 0.3) * 0.2;
    
    modelPosition.z += elevation;
    
    vElevation = elevation;
    
    gl_Position = projectionMatrix * viewMatrix * modelPosition;
  }
`;

const fragmentShader = `
  uniform float uTime;
  varying vec2 vUv;
  varying float vElevation;

  void main() {
    // Deep elegant colors
    vec3 color1 = vec3(0.05, 0.05, 0.1); // Dark Blue/Black
    vec3 color2 = vec3(0.2, 0.1, 0.3);   // Deep Purple
    vec3 color3 = vec3(0.0, 0.0, 0.0);   // Black

    float mixStrength = vElevation * 2.0 + 0.5;
    
    vec3 color = mix(color1, color2, mixStrength);
    color = mix(color, color3, vUv.y); // Fade to black at bottom

    // Add subtle grid/lines
    float grid = step(0.98, fract(vUv.x * 20.0)) + step(0.98, fract(vUv.y * 20.0));
    color += vec3(0.1) * grid * (1.0 - vUv.y); // Fade grid at bottom

    gl_FragColor = vec4(color, 1.0);
  }
`;

function SilkMesh() {
  const meshRef = useRef<THREE.Mesh>(null);
  
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
    }),
    []
  );

  useFrame((state) => {
    if (meshRef.current) {
      (meshRef.current.material as THREE.ShaderMaterial).uniforms.uTime.value = state.clock.elapsedTime;
    }
  });

  return (
    <mesh ref={meshRef} rotation={[-Math.PI / 4, 0, 0]} position={[0, -2, -5]} scale={[15, 15, 1]}>
      <planeGeometry args={[1, 1, 64, 64]} />
      <shaderMaterial
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={uniforms}
        transparent
        side={THREE.DoubleSide}
      />
    </mesh>
  );
}

export default function SilkFlow() {
  return (
    <div className="absolute inset-0 w-full h-full -z-10 opacity-60 pointer-events-none">
      <Canvas camera={{ position: [0, 0, 5], fov: 45 }}>
        <SilkMesh />
        <fog attach="fog" args={['#000', 5, 15]} />
      </Canvas>
    </div>
  );
}
