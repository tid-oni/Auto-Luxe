import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import LazyCanvas from "@/components/LazyCanvas";

// Lusion-inspired effect: A flow of digital energy/particles
// Uses a lot of small particles that move in a flow field
// Optimized for performance using Points and custom shader

const vertexShader = `
  uniform float uTime;
  uniform float uPixelRatio;
  
  attribute float aScale;
  attribute vec3 aRandomness;
  
  varying vec3 vColor;
  
  void main() {
    vec4 modelPosition = modelMatrix * vec4(position, 1.0);
    
    // Add flow movement
    float time = uTime * 0.2;
    
    // Complex flow field based on position
    float flowX = sin(modelPosition.y * 0.5 + time) * 0.5;
    float flowY = cos(modelPosition.x * 0.5 + time * 0.8) * 0.2;
    float flowZ = sin(modelPosition.x * 0.3 + modelPosition.y * 0.3 + time) * 0.5;
    
    modelPosition.x += flowX + aRandomness.x * sin(time);
    modelPosition.y += flowY + aRandomness.y * cos(time);
    modelPosition.z += flowZ + aRandomness.z * sin(time * 0.5);
    
    // Rotate the whole field slowly
    float angle = time * 0.1;
    float s = sin(angle);
    float c = cos(angle);
    mat2 rotation = mat2(c, -s, s, c);
    modelPosition.xz = rotation * modelPosition.xz;
    
    vec4 viewPosition = viewMatrix * modelPosition;
    gl_Position = projectionMatrix * viewPosition;
    
    // Size attenuation
    gl_PointSize = 40.0 * aScale * uPixelRatio;
    gl_PointSize *= (1.0 / -viewPosition.z);
    
    // Color variation based on position and randomness
    vec3 color1 = vec3(0.1, 0.3, 1.0); // Electric Blue
    vec3 color2 = vec3(1.0, 0.5, 0.0); // Orange/Gold
    vec3 color3 = vec3(0.5, 0.0, 0.8); // Purple
    
    float mix1 = smoothstep(-2.0, 2.0, modelPosition.x);
    float mix2 = smoothstep(-2.0, 2.0, modelPosition.y);
    
    vColor = mix(color1, color2, mix1);
    vColor = mix(vColor, color3, mix2);
    
    // Add brightness based on randomness
    vColor += aRandomness.z * 0.5;
  }
`;

const fragmentShader = `
  varying vec3 vColor;

  void main() {
    // Circular particle
    float distanceToCenter = distance(gl_PointCoord, vec2(0.5));
    float alpha = 0.05 / distanceToCenter - 0.1;
    
    // Soft glow
    alpha = clamp(alpha, 0.0, 1.0);
    
    gl_FragColor = vec4(vColor, alpha);
  }
`;

function EnergyField() {
  const pointsRef = useRef<THREE.Points>(null);
  
  // Create particles
  const count = 3000;
  const positions = useMemo(() => new Float32Array(count * 3), []);
  const scales = useMemo(() => new Float32Array(count), []);
  const randomness = useMemo(() => new Float32Array(count * 3), []);
  
  useMemo(() => {
    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      
      // Spread particles in a wide volume
      positions[i3] = (Math.random() - 0.5) * 20;
      positions[i3 + 1] = (Math.random() - 0.5) * 10;
      positions[i3 + 2] = (Math.random() - 0.5) * 10;
      
      scales[i] = Math.random();
      
      randomness[i3] = (Math.random() - 0.5);
      randomness[i3 + 1] = (Math.random() - 0.5);
      randomness[i3 + 2] = (Math.random() - 0.5);
    }
  }, []);

  const geometry = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('aScale', new THREE.BufferAttribute(scales, 1));
    geo.setAttribute('aRandomness', new THREE.BufferAttribute(randomness, 3));
    return geo;
  }, [positions, scales, randomness]);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uPixelRatio: { value: Math.min(window.devicePixelRatio, 2) },
    }),
    []
  );

  useFrame((state) => {
    if (pointsRef.current) {
      const material = pointsRef.current.material as THREE.ShaderMaterial;
      material.uniforms.uTime.value = state.clock.elapsedTime;
    }
  });

  return (
    <points ref={pointsRef} geometry={geometry}>
      <shaderMaterial
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

export default function LusionEffect() {
  return (
    <div className="absolute inset-0 w-full h-full -z-10 opacity-70 pointer-events-none">
      <LazyCanvas camera={{ position: [0, 0, 8], fov: 45 }}>
        <EnergyField />
        <fog attach="fog" args={['#000', 5, 20]} />
      </LazyCanvas>
    </div>
  );
}
