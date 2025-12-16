import { useRef, useState, useEffect } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useTexture, Image as DreiImage } from "@react-three/drei";
import * as THREE from "three";

const WaveShaderMaterial = {
  uniforms: {
    uTime: { value: 0 },
    uTexture: { value: new THREE.Texture() },
    uHover: { value: 0 },
    uResolution: { value: new THREE.Vector2(1, 1) },
    uMouse: { value: new THREE.Vector2(0, 0) },
  },
  vertexShader: `
    varying vec2 vUv;
    uniform float uTime;
    uniform float uHover;
    uniform vec2 uMouse;
    
    void main() {
      vUv = uv;
      vec3 pos = position;
      
      // Distance from mouse
      float dist = distance(uv - 0.5, uMouse);
      float mouseInfluence = smoothstep(0.5, 0.0, dist) * uHover;
      
      // Liquid wave effect on hover
      float noise = sin(pos.y * 10.0 + uTime * 2.0) * 0.05 * uHover;
      float noiseX = cos(pos.x * 10.0 + uTime * 2.0) * 0.05 * uHover;
      
      // Add mouse influence to displacement
      pos.z += noise + noiseX + (mouseInfluence * 0.2);
      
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
      
      // Mouse interaction for distortion
      float dist = distance(uv - 0.5, uMouse);
      float mouseInfluence = smoothstep(0.5, 0.0, dist) * uHover;
      
      // Liquid distortion
      float wave = sin(uv.y * 10.0 + uTime) * 0.01 * uHover;
      
      // RGB Split / Chromatic Aberration
      float shift = 0.03 * uHover + (mouseInfluence * 0.02);
      
      vec4 r = texture2D(uTexture, uv + vec2(shift + wave, wave));
      vec4 g = texture2D(uTexture, uv + vec2(wave, wave));
      vec4 b = texture2D(uTexture, uv + vec2(-shift + wave, wave));
      
      gl_FragColor = vec4(r.r, g.g, b.b, 1.0);
    }
  `
};

function ImagePlane({ src }: { src: string }) {
  const meshRef = useRef<THREE.Mesh>(null);
  const texture = useTexture(src);
  const [hovered, setHover] = useState(false);
  const { viewport } = useThree();
  const mouse = useRef(new THREE.Vector2(0, 0));
  
  useFrame((state) => {
    if (meshRef.current) {
      const material = meshRef.current.material as THREE.ShaderMaterial;
      material.uniforms.uTime.value = state.clock.elapsedTime;
      material.uniforms.uHover.value = THREE.MathUtils.lerp(
        material.uniforms.uHover.value,
        hovered ? 1 : 0,
        0.1
      );
      // Smoothly interpolate mouse uniform
      material.uniforms.uMouse.value.lerp(mouse.current, 0.1);
    }
  });

  // Calculate scale to cover viewport while maintaining aspect ratio
  const ratio = (texture.image as HTMLImageElement).width / (texture.image as HTMLImageElement).height;
  const scale: [number, number, number] = [viewport.width, viewport.width / ratio, 1];

  // Adjust if height is too small
  if (scale[1] < viewport.height) {
    scale[1] = viewport.height;
    scale[0] = viewport.height * ratio;
  }

  return (
    <mesh 
      ref={meshRef}
      onPointerOver={() => setHover(true)}
      onPointerOut={() => setHover(false)}
      onPointerMove={(e) => {
        // Normalize mouse position to -0.5 to 0.5
        mouse.current.set(e.uv!.x - 0.5, e.uv!.y - 0.5);
      }}
      scale={scale}
    >
      <planeGeometry args={[1, 1, 32, 32]} />
      <shaderMaterial
        args={[WaveShaderMaterial]}
        uniforms-uTexture-value={texture}
        uniforms-uMouse-value={new THREE.Vector2(0, 0)}
        transparent
      />
    </mesh>
  );
}

export default function DistortedImage({ src, className = "w-full h-full" }: { src: string, className?: string }) {
  return (
    <div className={className}>
      <Canvas camera={{ position: [0, 0, 2], fov: 50 }}>
        <ImagePlane src={src} />
      </Canvas>
    </div>
  );
}
