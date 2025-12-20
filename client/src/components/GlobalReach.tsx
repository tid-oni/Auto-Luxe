import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useScroll, useTransform } from "framer-motion";
import LazyCanvas from "@/components/LazyCanvas";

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
    vColor = mix(vec3(0.1, 0.1, 0.3), vec3(0.5, 0.8, 1.0), light * 0.5 + 0.5);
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
  
  const geometry = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
    return geo;
  }, [positions, sizes]);
  
  const materialRef = useRef<THREE.ShaderMaterial>(null);
  
  useFrame((state) => {
    if (materialRef.current) {
      materialRef.current.uniforms.uTime.value = state.clock.elapsedTime;
    }
  });
  
  return (
    <points geometry={geometry}>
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
      <div className="absolute inset-0 z-0">
        <LazyCanvas camera={{ position: [0, 0, 8], fov: 45 }}>
          <GlobeParticles />
        </LazyCanvas>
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
