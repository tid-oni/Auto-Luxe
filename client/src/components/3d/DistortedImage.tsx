import { useRef, useState, useMemo } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useTexture, Image as DreiImage } from "@react-three/drei";
import * as THREE from "three";

const WaveShaderMaterial = {
  uniforms: {
    uTime: { value: 0 },
    uTexture: { value: new THREE.Texture() },
    uHover: { value: 0 },
  },
  vertexShader: `
    varying vec2 vUv;
    uniform float uTime;
    uniform float uHover;
    
    void main() {
      vUv = uv;
      vec3 pos = position;
      
      // Subtle wave effect based on hover
      float noise = sin(pos.y * 10.0 + uTime) * 0.02 * uHover;
      pos.x += noise;
      pos.z += noise * 0.5;
      
      gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
    }
  `,
  fragmentShader: `
    uniform sampler2D uTexture;
    uniform float uTime;
    uniform float uHover;
    varying vec2 vUv;
    
    void main() {
      vec2 uv = vUv;
      
      // Chromatic aberration on hover
      float shift = 0.02 * uHover;
      float r = texture2D(uTexture, uv + vec2(shift, 0.0)).r;
      float g = texture2D(uTexture, uv).g;
      float b = texture2D(uTexture, uv - vec2(shift, 0.0)).b;
      
      // Scanline effect
      float scanline = sin(uv.y * 200.0 + uTime * 5.0) * 0.05;
      
      gl_FragColor = vec4(r, g, b, 1.0) - scanline;
    }
  `
};

function ImagePlane({ src }: { src: string }) {
  const meshRef = useRef<THREE.Mesh>(null);
  const texture = useTexture(src);
  const [hovered, setHover] = useState(false);
  
  const materialArgs = useMemo(() => ({ // Create fresh uniforms for each instance
    uniforms: {
      uTime: { value: 0 },
      uTexture: { value: new THREE.Texture() },
      uHover: { value: 0 },
    },
    vertexShader: WaveShaderMaterial.vertexShader,
    fragmentShader: WaveShaderMaterial.fragmentShader
  }), []);

  useFrame((state) => {
    if (meshRef.current) {
      const material = meshRef.current.material as THREE.ShaderMaterial;
      material.uniforms.uTime.value = state.clock.elapsedTime;
      material.uniforms.uHover.value = THREE.MathUtils.lerp(
        material.uniforms.uHover.value,
        hovered ? 1 : 0,
        0.1
      );
    }
  });

  return (
    <mesh 
      ref={meshRef}
      onPointerOver={() => setHover(true)}
      onPointerOut={() => setHover(false)}
      scale={[5, 5, 1]}
    >
      <planeGeometry args={[1, 1, 32, 32]} />
      <shaderMaterial
        args={[materialArgs]}
        uniforms-uTexture-value={texture}
        transparent
      />
    </mesh>
  );
}

export default function DistortedImage({ src }: { src: string }) {
  return (
    <div className="w-full h-full">
      <Canvas camera={{ position: [0, 0, 4] }}>
        <ImagePlane src={src} />
      </Canvas>
    </div>
  );
}
