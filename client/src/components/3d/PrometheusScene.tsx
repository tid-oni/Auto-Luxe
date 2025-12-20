import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useRef, useMemo, useEffect, useState, Suspense } from "react";
import * as THREE from "three";
import { MotionValue } from "framer-motion";

const vertexShader = `
  varying vec2 vUv;
  varying vec3 vPosition;
  
  void main() {
    vUv = uv;
    vPosition = position;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const fragmentShader = `
  uniform float uTime;
  uniform float uProgress;
  uniform vec3 uColor1;
  uniform vec3 uColor2;
  uniform sampler2D uTexture;
  
  varying vec2 vUv;
  varying vec3 vPosition;
  
  float random(vec2 st) {
    return fract(sin(dot(st.xy, vec2(12.9898, 78.233))) * 43758.5453123);
  }
  
  void main() {
    vec2 uv = vUv;
    
    float noise = random(uv + uTime * 0.1) * 0.15;
    
    vec3 color = mix(uColor1, uColor2, uv.y + sin(uTime * 0.5) * 0.1);
    color += noise * 0.3;
    
    float alpha = smoothstep(0.0, 0.2, uv.y) * smoothstep(1.0, 0.8, uv.y);
    
    gl_FragColor = vec4(color, alpha * 0.8);
  }
