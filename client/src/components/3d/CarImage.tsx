import { useRef, useState, useMemo } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { useTexture } from "@react-three/drei";
import * as THREE from "three";

const CarShaderMaterial = {
  uniforms: {
    uTime: { value: 0 },
    uTexture: { value: new THREE.Texture() },
    uHover: { value: 0 },
    uMouse: { value: new THREE.Vector2(0, 0) },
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
      
      // Distortion based on hover and mouse position
      float dist = distance(uv, uMouse);
      float decay = clamp(1.0 - dist * 1.5, 0.0, 1.0);
      
      // Idle wave - always active but subtle
      float idleWave = sin(uv.y * 5.0 + uTime * 0.5) * 0.02;
      
      // Hover wave - stronger
      float hoverWave = sin(uv.y * 10.0 + uTime) * 0.05 * uHover;
      
      pos.z += idleWave + hoverWave + (decay * 0.2 * uHover);
      
      gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
    }
  `,
  fragmentShader: `
    uniform sampler2D uTexture;
    uniform float uTime;
    uniform float uHover;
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
      
      // Calculate flow direction based on mouse movement (simplified as hover intensity here)
      // For a true lusion effect we'd need velocity vectors, but we can fake it with time and noise
      
      float noise = snoise(uv * 4.0 + vec2(0.0, uTime * 0.5));
      float liquid = snoise(uv * 8.0 - uTime * 0.2);
      
      // Dynamic distortion strength
      float strength = uHover * 0.08;
      
      // Create a "flow" map
      vec2 flowVector = vec2(noise, liquid) * strength;
      
      // Apply flow to UVs
      vec2 distortedUV = uv + flowVector;
      
      // RGB Split / Chromatic Aberration that increases with distortion
      float aberration = 0.02 * uHover + 0.002;
      
      float r = texture2D(uTexture, distortedUV + vec2(aberration, 0.0)).r;
      float g = texture2D(uTexture, distortedUV).g;
      float b = texture2D(uTexture, distortedUV - vec2(aberration, 0.0)).b;
      
      // Vignette to darken corners slightly
      float dist = distance(uv, vec2(0.5));
      float vignette = 1.0 - smoothstep(0.5, 1.2, dist);
      
      vec3 color = vec3(r, g, b) * vignette;
      
      // Add a subtle "shine" or highlight moving across
      float shine = smoothstep(0.4, 0.6, sin(uv.x * 2.0 + uv.y + uTime * 2.0)) * 0.1 * uHover;
      color += vec3(shine);
      
      // Boost saturation/brightness slightly on hover
      color = mix(color, color * 1.1, uHover);
      
      gl_FragColor = vec4(color, 1.0);
    }
  `
};

export function CarPlane({ src }: { src: string }) {
  const meshRef = useRef<THREE.Mesh>(null);
  const texture = useTexture(src);
  const { viewport } = useThree();
  const [hovered, setHover] = useState(false);
  const [mousePos, setMousePos] = useState(new THREE.Vector2(0.5, 0.5));
  
  // Fix texture aspect ratio
  useMemo(() => {
    if (texture) {
      texture.minFilter = THREE.LinearFilter;
      texture.magFilter = THREE.LinearFilter;
      texture.generateMipmaps = false;
      texture.wrapS = THREE.RepeatWrapping;
      texture.wrapT = THREE.RepeatWrapping;
    }
  }, [texture]);

  const materialArgs = useMemo(() => ({
    uniforms: {
      uTime: { value: 0 },
      uTexture: { value: new THREE.Texture() },
      uHover: { value: 0 },
      uMouse: { value: new THREE.Vector2(0.5, 0.5) },
      uResolution: { value: new THREE.Vector2(1, 1) }
    },
    vertexShader: CarShaderMaterial.vertexShader,
    fragmentShader: CarShaderMaterial.fragmentShader
  }), []);

  useFrame((state) => {
    if (meshRef.current) {
      const material = meshRef.current.material as THREE.ShaderMaterial;
      material.uniforms.uTime.value = state.clock.elapsedTime;
      
      // Smooth lerp for hover state
      material.uniforms.uHover.value = THREE.MathUtils.lerp(
        material.uniforms.uHover.value,
        hovered ? 1 : 0,
        0.08
      );
      
      // Smooth lerp for mouse position
      material.uniforms.uMouse.value.lerp(mousePos, 0.1);
    }
  });

  const handlePointerMove = (e: any) => {
    setMousePos(new THREE.Vector2(e.uv.x, e.uv.y));
  };

  return (
    <mesh 
      ref={meshRef}
      onPointerOver={() => setHover(true)}
      onPointerOut={() => setHover(false)}
      onPointerMove={handlePointerMove}
      scale={[viewport.width, viewport.height, 1]}
    >
      <planeGeometry args={[1, 1, 64, 64]} />
      <shaderMaterial
        args={[materialArgs]}
        uniforms-uTexture-value={texture}
        transparent
      />
    </mesh>
  );
}

