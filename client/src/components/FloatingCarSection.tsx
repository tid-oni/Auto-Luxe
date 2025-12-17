import { useRef, useMemo, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { Environment, Float, Stars, ContactShadows } from "@react-three/drei";
import { motion } from "framer-motion";

// Abstract Cyber Car constructed from primitives
function CyberCar() {
  const group = useRef<THREE.Group>(null);
  
  useFrame((state) => {
    if (group.current) {
      // Gentle floating animation
      group.current.position.y = Math.sin(state.clock.elapsedTime * 0.5) * 0.1;
      // Slight rotation based on mouse
      const t = state.clock.getElapsedTime();
      group.current.rotation.z = Math.sin(t * 0.2) * 0.05;
    }
  });

  const bodyMaterial = new THREE.MeshStandardMaterial({
    color: "#111",
    metalness: 0.9,
    roughness: 0.2,
    envMapIntensity: 1,
  });

  const glassMaterial = new THREE.MeshPhysicalMaterial({
    color: "#000",
    metalness: 1,
    roughness: 0,
    transmission: 0.2,
    thickness: 1,
    envMapIntensity: 2,
  });

  const lightMaterial = new THREE.MeshStandardMaterial({
    color: "#00ffff",
    emissive: "#00ffff",
    emissiveIntensity: 2,
    toneMapped: false
  });

  const tailLightMaterial = new THREE.MeshStandardMaterial({
    color: "#ff0033",
    emissive: "#ff0033",
    emissiveIntensity: 2,
    toneMapped: false
  });

  return (
    <group ref={group} scale={1.5} rotation={[0, -Math.PI / 5, 0]}>
      {/* Main Body Chassis */}
      <mesh position={[0, 0.5, 0]} castShadow receiveShadow material={bodyMaterial}>
        <boxGeometry args={[2, 0.5, 4.5]} />
      </mesh>

      {/* Upper Cabin (Sloped) */}
      <mesh position={[0, 1.0, -0.5]} castShadow receiveShadow material={glassMaterial}>
        <boxGeometry args={[1.8, 0.6, 2.5]} />
      </mesh>

      {/* Wheels */}
      {[[-1.1, 0.3, 1.5], [1.1, 0.3, 1.5], [-1.1, 0.3, -1.5], [1.1, 0.3, -1.5]].map((pos, i) => (
        <mesh key={i} position={pos as [number, number, number]} rotation={[0, 0, Math.PI / 2]} castShadow material={bodyMaterial}>
          <cylinderGeometry args={[0.35, 0.35, 0.4, 32]} />
        </mesh>
      ))}
      
      {/* Wheel Hubs (Glowing) */}
       {[[-1.3, 0.3, 1.5], [1.3, 0.3, 1.5], [-1.3, 0.3, -1.5], [1.3, 0.3, -1.5]].map((pos, i) => (
        <mesh key={i} position={pos as [number, number, number]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.2, 0.2, 0.05, 16]} />
          <meshBasicMaterial color="#00ffff" />
        </mesh>
      ))}

      {/* Front Headlights */}
      <mesh position={[0, 0.5, 2.26]} material={lightMaterial}>
        <boxGeometry args={[1.8, 0.05, 0.02]} />
      </mesh>
      
      {/* Rear Taillights */}
      <mesh position={[0, 0.6, -2.26]} material={tailLightMaterial}>
        <boxGeometry args={[2.0, 0.05, 0.02]} />
      </mesh>
      
      {/* Side glow strips */}
      <mesh position={[1.01, 0.2, 0]} material={lightMaterial}>
        <boxGeometry args={[0.02, 0.02, 3]} />
      </mesh>
      <mesh position={[-1.01, 0.2, 0]} material={lightMaterial}>
        <boxGeometry args={[0.02, 0.02, 3]} />
      </mesh>
    </group>
  );
}

function FloatingDebris() {
  const count = 200;
  const mesh = useRef<THREE.InstancedMesh>(null);
  
  const particles = useMemo(() => {
    const temp = [];
    for (let i = 0; i < count; i++) {
      const x = (Math.random() - 0.5) * 20;
      const y = (Math.random() - 0.5) * 20;
      const z = (Math.random() - 0.5) * 10;
      const speed = 0.2 + Math.random() * 0.5;
      temp.push({ x, y, z, speed, offset: Math.random() * 100 });
    }
    return temp;
  }, []);

  const dummy = useMemo(() => new THREE.Object3D(), []);

  useFrame((state) => {
    if (!mesh.current) return;
    
    const t = state.clock.getElapsedTime();
    
    particles.forEach((particle, i) => {
      // Rotate around center
      const angle = (t * particle.speed * 0.1) + particle.offset;
      const radius = 8 + Math.sin(t * 0.2 + particle.offset) * 2;
      
      dummy.position.set(
        Math.cos(angle) * radius,
        particle.y + Math.sin(t * 0.5 + particle.offset),
        Math.sin(angle) * radius
      );
      
      dummy.rotation.set(t, t, t);
      dummy.scale.setScalar(Math.random() > 0.9 ? 0.05 : 0.02);
      dummy.updateMatrix();
      
      mesh.current!.setMatrixAt(i, dummy.matrix);
    });
    mesh.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, count]}>
      <octahedronGeometry args={[1, 0]} />
      <meshBasicMaterial color="#ffffff" transparent opacity={0.4} />
    </instancedMesh>
  );
}

function Scene() {
  const group = useRef<THREE.Group>(null);
  
  useFrame(({ mouse }) => {
    if (group.current) {
      // Smooth rotation based on mouse
      group.current.rotation.x = THREE.MathUtils.lerp(group.current.rotation.x, mouse.y * 0.2, 0.1);
      group.current.rotation.y = THREE.MathUtils.lerp(group.current.rotation.y, mouse.x * 0.5, 0.1);
    }
  });

  return (
    <group ref={group}>
      <Float speed={2} rotationIntensity={0.2} floatIntensity={0.5}>
        <CyberCar />
      </Float>
      <FloatingDebris />
    </group>
  );
}

export default function FloatingCarSection() {
  return (
    <section className="h-screen bg-black relative overflow-hidden flex items-center justify-center">
      <div className="absolute inset-0 z-0">
        <Canvas shadows camera={{ position: [0, 0, 8], fov: 45 }}>
          <fog attach="fog" args={['#000', 5, 20]} />
          <ambientLight intensity={0.5} />
          <spotLight position={[10, 10, 10]} angle={0.15} penumbra={1} intensity={1} castShadow />
          <pointLight position={[-10, -10, -10]} intensity={1} color="#00ffff" />
          <pointLight position={[10, -5, 5]} intensity={1} color="#ff0033" />
          
          <Scene />
          
          <ContactShadows resolution={1024} scale={20} blur={2} opacity={0.5} far={10} color="#000000" />
          <Environment preset="city" />
        </Canvas>
      </div>
      
      <div className="relative z-10 pointer-events-none text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 1 }}
        >
          <h2 className="text-6xl md:text-9xl font-display font-bold text-white mb-4 tracking-tighter mix-blend-difference">
            THE FUTURE
          </h2>
          <p className="text-xl text-white/60 font-mono tracking-widest uppercase">
            Concept Prototype
          </p>
        </motion.div>
      </div>
    </section>
  );
}
