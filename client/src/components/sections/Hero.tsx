import { motion, useScroll, useTransform, useMotionValue, useSpring } from "framer-motion";
import { useRef, useEffect, useState } from "react";
import heroImage from "@assets/generated_images/dark_cinematic_matte_black_lamborghini_hero_shot.png";
import ParticleField from "@/components/3d/ParticleField";
import Magnetic from "@/components/effects/Magnetic";
import GradientBlob from "@/components/effects/GradientBlob";
import MorphingText from "@/components/effects/MorphingText";
import { Canvas } from "@react-three/fiber";
import { useWebGL } from "@/hooks/useWebGL";

export default function Hero() {
  const ref = useRef(null);
  const webglSupported = useWebGL();
  const [isMobile, setIsMobile] = useState(false);
  
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const smoothMouseX = useSpring(mouseX, { stiffness: 50, damping: 30 });
  const smoothMouseY = useSpring(mouseY, { stiffness: 50, damping: 30 });
  
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });

  const y = useTransform(scrollYProgress, [0, 1], ["0%", "50%"]);
  const opacity = useTransform(scrollYProgress, [0, 0.5], [1, 0]);
  const scale = useTransform(scrollYProgress, [0, 1], [1, 1.2]);
  const blurFilter = useTransform(scrollYProgress, [0, 0.5], ["blur(0px)", "blur(10px)"]);
  const rotateYValue = useTransform(smoothMouseX, (v) => v * 0.1);
  const rotateXValue = useTransform(smoothMouseY, (v) => -v * 0.1);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.matchMedia("(pointer: coarse)").matches || 
                  window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    };
    checkMobile();
    window.addEventListener("resize", checkMobile);
    
    if (isMobile) return;
    
    const handleMouseMove = (e: MouseEvent) => {
      mouseX.set((e.clientX / window.innerWidth - 0.5) * 20);
      mouseY.set((e.clientY / window.innerHeight - 0.5) * 20);
    };
    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("resize", checkMobile);
    };
  }, [mouseX, mouseY, isMobile]);

  return (
    <section ref={ref} className="h-screen w-full relative overflow-hidden flex items-center justify-center bg-black">
      <GradientBlob colors={["#7c3aed", "#1e1b4b", "#312e81"]} />
      
      {webglSupported && (
        <div className="absolute inset-0 z-0 pointer-events-none opacity-60">
          <Canvas camera={{ position: [0, 0, 1] }}>
            <ParticleField />
          </Canvas>
        </div>
      )}

      <motion.div 
        style={{ 
          y, 
          scale, 
          opacity,
          x: isMobile ? 0 : smoothMouseX,
          rotateY: isMobile ? 0 : rotateYValue,
          rotateX: isMobile ? 0 : rotateXValue,
        }}
        className="absolute inset-0 z-0"
      >
        <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-transparent to-black z-10" />
        <motion.div
          className="absolute inset-0"
          style={{ filter: blurFilter }}
        >
          <img 
            src={heroImage} 
            alt="Hero Car" 
            className="w-full h-full object-cover"
          />
        </motion.div>
        <div className="absolute inset-0 bg-gradient-radial from-transparent via-transparent to-black/80" />
      </motion.div>

      <div className="relative z-10 text-center flex flex-col items-center pointer-events-none">
        <motion.div
          initial={{ scale: 0.8, opacity: 0, y: 100 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1], delay: 0.5 }}
          className="relative"
        >
          <motion.h1 
            className="text-7xl md:text-[12rem] font-display font-black leading-none tracking-tighter text-white"
            style={{
              textShadow: "0 0 80px rgba(124, 58, 237, 0.5), 0 0 120px rgba(124, 58, 237, 0.3)",
            }}
          >
            CHOOSE
          </motion.h1>
          <motion.div
            className="absolute -inset-4 bg-gradient-to-r from-primary/20 via-transparent to-primary/20 blur-3xl -z-10"
            animate={{
              opacity: [0.3, 0.6, 0.3],
            }}
            transition={{ duration: 3, repeat: Infinity }}
          />
        </motion.div>
        
        <motion.div
          initial={{ scale: 0.8, opacity: 0, y: 100 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1], delay: 0.7 }}
        >
          <h1 className="text-7xl md:text-[12rem] font-display font-black leading-none tracking-tighter bg-clip-text text-transparent bg-gradient-to-b from-white via-white/80 to-white/20">
            YOUR <MorphingText texts={["BEAST", "DREAM", "POWER"]} className="text-primary" interval={2500} />
          </h1>
        </motion.div>
        
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.5, duration: 1 }}
          className="mt-12 flex items-center gap-4"
        >
          <motion.div
            className="w-24 h-[1px] bg-gradient-to-r from-transparent to-primary/50"
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ delay: 2, duration: 1 }}
          />
          <p className="text-sm md:text-base font-mono tracking-[0.3em] text-white/60 uppercase">
            Premium Exotic Car Rental
          </p>
          <motion.div
            className="w-24 h-[1px] bg-gradient-to-l from-transparent to-primary/50"
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ delay: 2, duration: 1 }}
          />
        </motion.div>
      </div>

      <motion.div
        className="absolute bottom-0 left-0 right-0 h-64 bg-gradient-to-t from-black to-transparent z-10 pointer-events-none"
      />

      <Magnetic>
        <motion.button
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 2.5, duration: 1 }}
          onClick={() => document.getElementById('fleet')?.scrollIntoView({ behavior: 'smooth' })}
          className="absolute bottom-16 left-1/2 -translate-x-1/2 flex flex-col items-center gap-3 cursor-hover pointer-events-auto z-20 group"
          data-testid="button-scroll-explore"
        >
          <span className="text-[10px] tracking-[0.3em] uppercase text-white/40 group-hover:text-white/80 transition-colors">
            Scroll to Explore
          </span>
          <motion.div 
            className="w-[1px] h-16 bg-gradient-to-b from-primary to-transparent"
            animate={{ scaleY: [1, 0.6, 1] }}
            transition={{ duration: 1.5, repeat: Infinity }}
          />
        </motion.button>
      </Magnetic>
    </section>
  );
}
