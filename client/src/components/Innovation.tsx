import { useRef, useMemo } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useScroll, useTransform } from "framer-motion";

const vertexShader = `
  uniform float uTime;
  attribute float aSpeed;
  attribute float aOffset;
  
  void main() {
    vec4 modelPosition = modelMatrix * vec4(position, 1.0);
    
    // Animate along Z axis
    float z = mod(modelPosition.z + uTime * aSpeed * 5.0 + aOffset, 20.0) - 10.0;
    modelPosition.z = z;
    
    // Wavy movement based on Z to simulate wind moving over a surface
    float y = sin(z * 0.5 + uTime) * 0.2;
    // Push particles up if they are near the center (simulating flowing over an object)
    float dist = length(modelPosition.xy);
    if (dist < 2.0) {
       y += (2.0 - dist) * 0.5;
    }
    modelPosition.y += y;
    
    vec4 viewPosition = viewMatrix * modelPosition;
    gl_Position = projectionMatrix * viewPosition;
    
    gl_PointSize = 2.0 * (10.0 / -viewPosition.z);
  }
`;

const fragmentShader = `
  void main() {
    float strength = distance(gl_PointCoord, vec2(0.5));
    strength = 1.0 - strength;
    strength = pow(strength, 3.0);
    
    // Aerodynamic smoke color (White/Blue-ish)
    vec3 color = vec3(0.8, 0.9, 1.0);
    
    gl_FragColor = vec4(color, strength * 0.5);
  }
`;

function Streamlines() {
  const count = 2000;
  const positions = useMemo(() => new Float32Array(count * 3), []);
  const speeds = useMemo(() => new Float32Array(count), []);
  const offsets = useMemo(() => new Float32Array(count), []);
  
  useMemo(() => {
    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      
      // Creating a tunnel/flow shape
      const radius = 1 + Math.random() * 3;
      const angle = Math.random() * Math.PI * 2;
      
      positions[i3] = Math.cos(angle) * radius; // x
      positions[i3 + 1] = Math.sin(angle) * radius * 0.5; // y (flattened)
      positions[i3 + 2] = (Math.random() - 0.5) * 20; // z
      
      speeds[i] = 0.5 + Math.random() * 0.5;
      offsets[i] = Math.random() * 20;
    }
  }, []);
  
  const materialRef = useRef<THREE.ShaderMaterial>(null);
  
  useFrame((state) => {
    if (materialRef.current) {
      materialRef.current.uniforms.uTime.value = state.clock.elapsedTime;
    }
  });
  
  return (
    <points>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[positions, 3]}
        />
        <bufferAttribute
          attach="attributes-aSpeed"
          args={[speeds, 1]}
        />
        <bufferAttribute
          attach="attributes-aOffset"
          args={[offsets, 1]}
        />
      </bufferGeometry>
      <shaderMaterial
        ref={materialRef}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={{
          uTime: { value: 0 }
        }}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

export default function Innovation() {
  return (
    <section className="h-screen bg-black relative flex items-center justify-center overflow-hidden">
      <div className="absolute inset-0 z-0 opacity-50">
        <Canvas camera={{ position: [0, 0, 8], fov: 45 }}>
          <Streamlines />
        </Canvas>
      </div>
      
      <div className="relative z-10 text-center pointer-events-none mix-blend-screen">
        <h2 className="text-6xl md:text-9xl font-display font-bold text-transparent bg-clip-text bg-gradient-to-b from-white to-gray-500 tracking-tighter mb-4">
          AERODYNAMICS
        </h2>
        <p className="text-xl md:text-2xl text-white/70 font-mono tracking-widest uppercase">
          Sculpted By The Wind
        </p>
      </div>
    </section>
  );
}
