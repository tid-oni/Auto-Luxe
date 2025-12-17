import { useRef, useMemo } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { Environment } from "@react-three/drei";

// A high-speed digital tunnel effect inspired by Lusion.co
// Simulates driving through a futuristic data stream / city at night
// Matches the "Car" theme by evoking speed, wind tunnels, and city lights

const vertexShader = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const fragmentShader = `
  uniform float uTime;
  varying vec2 vUv;

  // Chromatic aberration and lens distortion simulation
  void main() {
    vec2 uv = vUv;
    
    // Lens distortion
    vec2 centered = uv - 0.5;
    float dist = length(centered);
    
    // RGB Shift (Chromatic Aberration) based on distance from center
    // Stronger at edges like the reference image
    float aberration = dist * 0.02;
    
    // We don't have the scene texture here, so we simulate the effect 
    // by creating a pattern that looks like lens flares/light leaks
    
    // This shader will be applied to a full-screen plane ON TOP of the 3D scene
    // to add the "Lusion" lens look.
    // Wait, blending mode needs to be additive for this to work as an overlay.
    
    vec3 color = vec3(0.0);
    
    // Add some subtle grain
    float grain = fract(sin(dot(uv + uTime, vec2(12.9898, 78.233))) * 43758.5453) * 0.05;
    color += vec3(grain);
    
    // Vignette
    float vignette = smoothstep(1.5, 0.5, dist * 2.0);
    
    // We can't do full post-processing without the texture of the scene behind it.
    // So this plane will just add the "Lens" artifacts.
    
    // Rainbow lens flare rings
    float angle = atan(centered.y, centered.x);
    float spiral = sin(dist * 20.0 - uTime * 2.0 + angle * 2.0);
    float ring = smoothstep(0.95, 1.0, spiral) * smoothstep(0.5, 1.0, dist);
    
    vec3 rainbow = 0.5 + 0.5 * cos(uTime + uv.xyx + vec3(0, 2, 4));
    color += ring * rainbow * 0.05; // Very subtle
    
    gl_FragColor = vec4(color, 1.0);
  }
`;

function TunnelBlock({ position, color, speed, offset }: { position: [number, number, number], color: string, speed: number, offset: number }) {
  const ref = useRef<THREE.Mesh>(null);
  
  useFrame((state) => {
    if (ref.current) {
      // Move towards camera (positive Z)
      ref.current.position.z += speed;
      
      // Loop back when it passes the camera
      if (ref.current.position.z > 10) {
        ref.current.position.z = -30;
        // Randomize x/y slightly on reset for variety
        // ref.current.position.x = (Math.random() - 0.5) * 15;
      }
      
      // Rotate for futuristic feel
      ref.current.rotation.z += 0.01;
      ref.current.rotation.x += 0.01;
    }
  });

  return (
    <mesh ref={ref} position={position}>
      {/* Changed to Tetrahedron for futuristic shard look */}
      <tetrahedronGeometry args={[0.5, 0]} />
      <meshStandardMaterial 
        color={color} 
        emissive={color} 
        emissiveIntensity={3} 
        toneMapped={false}
        roughness={0.1}
        metalness={1}
      />
    </mesh>
  );
}

function GridStructure() {
  // Create a grid of beams that fly by
  const beams = useMemo(() => {
    const items = [];
    // Side beams
    for (let i = 0; i < 20; i++) {
      items.push({
        position: [6, (Math.random() - 0.5) * 10, -Math.random() * 40] as [number, number, number],
        color: Math.random() > 0.8 ? "#ff3300" : "#111111", // Red lights or dark structure
        speed: 0.2
      });
      items.push({
        position: [-6, (Math.random() - 0.5) * 10, -Math.random() * 40] as [number, number, number],
        color: Math.random() > 0.8 ? "#ff3300" : "#111111",
        speed: 0.2
      });
    }
    // Top/Bottom beams
    for (let i = 0; i < 20; i++) {
      items.push({
        position: [(Math.random() - 0.5) * 12, 5, -Math.random() * 40] as [number, number, number],
        color: Math.random() > 0.8 ? "#ffffff" : "#111111", // White overhead lights
        speed: 0.2
      });
      items.push({
        position: [(Math.random() - 0.5) * 12, -5, -Math.random() * 40] as [number, number, number],
        color: "#111111", // Dark road
        speed: 0.2
      });
    }
    return items;
  }, []);

  return (
    <group>
      {beams.map((beam, i) => (
        <TunnelBlock 
          key={i} 
          position={beam.position} 
          color={beam.color} 
          speed={beam.speed} 
          offset={i} 
        />
      ))}
    </group>
  );
}

function FloatingParticles() {
  const count = 100;
  const mesh = useRef<THREE.InstancedMesh>(null);
  
  const particles = useMemo(() => {
    const temp = [];
    for (let i = 0; i < count; i++) {
      const t = Math.random() * 100;
      const factor = 20 + Math.random() * 100;
      const speed = 0.01 + Math.random() / 200;
      const x = (Math.random() - 0.5) * 10;
      const y = (Math.random() - 0.5) * 10;
      const z = (Math.random() - 0.5) * 40 - 10;
      temp.push({ t, factor, speed, x, y, z, mx: 0, my: 0 });
    }
    return temp;
  }, [count]);

  const dummy = useMemo(() => new THREE.Object3D(), []);

  useFrame((state) => {
    if (!mesh.current) return;
    
    particles.forEach((particle, i) => {
      // Move particles towards camera to simulate speed
      particle.z += 0.2; // Speed matching the tunnel
      if (particle.z > 5) particle.z = -30;

      // Add some subtle wiggle
      const t = particle.t = particle.t += particle.speed / 2;
      const a = Math.cos(t) + Math.sin(t * 1) / 10;
      const b = Math.sin(t) + Math.cos(t * 2) / 10;
      const s = Math.cos(t);
      
      dummy.position.set(particle.x + a, particle.y + b, particle.z);
      dummy.scale.set(s, s, s);
      dummy.rotation.set(s * 5, s * 5, s * 5);
      dummy.updateMatrix();
      
      mesh.current!.setMatrixAt(i, dummy.matrix);
    });
    mesh.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, count]}>
      <dodecahedronGeometry args={[0.05, 0]} />
      <meshBasicMaterial color="#00aaff" transparent opacity={0.8} blending={THREE.AdditiveBlending} />
    </instancedMesh>
  );
}

export default function DigitalTunnel() {
  return (
    <div className="absolute inset-0 w-full h-full -z-10 pointer-events-none bg-black">
      <Canvas camera={{ position: [0, 0, 0], fov: 70 }}>
        <fog attach="fog" args={['#000000', 5, 25]} />
        <ambientLight intensity={0.2} />
        
        {/* Main Tunnel Structure */}
        <GridStructure />
        
        {/* Floating Digital Particles */}
        <FloatingParticles />
        
        {/* Environment Reflections */}
        <Environment preset="city" />
        
        {/* Post-processing feel without the heavy library */}
        {/* We use a simple additive blend plane for the "glow" look if needed, 
            but for now, standard rendering with high emissive values works well. */}
      </Canvas>
    </div>
  );
}
