import { useRef, useMemo } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Vector2, Color } from "three";
import * as THREE from "three";

const vertexShader = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const fragmentShader = `
  uniform float uTime;
  uniform vec2 uResolution;
  uniform vec2 uMouse;
  varying vec2 vUv;

  // Simplex 2D noise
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
    
    // Create flowing distortion
    float noise1 = snoise(uv * 3.0 + uTime * 0.2);
    float noise2 = snoise(uv * 5.0 - uTime * 0.3 + noise1);
    
    // Fluid chrome effect colors
    // Dark base with iridescent spikes
    vec3 color = vec3(0.0);
    
    // Iridescence
    float iridescent = sin(noise2 * 10.0 + uTime);
    
    // Spectral colors
    vec3 c1 = vec3(1.0, 0.2, 0.0); // Orange/Red
    vec3 c2 = vec3(0.0, 0.4, 0.8); // Deep Blue
    vec3 c3 = vec3(0.0, 0.8, 1.0); // Cyan
    vec3 c4 = vec3(1.0, 0.0, 0.0); // Red
    
    // Mixing based on noise
    vec3 color = vec3(0.0);
    
    // Create dark base with vibrant edges
    float edge = smoothstep(0.3, 0.7, noise1);
    
    // Mix the vibrant colors
    vec3 vibrant = mix(c1, c2, noise2 * 0.5 + 0.5);
    vibrant = mix(vibrant, c3, noise1);
    
    // Add iridescent fringes
    vec3 rainbow = vec3(
        sin(noise2 * 10.0 + uTime),
        sin(noise2 * 10.0 + uTime + 2.0),
        sin(noise2 * 10.0 + uTime + 4.0)
    ) * 0.5 + 0.5;
    
    // Combine for dark chrome look
    color = mix(vec3(0.0), vibrant, edge * 0.5); // Mostly black base
    color += rainbow * 0.2 * edge; // Subtle rainbow sheen
    
    // Sharp chrome highlights
    float highlight = smoothstep(0.6, 0.65, abs(noise2));
    color += vec3(1.0) * highlight * 0.4;
    
    // Final contrast adjustment
    color = pow(color, vec3(1.2));

    gl_FragColor = vec4(color, 1.0);
  }
`;

function LiquidPlane() {
  const meshRef = useRef<THREE.Mesh>(null);
  
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uResolution: { value: new Vector2(0, 0) },
      uMouse: { value: new Vector2(0, 0) },
    }),
    []
  );

  useFrame((state) => {
    if (meshRef.current) {
      const material = meshRef.current.material as THREE.ShaderMaterial;
      material.uniforms.uTime.value = state.clock.elapsedTime * 0.5;
    }
  });

  return (
    <mesh ref={meshRef} scale={[10, 10, 1]}>
      <planeGeometry args={[1, 1, 64, 64]} />
      <shaderMaterial
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={uniforms}
      />
    </mesh>
  );
}

export default function LiquidMetal() {
  return (
    <div className="absolute inset-0 w-full h-full">
      <Canvas camera={{ position: [0, 0, 2] }}>
        <LiquidPlane />
      </Canvas>
    </div>
  );
}