`;

function RetroGradientPlane({ progress }: { progress: MotionValue<number> }) {
  const meshRef = useRef<THREE.Mesh>(null);
  const materialRef = useRef<THREE.ShaderMaterial>(null);
  
  const uniforms = useMemo(() => ({
    uTime: { value: 0 },
    uProgress: { value: 0 },
    uColor1: { value: new THREE.Color("#1a0a2e") },
    uColor2: { value: new THREE.Color("#7c3aed") },
  }), []);

  useFrame((state) => {
    if (materialRef.current) {
      materialRef.current.uniforms.uTime.value = state.clock.elapsedTime;
      materialRef.current.uniforms.uProgress.value = progress.get();
    }
  });

  return (
    <mesh ref={meshRef} position={[0, 0, -5]} scale={[20, 20, 1]}>
      <planeGeometry args={[1, 1, 32, 32]} />
      <shaderMaterial
        ref={materialRef}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={uniforms}
        transparent
      />
    </mesh>
  );
}

function FloatingElement({ 
  position, 
  scale, 
  color, 
  rotationSpeed = 0.5,
  floatSpeed = 1,
  floatAmount = 0.3
}: { 
  position: [number, number, number];
  scale: number;
  color: string;
  rotationSpeed?: number;
  floatSpeed?: number;
  floatAmount?: number;
}) {
  const meshRef = useRef<THREE.Mesh>(null);
  const initialY = position[1];

  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.x = state.clock.elapsedTime * rotationSpeed;
      meshRef.current.rotation.y = state.clock.elapsedTime * rotationSpeed * 0.7;
      meshRef.current.position.y = initialY + Math.sin(state.clock.elapsedTime * floatSpeed) * floatAmount;
    }
  });

  return (
    <mesh ref={meshRef} position={position} scale={scale}>
      <icosahedronGeometry args={[1, 0]} />
      <meshStandardMaterial color={color} metalness={0.8} roughness={0.2} />
    </mesh>
  );
}

function RoadLines({ progress }: { progress: MotionValue<number> }) {
  const groupRef = useRef<THREE.Group>(null);
  const lastFrameRef = useRef(0);
  
  useFrame((state) => {
    const currentFrame = Math.floor(state.clock.elapsedTime * 12);
    if (currentFrame !== lastFrameRef.current) {
      lastFrameRef.current = currentFrame;
      if (groupRef.current) {
        groupRef.current.position.z = (state.clock.elapsedTime * 2) % 4;
      }
    }
  });

  const lines = useMemo(() => {
    const temp = [];
    for (let i = 0; i < 20; i++) {
      temp.push({
        position: [0, -3, -i * 2] as [number, number, number],
        width: 0.1 + Math.random() * 0.1,
      });
    }
    return temp;
  }, []);

  return (
    <group ref={groupRef}>
      {lines.map((line, i) => (
        <mesh key={i} position={line.position}>
          <planeGeometry args={[line.width, 0.5]} />
          <meshBasicMaterial color="#f59e0b" transparent opacity={0.8} />
        </mesh>
      ))}
    </group>
  );
}

function Car3D({ progress }: { progress: MotionValue<number> }) {
  const groupRef = useRef<THREE.Group>(null);
  
  useFrame((state) => {
    if (groupRef.current) {
      const p = progress.get();
      groupRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.5) * 0.1 + p * Math.PI * 2;
      groupRef.current.position.y = Math.sin(state.clock.elapsedTime) * 0.1;
    }
  });

  return (
    <group ref={groupRef} position={[0, 0, 0]} scale={1.5}>
      <mesh position={[0, 0.3, 0]}>
        <boxGeometry args={[2, 0.5, 4]} />
        <meshStandardMaterial color="#1a1a2e" metalness={0.9} roughness={0.1} />
      </mesh>
      <mesh position={[0, 0.7, -0.5]}>
        <boxGeometry args={[1.8, 0.4, 2]} />
        <meshStandardMaterial color="#2d1b4e" metalness={0.9} roughness={0.1} />
      </mesh>
      {[[-0.8, 0, 1.5], [0.8, 0, 1.5], [-0.8, 0, -1.5], [0.8, 0, -1.5]].map((pos, i) => (
        <mesh key={i} position={pos as [number, number, number]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.35, 0.35, 0.2, 16]} />
          <meshStandardMaterial color="#111" metalness={0.5} roughness={0.3} />
        </mesh>
      ))}
      <mesh position={[0, 0.3, 2]}>
        <boxGeometry args={[1.6, 0.2, 0.1]} />
        <meshStandardMaterial color="#f59e0b" emissive="#f59e0b" emissiveIntensity={2} />
      </mesh>
      <mesh position={[0, 0.3, -2]}>
        <boxGeometry args={[1.6, 0.15, 0.1]} />
        <meshStandardMaterial color="#ef4444" emissive="#ef4444" emissiveIntensity={2} />
      </mesh>
    </group>
  );
}

function CameraController({ progress }: { progress: MotionValue<number> }) {
  const { camera } = useThree();
  
  useFrame(() => {
    const p = progress.get();
    
    if (p < 0.25) {
      const t = p / 0.25;
      camera.position.z = 8 - t * 3;
      camera.position.y = 2 + t * 1;
      camera.lookAt(0, 0, 0);
    } else if (p < 0.5) {
      const t = (p - 0.25) / 0.25;
      camera.position.z = 5 - t * 2;
      camera.position.y = 3 - t * 1;
      camera.position.x = t * 3;
      camera.lookAt(0, 0, 0);
    } else if (p < 0.75) {
      const t = (p - 0.5) / 0.25;
      camera.position.x = 3 - t * 6;
      camera.position.z = 3;
      camera.position.y = 2;
      camera.lookAt(0, 0, 0);
    } else {
      const t = (p - 0.75) / 0.25;
      camera.position.x = -3 + t * 3;
      camera.position.z = 3 + t * 5;
      camera.position.y = 2 + t * 3;
      camera.lookAt(0, 0, 0);
    }
  });

  return null;
}

function Scene({ progress }: { progress: MotionValue<number> }) {
  return (
    <>
      <ambientLight intensity={0.3} />
      <pointLight position={[10, 10, 10]} intensity={1} color="#7c3aed" />
      <pointLight position={[-10, -10, 5]} intensity={0.5} color="#f59e0b" />
      <spotLight position={[0, 10, 0]} intensity={1} color="#fff" angle={0.3} penumbra={1} />
      
      <RetroGradientPlane progress={progress} />
      <Car3D progress={progress} />
      <RoadLines progress={progress} />
      
      <FloatingElement position={[-4, 2, -2]} scale={0.3} color="#7c3aed" />
      <FloatingElement position={[4, 3, -3]} scale={0.4} color="#f59e0b" />
      <FloatingElement position={[-3, -1, -4]} scale={0.25} color="#ec4899" />
      <FloatingElement position={[3, 1, -5]} scale={0.35} color="#3b82f6" />
      
      <CameraController progress={progress} />
    </>
  );
}

function Fallback() {
  return (
    <mesh>
      <boxGeometry args={[1, 1, 1]} />
      <meshBasicMaterial color="#7c3aed" wireframe />
    </mesh>
  );
}

export default function PrometheusScene({ scrollProgress }: { scrollProgress: MotionValue<number> }) {
  const [hasWebGL, setHasWebGL] = useState(true);

  useEffect(() => {
    try {
      const canvas = document.createElement('canvas');
      const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
      setHasWebGL(!!gl);
    } catch (e) {
      setHasWebGL(false);
    }
  }, []);

  if (!hasWebGL) {
    return (
      <div className="w-full h-full bg-gradient-to-b from-purple-950 to-black flex items-center justify-center">
        <div className="text-white/30 text-sm">3D experience unavailable</div>
      </div>
    );
  }

  return (
    <div className="w-full h-full">
      <Canvas
        camera={{ position: [0, 2, 8], fov: 60 }}
        gl={{ 
          antialias: true, 
          alpha: true,
          powerPreference: "high-performance",
          failIfMajorPerformanceCaveat: false
        }}
        dpr={[1, 1.5]}
        onCreated={({ gl }) => {
          gl.setClearColor(0x000000, 0);
        }}
      >
        <Suspense fallback={<Fallback />}>
          <Scene progress={scrollProgress} />
        </Suspense>
      </Canvas>
    </div>
  );
}
