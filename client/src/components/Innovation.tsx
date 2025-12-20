import { useRef, useMemo } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useScroll, useTransform } from "framer-motion";

const vertexShader = `
  uniform float uTime;
  attribute float aSize;
  attribute vec3 aRandomness;
  varying vec3 vColor;
  
  void main() {
    vec4 modelPosition = modelMatrix * vec4(position, 1.0);
    
    // Twist effect based on height
    float angle = modelPosition.y * 0.5 + uTime * 0.2;
    float s = sin(angle);
    float c = cos(angle);
    
    // Rotate around Y axis
    float x = modelPosition.x * c - modelPosition.z * s;
    float z = modelPosition.x * s + modelPosition.z * c;
    
    modelPosition.x = x;
    modelPosition.z = z;
    
    // Add some noise movement
    modelPosition.x += sin(uTime + aRandomness.x * 10.0) * 0.1;
    modelPosition.y += cos(uTime + aRandomness.y * 10.0) * 0.1;
    modelPosition.z += sin(uTime + aRandomness.z * 10.0) * 0.1;
    
    vec4 viewPosition = viewMatrix * modelPosition;
    gl_Position = projectionMatrix * viewPosition;
    
    gl_PointSize = aSize * (100.0 / -viewPosition.z);
    
    // Color gradient based on height
    vec3 color1 = vec3(0.1, 0.5, 1.0); // Blue
    vec3 color2 = vec3(1.0, 0.2, 0.5); // Pink
    
    float mixStrength = (modelPosition.y + 5.0) / 10.0;
    vColor = mix(color1, color2, mixStrength);
  }
`;

const fragmentShader = `
  varying vec3 vColor;
  
  void main() {
    float strength = distance(gl_PointCoord, vec2(0.5));
    strength = 1.0 - strength;
    strength = pow(strength, 3.0);
    
    gl_FragColor = vec4(vColor, strength);
  }
`;

function DNAHelix() {
  const count = 4000;
  const positions = useMemo(() => new Float32Array(count * 3), []);
  const sizes = useMemo(() => new Float32Array(count), []);
  const randomness = useMemo(() => new Float32Array(count * 3), []);
  
  useMemo(() => {
    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      
      // Create a double helix shape
      const radius = 2 + Math.random() * 0.5;
      const angle = (i / count) * Math.PI * 8; // 4 full turns
      
      // Strand 1
      if (i < count / 2) {
        positions[i3] = Math.cos(angle) * radius;
        positions[i3 + 1] = (i / (count/2) - 0.5) * 10;
        positions[i3 + 2] = Math.sin(angle) * radius;
      } 
      // Strand 2
      else {
        positions[i3] = Math.cos(angle + Math.PI) * radius;
        positions[i3 + 1] = ((i - count/2) / (count/2) - 0.5) * 10;
        positions[i3 + 2] = Math.sin(angle + Math.PI) * radius;
      }
      
      // Random spread
      positions[i3] += (Math.random() - 0.5) * 0.5;
      positions[i3 + 1] += (Math.random() - 0.5) * 0.5;
      positions[i3 + 2] += (Math.random() - 0.5) * 0.5;
      
      sizes[i] = Math.random();
      
      randomness[i3] = Math.random();
      randomness[i3 + 1] = Math.random();
      randomness[i3 + 2] = Math.random();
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
          attach="attributes-aSize"
          args={[sizes, 1]}
        />
        <bufferAttribute
          attach="attributes-aRandomness"
          args={[randomness, 3]}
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
      <div className="absolute inset-0 z-0">
        <Canvas camera={{ position: [0, 0, 8], fov: 45 }}>
          <DNAHelix />
        </Canvas>
      </div>
      
      <div className="relative z-10 text-center pointer-events-none mix-blend-screen">
        <h2 className="text-6xl md:text-9xl font-display font-bold text-transparent bg-clip-text bg-gradient-to-b from-white to-black tracking-tighter mb-4">
          INNOVATION
        </h2>
        <p className="text-xl md:text-2xl text-white/70 font-mono tracking-widest uppercase">
          Engineering The Future
        </p>
      </div>
    </section>
  );
}
