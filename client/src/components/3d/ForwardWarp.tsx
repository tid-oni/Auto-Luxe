import { useRef, useMemo } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";

const vertexShader = `
  uniform float uTime;
  uniform float uSpeed;
  attribute float aOffset;
  attribute float aSize;
  varying vec3 vColor;
  varying float vAlpha;
  
  void main() {
    vec3 pos = position;
    
    float z = mod(pos.z + uTime * uSpeed + aOffset * 50.0, 100.0) - 50.0;
    pos.z = z;
    
    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPosition;
    
    float depth = smoothstep(-50.0, 10.0, z);
    gl_PointSize = aSize * depth * 100.0 * (1.0 / -mvPosition.z);
    
    vec3 c1 = vec3(0.48, 0.23, 0.93);
    vec3 c2 = vec3(1.0, 0.3, 0.0);
    vec3 c3 = vec3(0.0, 0.5, 1.0);
    vec3 c4 = vec3(1.0, 0.8, 0.2);
    
    float t = fract(aOffset * 4.0);
    if (t < 0.25) {
      vColor = mix(c1, c2, t * 4.0);
    } else if (t < 0.5) {
      vColor = mix(c2, c3, (t - 0.25) * 4.0);
    } else if (t < 0.75) {
      vColor = mix(c3, c4, (t - 0.5) * 4.0);
    } else {
      vColor = mix(c4, c1, (t - 0.75) * 4.0);
    }
    
    vAlpha = depth * 0.8;
  }
`;

const fragmentShader = `
  varying vec3 vColor;
  varying float vAlpha;
  
  void main() {
    float dist = length(gl_PointCoord - vec2(0.5));
    float strength = 0.05 / dist - 0.1;
    strength = clamp(strength, 0.0, 1.0);
    
    gl_FragColor = vec4(vColor, strength * vAlpha);
  }
`;

function WarpParticles() {
  const pointsRef = useRef<THREE.Points>(null);
  const count = 2000;

  const { positions, offsets, sizes } = useMemo(() => {
    const positions = new Float32Array(count * 3);
    const offsets = new Float32Array(count);
    const sizes = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      const theta = Math.random() * Math.PI * 2;
      const r = Math.random() * 15;
      
      positions[i * 3] = Math.cos(theta) * r;
      positions[i * 3 + 1] = Math.sin(theta) * r;
      positions[i * 3 + 2] = Math.random() * 100 - 50;
      
      offsets[i] = Math.random();
      sizes[i] = 0.5 + Math.random() * 1.5;
    }

    return { positions, offsets, sizes };
  }, []);

  const uniforms = useMemo(() => ({
    uTime: { value: 0 },
    uSpeed: { value: 15 },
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
        <bufferAttribute attach="attributes-aOffset" args={[offsets, 1]} />
        <bufferAttribute attach="attributes-aSize" args={[sizes, 1]} />
      </bufferGeometry>
      <shaderMaterial
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

function SpeedLines() {
  const linesRef = useRef<THREE.Group>(null);
  const count = 50;

  const lines = useMemo(() => {
    const items = [];
    const colors = ["#7c3aed", "#ff5500", "#0088ff", "#ffcc00"];
    
    for (let i = 0; i < count; i++) {
      const theta = Math.random() * Math.PI * 2;
      const r = 2 + Math.random() * 12;
      
      items.push({
        position: [
          Math.cos(theta) * r,
          Math.sin(theta) * r,
          -Math.random() * 80
        ] as [number, number, number],
        length: 5 + Math.random() * 20,
        speed: 0.8 + Math.random() * 0.8,
        color: colors[Math.floor(Math.random() * colors.length)],
      });
    }
    return items;
  }, []);

  useFrame(() => {
    if (linesRef.current) {
      linesRef.current.children.forEach((line: any, i) => {
        line.position.z += lines[i].speed;
        if (line.position.z > 20) {
          line.position.z = -80;
        }
      });
    }
  });

  return (
    <group ref={linesRef}>
      {lines.map((line, i) => (
        <mesh key={i} position={line.position} rotation={[Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.03, line.length]} />
          <meshBasicMaterial 
            color={line.color} 
            transparent 
            opacity={0.6}
            blending={THREE.AdditiveBlending}
            side={THREE.DoubleSide}
          />
        </mesh>
      ))}
    </group>
  );
}

export default function ForwardWarp() {
  return (
    <div className="absolute inset-0 w-full h-full">
      <Canvas camera={{ position: [0, 0, 15], fov: 75, near: 0.1, far: 200 }}>
        <fog attach="fog" args={['#000000', 10, 80]} />
        <WarpParticles />
        <SpeedLines />
      </Canvas>
    </div>
  );
}
