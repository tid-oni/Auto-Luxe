import { useRef, useState, useMemo } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Text } from "@react-three/drei";
import * as THREE from "three";

const TextShaderMaterial = {
  uniforms: {
    uTime: { value: 0 },
    uHover: { value: 0 },
    uMouse: { value: new THREE.Vector2(0, 0) },
    uColor: { value: new THREE.Color("#ffffff") }
  },
  vertexShader: `
    varying vec2 vUv;
    uniform float uTime;
    uniform float uHover;
    uniform vec2 uMouse;
    
    void main() {
      vUv = uv;
      vec3 pos = position;
      
      // Calculate distance to mouse (mapped to local space approx)
      // This is a simplification; for true 3D text mouse interaction we'd need raycasting
      // But for this effect we can just use sine waves and hover state
      
      float wave = sin(pos.x * 2.0 + uTime * 2.0) * 0.1 * uHover;
      float twist = sin(pos.y * 5.0 + uTime) * 0.05 * uHover;
      
      pos.y += wave;
      pos.z += twist;
      
      gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
    }
  `,
  fragmentShader: `
    varying vec2 vUv;
    uniform float uTime;
    uniform float uHover;
    uniform vec3 uColor;
    
    void main() {
      vec3 color = uColor;
      
      // Shimmer effect
      float shimmer = sin(vUv.x * 10.0 + uTime * 3.0) * 0.5 + 0.5;
      color += vec3(shimmer * 0.2 * uHover);
      
      gl_FragColor = vec4(color, 1.0);
    }
  `
};

function InteractiveText({ text, fontSize = 1 }: { text: string, fontSize?: number }) {
  const meshRef = useRef<THREE.Mesh>(null);
  const [hovered, setHover] = useState(false);

  useFrame((state) => {
    if (meshRef.current) {
      // We can't easily apply custom shader to the Text component from drei directly 
      // because it generates a complex mesh. 
      // Instead, we'll animate the mesh properties.
      
      const time = state.clock.elapsedTime;
      
      // Gentle floating
      meshRef.current.position.y = Math.sin(time) * 0.05;
      
      // Distortion on hover
      if (hovered) {
         meshRef.current.scale.x = THREE.MathUtils.lerp(meshRef.current.scale.x, 1.05, 0.1);
         meshRef.current.scale.y = THREE.MathUtils.lerp(meshRef.current.scale.y, 1.05, 0.1);
         
         // Skew effect
         meshRef.current.rotation.z = THREE.MathUtils.lerp(meshRef.current.rotation.z, Math.sin(time * 5) * 0.02, 0.1);
      } else {
         meshRef.current.scale.x = THREE.MathUtils.lerp(meshRef.current.scale.x, 1, 0.1);
         meshRef.current.scale.y = THREE.MathUtils.lerp(meshRef.current.scale.y, 1, 0.1);
         meshRef.current.rotation.z = THREE.MathUtils.lerp(meshRef.current.rotation.z, 0, 0.1);
      }
    }
  });

  return (
    <Text
      ref={meshRef}
      fontSize={fontSize}
      color="white"
      font="https://fonts.gstatic.com/s/syncopate/v12/pe0pMIuPIo66f737PeAS99Cx.woff" // Syncopate Bold
      anchorX="left"
      anchorY="middle"
      onPointerOver={() => setHover(true)}
      onPointerOut={() => setHover(false)}
      characters="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*()_+"
    >
      {text}
      <meshStandardMaterial 
        color="white" 
        toneMapped={false}
        emissive="white"
        emissiveIntensity={hovered ? 0.5 : 0}
      />
    </Text>
  );
}

export default function FluidText({ text, className }: { text: string, className?: string }) {
  return (
    <div className={`w-full h-32 ${className}`}>
      <Canvas camera={{ position: [0, 0, 5], fov: 45 }}>
        <ambientLight intensity={0.5} />
        <pointLight position={[10, 10, 10]} />
        {/* Center the text appropriately - Adjust position based on viewport */}
        <group position={[-3.5, 0, 0]}> 
          <InteractiveText text={text} fontSize={0.8} />
        </group>
      </Canvas>
    </div>
  );
}
