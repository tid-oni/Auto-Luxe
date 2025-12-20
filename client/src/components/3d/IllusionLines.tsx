import { useRef, useMemo } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";

const vertexShader = `
  attribute vec3 color;
  varying vec3 vColor;
  varying float vDistance;
  uniform float uTime;

  void main() {
    vColor = color;
    vec3 pos = position;
    
    // Rotate slightly based on time
    float angle = uTime * 0.05;
    float s = sin(angle);
    float c = cos(angle);
    
    // Simple rotation around Z
    float x = pos.x * c - pos.y * s;
    float y = pos.x * s + pos.y * c;
    pos.x = x;
    pos.y = y;

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPosition;
    
    // Calculate distance from center for fading
    vDistance = length(pos.xy);
  }
`;

const fragmentShader = `
  varying vec3 vColor;
  varying float vDistance;

  void main() {
    // Fade out at edges and center
    float alpha = 1.0 - smoothstep(0.0, 15.0, vDistance);
    alpha *= smoothstep(0.0, 2.0, vDistance); // Fade in from center
    
    gl_FragColor = vec4(vColor, alpha * 0.5); // Low opacity for subtle effect
  }
`;

function Lines() {
  const count = 100;
  const radius = 20;

  const { positions, colors } = useMemo(() => {
    const positions = new Float32Array(count * 6); // 2 points per line * 3 coords
    const colors = new Float32Array(count * 6);
    
    const themeColors = [
      new THREE.Color("#7c3aed"), // Purple
      new THREE.Color("#0088ff"), // Blue
      new THREE.Color("#ff5500"), // Orange
      new THREE.Color("#ffcc00"), // Gold
    ];

    for (let i = 0; i < count; i++) {
      // Random angle
      const theta = Math.random() * Math.PI * 2;
      const phi = (Math.random() - 0.5) * Math.PI; // Spread in 3D
      
      // Start point (near center)
      const r1 = 0.5 + Math.random() * 2;
      const x1 = r1 * Math.cos(theta) * Math.cos(phi);
      const y1 = r1 * Math.sin(theta) * Math.cos(phi);
      const z1 = r1 * Math.sin(phi);

      // End point (far out)
      const r2 = 10 + Math.random() * radius;
      const x2 = r2 * Math.cos(theta) * Math.cos(phi);
      const y2 = r2 * Math.sin(theta) * Math.cos(phi);
      const z2 = r2 * Math.sin(phi);

      // Set positions
      positions[i * 6] = x1;
      positions[i * 6 + 1] = y1;
      positions[i * 6 + 2] = z1;

      positions[i * 6 + 3] = x2;
      positions[i * 6 + 4] = y2;
      positions[i * 6 + 5] = z2;

      // Set colors
      const color = themeColors[Math.floor(Math.random() * themeColors.length)];
      
      colors[i * 6] = color.r;
      colors[i * 6 + 1] = color.g;
      colors[i * 6 + 2] = color.b;

      colors[i * 6 + 3] = color.r;
      colors[i * 6 + 4] = color.g;
      colors[i * 6 + 5] = color.b;
    }

    return { positions, colors };
  }, []);

  const ref = useRef<THREE.ShaderMaterial>(null);

  useFrame((state) => {
    if (ref.current) {
      ref.current.uniforms.uTime.value = state.clock.elapsedTime;
    }
  });

  return (
    <lineSegments>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={count * 2}
          array={positions}
          itemSize={3}
          args={[positions, 3]}
        />
        <bufferAttribute
          attach="attributes-color"
          count={count * 2}
          array={colors}
          itemSize={3}
          args={[colors, 3]}
        />
      </bufferGeometry>
      <shaderMaterial
        ref={ref}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={{ uTime: { value: 0 } }}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </lineSegments>
  );
}

export default function IllusionLines() {
  return (
    <div className="absolute inset-0 w-full h-full -z-10 pointer-events-none bg-black">
      <Canvas camera={{ position: [0, 0, 10], fov: 75 }}>
        <Lines />
        <fog attach="fog" args={['#000', 5, 20]} />
      </Canvas>
    </div>
  );
}
