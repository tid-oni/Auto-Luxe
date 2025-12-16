import { useRef, useState, Suspense } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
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
      
      // Wave effect that intensifies with hover
      float wave = sin(pos.y * 5.0 + uTime * 2.0) * 0.05 * uHover;
      
      // Mouse interaction
      pos.z += proximity * 0.2 * uHover;
      pos.x += wave;
      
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

function FluidPlane({ src }: { src: string }) {
  const meshRef = useRef<THREE.Mesh>(null);
  const texture = useTexture(src);
  const { viewport } = useThree();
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

  // Calculate scale to cover viewport while maintaining aspect ratio
  const { width, height } = texture.image;
  const imageAspect = width / height;
  const viewportAspect = viewport.width / viewport.height;
  
  let scale: [number, number, number] = [viewport.width, viewport.height, 1];
  if (imageAspect > viewportAspect) {
    scale = [viewport.height * imageAspect, viewport.height, 1];
  } else {
    scale = [viewport.width, viewport.width / imageAspect, 1];
  }

  return (
    <mesh 
      ref={meshRef}
      onPointerOver={() => setHover(true)}
      onPointerOut={() => setHover(false)}
      onPointerMove={handlePointerMove}
      scale={scale}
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

export default function FluidImage({ src }: { src: string }) {
  return (
    <div className="w-full h-full">
      <Canvas camera={{ position: [0, 0, 1] }}>
        <Suspense fallback={<Loader />}>
          <FluidPlane src={src} />
        </Suspense>
      </Canvas>
    </div>
  );
}
