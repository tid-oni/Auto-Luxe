import { useRef, useMemo, useEffect } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

interface HolographicRevealProps {
  imageUrl?: string;
  onComplete?: () => void;
}

export default function HolographicReveal({ onComplete }: HolographicRevealProps) {
  const pointsRef = useRef<THREE.Points>(null);
  const progressRef = useRef(0);
  const startTimeRef = useRef(Date.now());
  const isCompleteRef = useRef(false);
  const materialRef = useRef<THREE.ShaderMaterial>(null);

  const { positions, colors, targetPositions } = useMemo(() => {
    const count = 15000;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const targetPositions = new Float32Array(count * 3);

    for (let i = 0; i < count; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const r = 3 + Math.random() * 2;

      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      positions[i * 3 + 2] = r * Math.cos(phi);

      const carWidth = 2.5;
      const carHeight = 0.8;
      const carDepth = 1.2;
      
      targetPositions[i * 3] = (Math.random() - 0.5) * carWidth;
      targetPositions[i * 3 + 1] = (Math.random() - 0.5) * carHeight - 0.2;
      targetPositions[i * 3 + 2] = (Math.random() - 0.5) * carDepth;

      const hue = 0.75 + Math.random() * 0.1;
      const color = new THREE.Color().setHSL(hue, 0.8, 0.6);
      colors[i * 3] = color.r;
      colors[i * 3 + 1] = color.g;
      colors[i * 3 + 2] = color.b;
    }

    return { positions, colors, targetPositions };
  }, []);

  const shaderMaterial = useMemo(() => {
    return new THREE.ShaderMaterial({
      uniforms: {
        uProgress: { value: 0 },
        uTime: { value: 0 },
        uOpacity: { value: 1 },
      },
      vertexShader: `
        attribute vec3 targetPosition;
        attribute vec3 color;
        uniform float uProgress;
        uniform float uTime;
        varying vec3 vColor;
        varying float vOpacity;
        
        void main() {
          vColor = color;
          
          float easedProgress = uProgress * uProgress * (3.0 - 2.0 * uProgress);
          
          vec3 pos = mix(position, targetPosition, easedProgress);
          
          float noise = sin(position.x * 10.0 + uTime) * cos(position.y * 10.0 + uTime) * 0.02;
          pos += noise * (1.0 - easedProgress);
          
          float pulse = sin(uTime * 3.0 + position.x * 5.0) * 0.5 + 0.5;
          vOpacity = 0.5 + pulse * 0.5;
          
          vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
          gl_PointSize = (3.0 + pulse * 2.0) * (1.0 / -mvPosition.z);
          gl_Position = projectionMatrix * mvPosition;
        }
      `,
      fragmentShader: `
        varying vec3 vColor;
        varying float vOpacity;
        uniform float uOpacity;
        
        void main() {
          float dist = length(gl_PointCoord - vec2(0.5));
          if (dist > 0.5) discard;
          
          float glow = 1.0 - dist * 2.0;
          glow = pow(glow, 1.5);
          
          gl_FragColor = vec4(vColor, glow * vOpacity * uOpacity);
        }
      `,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
  }, []);

  useEffect(() => {
    startTimeRef.current = Date.now();
    return () => {
      isCompleteRef.current = true;
    };
  }, []);

  useFrame((state) => {
    const duration = 3000;
    const elapsed = Date.now() - startTimeRef.current;
    progressRef.current = Math.min(elapsed / duration, 1);
    
    if (materialRef.current) {
      materialRef.current.uniforms.uProgress.value = progressRef.current;
      materialRef.current.uniforms.uTime.value = state.clock.elapsedTime;
      
      if (progressRef.current >= 1) {
        const fadeProgress = Math.min((elapsed - duration) / 500, 1);
        materialRef.current.uniforms.uOpacity.value = Math.max(0, 1 - fadeProgress);
        
        if (fadeProgress >= 1 && !isCompleteRef.current) {
          isCompleteRef.current = true;
          onComplete?.();
        }
      }
    }
    
    if (pointsRef.current) {
      pointsRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.2) * 0.1;
    }
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[positions, 3]}
        />
        <bufferAttribute
          attach="attributes-targetPosition"
          args={[targetPositions, 3]}
        />
        <bufferAttribute
          attach="attributes-color"
          args={[colors, 3]}
        />
      </bufferGeometry>
      <primitive object={shaderMaterial} ref={materialRef} attach="material" />
    </points>
  );
}
