import { useRef, useMemo, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Text, RenderTexture, PerspectiveCamera } from "@react-three/drei";
import * as THREE from "three";

const LiquidTextShader = {
  uniforms: {
    uTime: { value: 0 },
    uTexture: { value: new THREE.Texture() },
    uHover: { value: 0 },
    uMouse: { value: new THREE.Vector2(0, 0) },
  },
  vertexShader: `
    varying vec2 vUv;
    uniform float uTime;
    uniform float uHover;
    
    void main() {
      vUv = uv;
      vec3 pos = position;
      
      // Floating wave effect
      float wave = sin(uv.x * 3.0 + uTime) * 0.05;
      pos.y += wave;
      
      gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
    }
  `,
  fragmentShader: `
    uniform sampler2D uTexture;
    uniform float uTime;
    uniform float uHover;
    varying vec2 vUv;

    // Simplex noise for organic liquid feel
    vec3 permute(vec3 x) { return mod(((x*34.0)+1.0)*x, 289.0); }
    float snoise(vec2 v){
      const vec4 C = vec4(0.211324865405187, 0.366025403784439,
               -0.577350269189626, 0.024390243902439);
      vec2 i  = floor(v + dot(v, C.yy) );
      vec2 x0 = v -   i + dot(i, C.xx);
      vec2 i1;
      i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
      vec4 x12 = x0.xyxy + C.xxzz;
      x12.xy -= i1;
      i = mod(i, 289.0);
      vec3 p = permute( permute( i.y + vec3(0.0, i1.y, 1.0 ))
      + i.x + vec3(0.0, i1.x, 1.0 ));
      vec3 m = max(0.5 - vec3(dot(x0,x0), dot(x12.xy,x12.xy), dot(x12.zw,x12.zw)), 0.0);
      m = m*m ;
      m = m*m ;
      vec3 x = 2.0 * fract(p * C.www) - 1.0;
      vec3 h = abs(x) - 0.5;
      vec3 ox = floor(x + 0.5);
      vec3 a0 = x - ox;
      m *= 1.79284291400159 - 0.85373472095314 * ( a0*a0 + h*h );
      vec3 g;
      g.x  = a0.x  * x0.x  + h.x  * x0.y;
      g.yz = a0.yz * x12.xz + h.yz * x12.yw;
      return 130.0 * dot(m, g);
    }

    void main() {
      vec2 uv = vUv;
      
      // Liquid distortion
      float noiseVal = snoise(uv * 4.0 + uTime * 0.5);
      
      // Interaction intensity
      float intensity = 0.02 + (0.05 * uHover);
      
      vec2 distortedUV = uv + vec2(noiseVal * intensity, noiseVal * intensity * 0.5);
      
      // RGB Split / Chromatic Aberration
      float r = texture2D(uTexture, distortedUV + vec2(0.005 * (1.0 + uHover * 2.0), 0.0)).r;
      float g = texture2D(uTexture, distortedUV).g;
      float b = texture2D(uTexture, distortedUV - vec2(0.005 * (1.0 + uHover * 2.0), 0.0)).b;
      float a = texture2D(uTexture, distortedUV).a;
      
      // Use the alpha from the green channel (center) for consistency, or average
      float alpha = max(max(texture2D(uTexture, distortedUV + vec2(0.005, 0.0)).a, 
                            texture2D(uTexture, distortedUV).a),
                            texture2D(uTexture, distortedUV - vec2(0.005, 0.0)).a);
      
      vec4 color = vec4(r, g, b, alpha);
      
      // Color tinting based on noise
      if (color.a > 0.01) {
        color.rgb += vec3(noiseVal * 0.1);
      }
      
      gl_FragColor = color;
    }
  `
};

function TextPlane({ text }: { text: string }) {
  const meshRef = useRef<THREE.Mesh>(null);
  const [hovered, setHover] = useState(false);
  const { viewport } = useThree();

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
      scale={[viewport.width, viewport.height, 1]}
    >
      <planeGeometry args={[1, 1, 64, 64]} />
      <shaderMaterial 
        args={[LiquidTextShader]} 
        transparent 
        side={THREE.DoubleSide}
      >
        <RenderTexture attach="uniforms-uTexture-value" width={2048} height={512}>
          <PerspectiveCamera makeDefault manual aspect={viewport.width / viewport.height} position={[0, 0, 5]} />
          {/* Transparent background by default without color attachment */}
          <Text
            fontSize={2}
            color="white"
            font="https://fonts.gstatic.com/s/syncopate/v12/pe0pMIuPIo66f737PeAS99Cx.woff"
            anchorX="center"
            anchorY="middle"
          >
            {text}
          </Text>
        </RenderTexture>
      </shaderMaterial>
    </mesh>
  );
}

export default function LiquidText({ text, className }: { text: string, className?: string }) {
  return (
    <div className={`w-full h-full ${className}`}>
      <Canvas camera={{ position: [0, 0, 5] }} dpr={[1, 2]}>
        <TextPlane text={text} />
      </Canvas>
    </div>
  );
}
