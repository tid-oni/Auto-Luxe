import { useRef, useMemo } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";

const vertexShader = `
  uniform float uTime;
  attribute float aSize;
  attribute float aShape;
  attribute float aRotation;
  varying float vShape;
  varying float vRotation;
  varying vec2 vUv;
  
  void main() {
    vShape = aShape;
    vRotation = aRotation + uTime * 0.5;
    vUv = uv;
    
    vec3 pos = position;
    
    // Subtle floating animation
    pos.y += sin(uTime * 0.5 + position.x * 0.5) * 0.3;
    pos.x += cos(uTime * 0.3 + position.y * 0.3) * 0.2;
    
    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPosition;
    
    gl_PointSize = aSize * 80.0 * (1.0 / -mvPosition.z);
  }
`;

const fragmentShader = `
  varying float vShape;
  varying float vRotation;
  
  void main() {
    vec2 uv = gl_PointCoord - vec2(0.5);
    
    // Rotate UV
    float c = cos(vRotation);
    float s = sin(vRotation);
    uv = vec2(uv.x * c - uv.y * s, uv.x * s + uv.y * c);
    
    float alpha = 0.0;
    float shape = floor(vShape);
    
    // Dot
    if (shape < 1.0) {
      float dist = length(uv);
      alpha = 1.0 - smoothstep(0.1, 0.15, dist);
    }
    // Plus sign
    else if (shape < 2.0) {
      float h = step(abs(uv.x), 0.08) * step(abs(uv.y), 0.25);
      float v = step(abs(uv.y), 0.08) * step(abs(uv.x), 0.25);
      alpha = max(h, v);
    }
    // X shape
    else if (shape < 3.0) {
      vec2 uv45 = vec2(uv.x + uv.y, uv.x - uv.y) * 0.707;
      float h = step(abs(uv45.x), 0.08) * step(abs(uv45.y), 0.25);
      float v = step(abs(uv45.y), 0.08) * step(abs(uv45.x), 0.25);
      alpha = max(h, v);
    }
    // Triangle
    else if (shape < 4.0) {
      uv.y -= 0.1;
      float d = max(abs(uv.x) * 1.5 + uv.y, -uv.y - 0.15);
      alpha = 1.0 - smoothstep(0.0, 0.02, d);
    }
    // Square
    else {
      float d = max(abs(uv.x), abs(uv.y));
      alpha = 1.0 - smoothstep(0.12, 0.14, d);
    }
    
    if (alpha < 0.1) discard;
    
    gl_FragColor = vec4(1.0, 1.0, 1.0, alpha * 0.9);
  }
`;

function Particles() {
  const pointsRef = useRef<THREE.Points>(null);
  const count = 300;

  const { positions, sizes, shapes, rotations } = useMemo(() => {
    const positions = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    const shapes = new Float32Array(count);
    const rotations = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      // Distribute across the screen with more density at bottom
      const x = (Math.random() - 0.5) * 30;
      const y = (Math.random() - 0.5) * 20;
      const yBias = Math.pow(Math.random(), 0.7); // More particles toward bottom
      
      positions[i * 3] = x;
      positions[i * 3 + 1] = y - yBias * 8;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 10 - 5;
      
      sizes[i] = 0.3 + Math.random() * 0.7;
      shapes[i] = Math.floor(Math.random() * 5); // 5 different shapes
      rotations[i] = Math.random() * Math.PI * 2;
    }

    return { positions, sizes, shapes, rotations };
  }, []);

  const uniforms = useMemo(() => ({
    uTime: { value: 0 },
  }), []);

  useFrame((state) => {
    if (pointsRef.current) {
      const material = pointsRef.current.material as THREE.ShaderMaterial;
      material.uniforms.uTime.value = state.clock.elapsedTime;
    }
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-aSize" args={[sizes, 1]} />
        <bufferAttribute attach="attributes-aShape" args={[shapes, 1]} />
        <bufferAttribute attach="attributes-aRotation" args={[rotations, 1]} />
      </bufferGeometry>
      <shaderMaterial
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={uniforms}
        transparent
        depthWrite={false}
      />
    </points>
  );
}

export default function GeometricParticles() {
  return (
    <div className="absolute inset-0 w-full h-full">
      <Canvas camera={{ position: [0, 0, 15], fov: 60 }}>
        <Particles />
      </Canvas>
    </div>
  );
}
