import { motion, useScroll, useTransform, useSpring, useMotionValue, useMotionTemplate } from "framer-motion";
import { useRef, useEffect } from "react";
import { Canvas } from "@react-three/fiber";
import { Environment, Float } from "@react-three/drei";
import GlassShape from "@/components/3d/GlassShape";
import ParticleField from "@/components/3d/ParticleField";
import { useWebGL } from "@/hooks/useWebGL";

export default function Experience() {
  const containerRef = useRef<HTMLDivElement>(null);
  const webglSupported = useWebGL();
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      mouseX.set(e.clientX / window.innerWidth);
      mouseY.set(e.clientY / window.innerHeight);
    };
    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, [mouseX, mouseY]);

  const steps = [
    {
      id: "01",
      title: "SELECT YOUR MACHINE",
      description: "Browse our curated collection of the world's most exclusive supercars. From Italian thoroughbreds to German engineering masterpieces.",
    },
    {
      id: "02",
      title: "CONCIERGE DELIVERY",
      description: "We bring the vehicle to you. Whether it's your private residence, a 5-star hotel, or a private jet terminal. White-glove service included.",
    },
    {
      id: "03",
      title: "THE DRIVE",
      description: "Experience pure adrenaline. No mileage limits on select models. 24/7 roadside assistance and comprehensive insurance coverage.",
    },
    {
      id: "04",
      title: "SEAMLESS RETURN",
      description: "When your journey ends, simply park the car. We handle the pickup, cleaning, and maintenance. Your only job is to drive.",
    },
  ];

  return (
    <section ref={containerRef} id="experience" className="bg-black text-white relative min-h-screen">
      <div className="max-w-7xl mx-auto px-4 md:px-12">
        <div className="flex flex-col lg:flex-row">
          {/* Sticky Left Column */}
          <div className="lg:w-1/2 lg:h-screen lg:sticky lg:top-0 flex flex-col justify-center py-20 lg:py-0 overflow-hidden perspective-1000">
             {/* 3D Background Elements */}
             {webglSupported && (
               <div className="absolute inset-0 z-0 pointer-events-none">
                <Canvas camera={{ position: [0, 0, 5], fov: 45 }}>
                  <color attach="background" args={["#000000"]} />
                  <ambientLight intensity={0.5} />
                  <pointLight position={[10, 10, 10]} intensity={1} />
                  <spotLight position={[-10, -10, -10]} intensity={0.5} />
                  <Environment preset="city" />
                  
                  <group position={[0, 0, -2]}>
                     <GlassShape position={[-1.5, 1, 0]} scale={1.2} rotationSpeed={0.8} />
                     <GlassShape position={[1.5, -1, -1]} scale={0.9} rotationSpeed={1.2} />
                     <GlassShape position={[0, 0, -2]} scale={1.5} rotationSpeed={0.5} />
                  </group>
                  <ParticleField />
                </Canvas>
              </div>
             )}

            <motion.div
              initial={{ opacity: 0, x: -50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="relative z-10 p-8"
            >
              <div className="relative mb-12">
                <div className="overflow-hidden">
                  <motion.h2 
                    initial={{ y: 100, rotateX: 20 }}
                    whileInView={{ y: 0, rotateX: 0 }}
                    transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
                    className="text-7xl md:text-9xl font-display font-bold leading-none tracking-tighter bg-clip-text text-transparent bg-gradient-to-br from-white via-white to-white/50"
                  >
                    THE
                  </motion.h2>
                </div>
                <div className="overflow-visible">
                  <motion.h2 
                    initial={{ y: 100, rotateX: 20 }}
                    whileInView={{ y: 0, rotateX: 0 }}
                    transition={{ duration: 1, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
                    className="text-4xl md:text-6xl xl:text-6xl 2xl:text-7xl font-display font-bold leading-none tracking-tighter text-transparent bg-clip-text bg-gradient-to-br from-white via-white/80 to-white/20"
                  >
                    EXPERIENCE
                  </motion.h2>
                </div>
                <motion.div 
                  initial={{ scaleX: 0, originX: 0 }}
                  whileInView={{ scaleX: 1 }}
                  transition={{ duration: 1.5, delay: 0.5, ease: "circOut" }}
                  className="h-1 bg-gradient-to-r from-primary to-transparent mt-8 w-32"
                />
              </div>
              
              <motion.p 
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.4 }}
                className="text-xl md:text-2xl text-white/60 max-w-md leading-relaxed font-light"
              >
                We've redesigned the rental process to be as exceptional as the cars themselves. Pure luxury, zero friction.
              </motion.p>
            </motion.div>
          </div>

          {/* Scrolling Right Column */}
          <div className="lg:w-1/2 pb-32 lg:py-32 relative">
            <div className="space-y-64 mt-24">
              {steps.map((step, index) => (
                <StepCard key={step.id} step={step} index={index} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function StepCard({ step, index }: { step: any, index: number }) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start center", "end center"]
  });

  const opacity = useTransform(scrollYProgress, [0, 0.5, 1], [0.1, 1, 0.1]);
  const scale = useTransform(scrollYProgress, [0, 0.5, 1], [0.85, 1, 0.85]);
  const x = useTransform(scrollYProgress, [0, 0.5, 1], [50, 0, 0]);
  const blur = useTransform(scrollYProgress, [0, 0.5, 1], [10, 0, 10]);
  
  return (
    <motion.div
      ref={ref}
      style={{ opacity, scale, x, filter: useMotionTemplate`blur(${blur}px)` }}
      className="relative pl-8 lg:pl-16 group cursor-default"
    >
      <div className="relative z-10">
        <div className="flex items-baseline gap-4 mb-4">
           <span className="text-sm font-mono text-primary tracking-widest uppercase">Step</span>
           <span className="text-sm font-mono text-white/40 tracking-widest">{step.id}</span>
        </div>

        <h3 className="text-4xl md:text-6xl font-display font-bold mb-8 text-white group-hover:text-transparent group-hover:bg-clip-text group-hover:bg-gradient-to-r group-hover:from-white group-hover:to-white/50 transition-all duration-500">
          {step.title}
        </h3>
        
        <p className="text-white/50 text-xl leading-relaxed max-w-md group-hover:text-white/80 transition-colors duration-500">
          {step.description}
        </p>
      </div>
      
      {/* Decorative line that grows on hover */}
      <motion.div 
        className="absolute left-0 top-0 bottom-0 w-[1px] bg-white/10 origin-top"
        whileHover={{ scaleY: 1.2, backgroundColor: "rgba(255,255,255,0.3)" }}
      />
    </motion.div>
  );
}

