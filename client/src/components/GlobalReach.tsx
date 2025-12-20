import { useRef, useMemo } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useScroll, useTransform } from "framer-motion";

const vertexShader = `
  uniform float uTime;
  attribute float aSize;
  varying vec3 vColor;
  
  void main() {
    vec4 modelPosition = modelMatrix * vec4(position, 1.0);
    
    // Rotate globe
    float angle = uTime * 0.1;
    float s = sin(angle);
    float c = cos(angle);
    
    float x = modelPosition.x * c - modelPosition.z * s;
    float z = modelPosition.x * s + modelPosition.z * c;
    
    modelPosition.x = x;
    modelPosition.z = z;
    
    vec4 viewPosition = viewMatrix * modelPosition;
    gl_Position = projectionMatrix * viewPosition;
    
    gl_PointSize = aSize * (50.0 / -viewPosition.z);
    
    // Color based on position (Day/Night side simulation)
    float light = dot(normalize(modelPosition.xyz), normalize(vec3(1.0, 0.5, 1.0)));
    float t = light * 0.5 + 0.5; // 0 to 1 range
    
    // Liquid Metal Flame Gradient Colors
    vec3 c1 = vec3(0.05, 0.0, 0.1); // Deep Purple/Black Base
    vec3 c2 = vec3(1.0, 0.3, 0.0); // Vibrant Orange/Red
    vec3 c3 = vec3(0.0, 0.5, 1.0); // Electric Blue
    vec3 c4 = vec3(1.0, 0.8, 0.2); // Glowing Yellow/Gold
    
    vec3 color;
    // Multi-stop gradient mixing
    if (t < 0.33) {
      color = mix(c1, c2, t * 3.0);
    } else if (t < 0.66) {
      color = mix(c2, c3, (t - 0.33) * 3.0);
    } else {
      color = mix(c3, c4, (t - 0.66) * 3.0);
    }
    
    vColor = color;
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

function GlobeParticles() {
  const count = 5000;
  const radius = 3.5;
  
  const { positions, sizes } = useMemo(() => {
    const positions = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    
    const phi = Math.PI * (3 - Math.sqrt(5)); // golden angle
    
    for (let i = 0; i < count; i++) {
      const y = 1 - (i / (count - 1)) * 2; // y goes from 1 to -1
      const r = Math.sqrt(1 - y * y); // radius at y
      
      const theta = phi * i; // golden angle increment
      
      const x = Math.cos(theta) * r;
      const z = Math.sin(theta) * r;
      
      const i3 = i * 3;
      positions[i3] = x * radius;
      positions[i3 + 1] = y * radius;
      positions[i3 + 2] = z * radius;
      
      sizes[i] = Math.random();
    }
    
    return { positions, sizes };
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

export default function GlobalReach() {
  return (
    <section className="h-screen bg-black relative flex items-center justify-center overflow-hidden">
      {/* Gradient Blend - Top */}
      <div className="absolute top-0 left-0 right-0 h-32 bg-gradient-to-b from-black to-transparent z-10 pointer-events-none" />
      
      <div className="absolute inset-0 z-0">
        <Canvas camera={{ position: [0, 0, 8], fov: 45 }}>
          <GlobeParticles />
        </Canvas>
      </div>
      
      <div className="relative z-10 text-center pointer-events-none mix-blend-screen">
        <h2 className="text-6xl md:text-9xl font-display font-bold text-transparent bg-clip-text bg-gradient-to-b from-white to-gray-500 tracking-tighter mb-4">
          GLOBAL
        </h2>
        <p className="text-xl md:text-2xl text-white/70 font-mono tracking-widest uppercase">
          Worldwide Delivery
        </p>
      </div>
    </section>
  );
}
