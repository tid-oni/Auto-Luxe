import { useRef, useMemo } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";

// Lusion-inspired Silk/Energy Flow
// Uses theme colors: Purple, Orange, Blue, Gold

const vertexShader = `
  varying vec2 vUv;
  varying float vElevation;
  uniform float uTime;

  // Simplex noise function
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
    vUv = uv;
    vec4 modelPosition = modelMatrix * vec4(position, 1.0);
    
    float noise = snoise(vec2(modelPosition.x * 0.5, modelPosition.y * 0.5 + uTime * 0.2));
    float elevation = sin(modelPosition.x * 2.0 - uTime * 0.3) * 0.5;
    elevation += sin(modelPosition.y * 3.0 - uTime * 0.2) * 0.3;
    elevation += noise * 0.5;
    
    modelPosition.z += elevation;
    vElevation = elevation;
    
    gl_Position = projectionMatrix * viewMatrix * modelPosition;
  }
`;

const fragmentShader = `
  uniform float uTime;
  varying vec2 vUv;
  varying float vElevation;

  void main() {
    // Theme Colors
    vec3 c1 = vec3(0.05, 0.0, 0.1); // Deep Purple
    vec3 c2 = vec3(1.0, 0.3, 0.0); // Orange
    vec3 c3 = vec3(0.0, 0.5, 1.0); // Blue
    vec3 c4 = vec3(1.0, 0.8, 0.2); // Gold

    float mixStrength = vElevation * 0.8 + 0.5;
    
    vec3 color = mix(c1, c3, vUv.x);
    color = mix(color, c2, mixStrength * vUv.y);
    color += c4 * pow(mixStrength, 3.0) * 0.5; // Gold highlights
    
    // Scanlines
    float scanline = sin(vUv.y * 100.0 + uTime * 2.0) * 0.1;
    color += vec3(scanline);

    gl_FragColor = vec4(color, 0.6); // Slightly transparent
  }
`;

function SilkMesh() {
  const meshRef = useRef<THREE.Mesh>(null);
  
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
    }),
    []
  );

  useFrame((state) => {
    if (meshRef.current) {
      (meshRef.current.material as THREE.ShaderMaterial).uniforms.uTime.value = state.clock.elapsedTime;
    }
  });

  return (
    <mesh ref={meshRef} rotation={[-Math.PI / 3, 0, 0]} position={[0, -1, -3]} scale={[12, 12, 1]}>
      <planeGeometry args={[1, 1, 128, 128]} />
      <shaderMaterial
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={uniforms}
        transparent
        side={THREE.DoubleSide}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </mesh>
  );
}

export default function SilkFlow() {
  return (
    <div className="absolute inset-0 w-full h-full -z-10 pointer-events-none">
      <Canvas camera={{ position: [0, 0, 5], fov: 50 }}>
        <SilkMesh />
      </Canvas>
    </div>
  );
}
