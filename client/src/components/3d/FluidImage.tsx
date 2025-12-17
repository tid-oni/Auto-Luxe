import { useRef, useState, Suspense } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { useTexture, Html } from "@react-three/drei";
import * as THREE from "three";

const FluidShaderMaterial = {
  uniforms: {
    uTime: { value: 0 },
    uTexture: { value: new THREE.Texture() },
    uMouse: { value: new THREE.Vector2(0, 0) },
    uHover: { value: 0 },
    uResolution: { value: new THREE.Vector2(1, 1) }
  },
  vertexShader: `
    varying vec2 vUv;
    uniform float uTime;
    uniform float uHover;
    uniform vec2 uMouse;

    void main() {
      vUv = uv;
      vec3 pos = position;
      
      // Calculate distance from mouse to vertex
      float dist = distance(uv, uMouse);
      float proximity = 1.0 - smoothstep(0.0, 0.5, dist);
      
      // Base liquid movement (Always active)
      float baseWave = sin(pos.y * 3.0 + uTime * 0.5) * 0.02;

      // Wave effect that intensifies with hover
      float wave = sin(pos.y * 5.0 + uTime * 2.0) * 0.05 * uHover;
      
      // Mouse interaction
      pos.z += proximity * 0.2 * uHover;
      pos.x += baseWave + wave;
      
      gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
    }
  `,
  fragmentShader: `
    uniform sampler2D uTexture;
    uniform float uTime;
    uniform float uHover;
    uniform vec2 uMouse;
    varying vec2 vUv;
    
    void main() {
      vec2 uv = vUv;
      
      // RGB Shift based on hover and position
      float shift = 0.02 * uHover;
      
      // Distort UV based on mouse
      float dist = distance(uv, uMouse);
      float strength = 0.1 * uHover * (1.0 - smoothstep(0.0, 0.5, dist));
      
      vec2 distortedUv = uv - (uv - uMouse) * strength;
      
      float r = texture2D(uTexture, distortedUv + vec2(shift, 0.0)).r;
      float g = texture2D(uTexture, distortedUv).g;
      float b = texture2D(uTexture, distortedUv - vec2(shift, 0.0)).b;
      
      // Add grain
      float noise = (fract(sin(dot(uv, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) * 0.1;
      
      gl_FragColor = vec4(r + noise, g + noise, b + noise, 1.0);
    }
  `
};

function FluidPlane({ src, scale }: { src: string, scale?: [number, number, number] }) {
  const meshRef = useRef<THREE.Mesh>(null);
  const texture = useTexture(src);
  const [hovered, setHover] = useState(false);
  const mousePos = useRef(new THREE.Vector2(0.5, 0.5));

  useFrame((state) => {
    if (meshRef.current) {
      const material = meshRef.current.material as THREE.ShaderMaterial;
      material.uniforms.uTime.value = state.clock.elapsedTime;
      
      // Smooth hover transition
      material.uniforms.uHover.value = THREE.MathUtils.lerp(
        material.uniforms.uHover.value,
        hovered ? 1 : 0,
        0.05
      );

      // Smooth mouse movement in shader
      material.uniforms.uMouse.value.lerp(mousePos.current, 0.1);
    }
  });

  const handlePointerMove = (e: any) => {
    mousePos.current.set(e.uv.x, e.uv.y);
  };

  return (
    <mesh 
      ref={meshRef}
      onPointerOver={() => setHover(true)}
      onPointerOut={() => setHover(false)}
      onPointerMove={handlePointerMove}
      scale={scale || [5, 3.5, 1]} // Aspect ratio adjustment
    >
      <planeGeometry args={[1, 1, 64, 64]} />
      <shaderMaterial
        args={[FluidShaderMaterial]}
        uniforms-uTexture-value={texture}
        transparent
      />
    </mesh>
  );
}

function Loader() {
  return (
    <Html center>
      <div className="text-white text-xs font-mono tracking-widest">LOADING...</div>
    </Html>
  );
}

export default function FluidImage({ src, scale }: { src: string, scale?: [number, number, number] }) {
  return (
    <div className="w-full h-full">
      <Canvas camera={{ position: [0, 0, 3] }}>
        <Suspense fallback={<Loader />}>
          <FluidPlane src={src} scale={scale} />
        </Suspense>
      </Canvas>
    </div>
  );
}
